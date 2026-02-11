import { NextResponse } from "next/server";
import { parseIntent } from "@/server/intent-parser";
import { checkSafety } from "@/server/safety-engine";
import { buildTxPlan } from "@/server/tx-planner";
import { simulateTx } from "@/server/simulator";
import { decodeTx } from "@/server/tx-decoder";
import { getBnbPrice, usdToBnb, bnbToUsd } from "@/server/price-service";
import type { AgentResponse, Workflow, WorkflowStep } from "@clawops/shared";

export async function POST(req: Request) {
  try {
    const { command, walletAddress, userSettings } = await req.json();

    // Parse user-configured limits for safety checks
    const customLimits = userSettings
      ? {
          dailyLimitBnb: parseFloat(userSettings.dailyLimit || "1.0"),
          perTxLimitBnb: parseFloat(userSettings.perTxLimit || "0.5"),
        }
      : undefined;

    if (!command || !walletAddress) {
      return NextResponse.json(
        {
          success: false,
          explanation: "Missing command or wallet address",
        } satisfies AgentResponse,
        { status: 400 }
      );
    }

    // Step 1: Parse intent with Claude
    const parsedAction = await parseIntent(command, walletAddress);

    // Handle REFUSED
    if (parsedAction.type === "REFUSED") {
      return NextResponse.json({
        success: false,
        action: parsedAction,
        explanation: parsedAction.reason || "Action refused by AI agent",
      } satisfies AgentResponse);
    }

    // Handle DECODE_TX
    if (parsedAction.type === "DECODE_TX") {
      try {
        const decoded = await decodeTx(parsedAction.params.txHash);
        return NextResponse.json({
          success: true,
          action: parsedAction,
          decodedTx: decoded,
          explanation: decoded.explanation,
        } satisfies AgentResponse);
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "Failed to decode transaction";
        return NextResponse.json({
          success: false,
          action: parsedAction,
          explanation: `Failed to decode transaction: ${msg}`,
        } satisfies AgentResponse);
      }
    }

    // Handle CHECK_PRICE
    if (parsedAction.type === "CHECK_PRICE") {
      try {
        const priceData = await getBnbPrice();
        let explanation = "";

        switch (parsedAction.params.action) {
          case "usd_to_bnb": {
            const usdAmt = parseFloat(parsedAction.params.amount || "0");
            const bnbAmt = usdToBnb(usdAmt, priceData.bnbUsd);
            explanation = `$${usdAmt} USD = ${bnbAmt} BNB (at $${priceData.bnbUsd}/BNB from ${priceData.source})`;
            break;
          }
          case "bnb_to_usd": {
            const bnbAmt = parseFloat(parsedAction.params.amount || "0");
            const usdAmt = bnbToUsd(bnbAmt, priceData.bnbUsd);
            explanation = `${bnbAmt} BNB = $${usdAmt} USD (at $${priceData.bnbUsd}/BNB from ${priceData.source})`;
            break;
          }
          default:
            explanation = `BNB Price: $${priceData.bnbUsd} USD (Source: ${priceData.source})`;
        }

        return NextResponse.json({
          success: true,
          action: parsedAction,
          priceData,
          explanation,
        } satisfies AgentResponse);
      } catch {
        return NextResponse.json({
          success: false,
          action: parsedAction,
          explanation: "Failed to fetch price data",
        } satisfies AgentResponse);
      }
    }

    // Handle MULTI_STEP workflows
    if (parsedAction.type === "MULTI_STEP" && parsedAction.steps) {
      const safetyResult = checkSafety(parsedAction, customLimits);

      if (!safetyResult.passed) {
        return NextResponse.json({
          success: false,
          action: parsedAction,
          safety: safetyResult,
          explanation: `Safety check failed: ${safetyResult.checks
            .filter((c) => !c.passed)
            .map((c) => c.message)
            .join("; ")}`,
        } satisfies AgentResponse);
      }

      // Build workflow with TX plans for each step
      const workflowSteps: WorkflowStep[] = parsedAction.steps.map(
        (step, i) => {
          let txPlan;
          try {
            if (step.type !== "REFUSED" && step.type !== "DECODE_TX" && step.type !== "CHECK_PRICE") {
              txPlan = buildTxPlan(step);
            }
          } catch {
            // Step TX plan failed, will be handled during execution
          }

          return {
            id: `step-${i}`,
            action: step,
            txPlan,
            status: "pending" as const,
            description: step.description,
          };
        }
      );

      const workflow: Workflow = {
        id: `wf-${Date.now()}`,
        name: parsedAction.params.name || "Multi-Step Workflow",
        steps: workflowSteps,
        status: "planning",
        currentStepIndex: 0,
      };

      return NextResponse.json({
        success: true,
        action: parsedAction,
        safety: safetyResult,
        workflow,
        explanation: parsedAction.description,
      } satisfies AgentResponse);
    }

    // Handle single-action transactions (TRANSFER_NATIVE, TOKEN_TRANSFER, TOKEN_APPROVE, SWAP_TOKENS)
    const safetyResult = checkSafety(parsedAction, customLimits);

    if (!safetyResult.passed) {
      return NextResponse.json({
        success: false,
        action: parsedAction,
        safety: safetyResult,
        explanation: `Safety check failed: ${safetyResult.checks
          .filter((c) => !c.passed)
          .map((c) => c.message)
          .join("; ")}`,
      } satisfies AgentResponse);
    }

    // Build transaction plan
    const txPlan = buildTxPlan(parsedAction);

    // Simulate transaction
    let simulation;
    try {
      simulation = await simulateTx(txPlan, walletAddress);
    } catch {
      simulation = {
        success: false,
        estimatedGas: "150000",
        gasPrice: "5",
        estimatedCostWei: "0",
        expectedStateChange: "Simulation unavailable",
        riskFlag: "medium" as const,
      };
    }

    return NextResponse.json({
      success: true,
      action: parsedAction,
      safety: safetyResult,
      simulation,
      txPlan,
      explanation: parsedAction.description,
    } satisfies AgentResponse);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      {
        success: false,
        explanation: `Error: ${message}`,
      } satisfies AgentResponse,
      { status: 500 }
    );
  }
}
