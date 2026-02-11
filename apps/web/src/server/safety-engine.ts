import { isAddress, getAddress } from "viem";
import type { ParsedAction, SafetyCheckResult, SafetyCheck } from "@clawops/shared";
import {
  DAILY_LIMIT_BNB,
  MAX_SINGLE_TRANSFER_BNB,
  BLOCKED_ADDRESSES,
  TOKENS,
} from "@clawops/shared";

export function checkSafety(
  action: ParsedAction,
  customLimits?: { dailyLimitBnb?: number; perTxLimitBnb?: number }
): SafetyCheckResult {
  if (action.type === "REFUSED") {
    return {
      passed: false,
      riskLevel: "high",
      checks: [
        {
          name: "AI Refusal",
          passed: false,
          message: action.reason || "Action refused by AI",
        },
      ],
    };
  }

  // Non-transactional actions always pass
  if (action.type === "DECODE_TX" || action.type === "CHECK_PRICE") {
    return { passed: true, riskLevel: "low", checks: [] };
  }

  // Multi-step: validate each step
  if (action.type === "MULTI_STEP" && action.steps) {
    const allChecks: SafetyCheck[] = [];
    let worstRisk: "low" | "medium" | "high" = "low";
    let allPassed = true;

    for (let i = 0; i < action.steps.length; i++) {
      const stepResult = checkSafety(action.steps[i], customLimits);
      stepResult.checks.forEach((c) => {
        allChecks.push({ ...c, name: `Step ${i + 1}: ${c.name}` });
      });
      if (!stepResult.passed) allPassed = false;
      if (stepResult.riskLevel === "high") worstRisk = "high";
      else if (stepResult.riskLevel === "medium" && worstRisk !== "high") worstRisk = "medium";
    }

    return { passed: allPassed, riskLevel: worstRisk, checks: allChecks };
  }

  const checks: SafetyCheck[] = [];

  // Address validation
  if (action.params.to) {
    const to = action.params.to;

    const isValid = isAddress(to);
    checks.push({
      name: "Address Format",
      passed: isValid,
      message: isValid ? `Valid address: ${to}` : `Invalid address format: ${to}`,
    });

    if (isValid) {
      const isZero =
        to.toLowerCase() === "0x0000000000000000000000000000000000000000";
      checks.push({
        name: "Zero Address",
        passed: !isZero,
        message: isZero ? "Cannot send to zero address" : "Not zero address",
      });

      try {
        getAddress(to);
        checks.push({ name: "Address Checksum", passed: true, message: "Valid checksum" });
      } catch {
        checks.push({ name: "Address Checksum", passed: true, message: "Address accepted (non-checksummed)" });
      }

      const isBlocked = BLOCKED_ADDRESSES.some(
        (addr) => addr.toLowerCase() === to.toLowerCase()
      );
      checks.push({
        name: "Blocklist",
        passed: !isBlocked,
        message: isBlocked ? "Address is on the blocklist" : "Address not blocked",
      });
    }
  }

  // Amount limits
  if (action.params.amount) {
    const amount = parseFloat(action.params.amount);

    checks.push({
      name: "Positive Amount",
      passed: amount > 0,
      message:
        amount > 0
          ? `Amount is positive: ${amount}`
          : `Amount must be positive, got: ${amount}`,
    });

    // Only check BNB limits for native transfers and BNB swaps
    const isBnbTransfer = action.type === "TRANSFER_NATIVE";
    const isBnbSwap = action.type === "SWAP_TOKENS" && action.params.fromToken?.toUpperCase() === "BNB";

    // Use custom limits from user settings, fall back to constants
    const maxPerTx = customLimits?.perTxLimitBnb ?? MAX_SINGLE_TRANSFER_BNB;
    const maxDaily = customLimits?.dailyLimitBnb ?? DAILY_LIMIT_BNB;

    if (isBnbTransfer || isBnbSwap) {
      checks.push({
        name: "Single Transfer Limit",
        passed: amount <= maxPerTx,
        message:
          amount <= maxPerTx
            ? `${amount} BNB within limit (max ${maxPerTx} BNB)`
            : `${amount} BNB exceeds single transfer limit of ${maxPerTx} BNB`,
      });

      checks.push({
        name: "Daily Limit",
        passed: amount <= maxDaily,
        message:
          amount <= maxDaily
            ? `${amount} BNB within daily limit (max ${maxDaily} BNB)`
            : `${amount} BNB exceeds daily limit of ${maxDaily} BNB`,
      });
    }
  }

  // Token transfer validation
  if (action.type === "TOKEN_TRANSFER") {
    const tokenSymbol = action.params.token?.toUpperCase();
    const validTokens = Object.keys(TOKENS);
    const tokenValid = validTokens.includes(tokenSymbol);
    checks.push({
      name: "Token Symbol",
      passed: tokenValid,
      message: tokenValid
        ? `Valid token: ${tokenSymbol}`
        : `Unknown token: ${tokenSymbol}. Available: ${validTokens.join(", ")}`,
    });
  }

  // Swap-specific validations
  if (action.type === "SWAP_TOKENS") {
    const { fromToken, toToken } = action.params;

    // Validate token symbols
    const validTokens = ["BNB", ...Object.keys(TOKENS)];
    const fromValid = validTokens.includes(fromToken?.toUpperCase());
    const toValid = validTokens.includes(toToken?.toUpperCase());

    checks.push({
      name: "Source Token",
      passed: fromValid,
      message: fromValid
        ? `Valid source token: ${fromToken}`
        : `Unknown token: ${fromToken}. Available: ${validTokens.join(", ")}`,
    });

    checks.push({
      name: "Destination Token",
      passed: toValid,
      message: toValid
        ? `Valid destination token: ${toToken}`
        : `Unknown token: ${toToken}. Available: ${validTokens.join(", ")}`,
    });

    // Cannot swap same token
    const sameToken = fromToken?.toUpperCase() === toToken?.toUpperCase();
    checks.push({
      name: "Different Tokens",
      passed: !sameToken,
      message: sameToken ? "Cannot swap a token to itself" : "Source and destination tokens are different",
    });
  }

  // Unlimited approval detection
  if (action.type === "TOKEN_APPROVE" && action.params.amount) {
    const amount = parseFloat(action.params.amount);
    const isUnlimited = amount > 1_000_000;
    checks.push({
      name: "Unlimited Approval",
      passed: !isUnlimited,
      message: isUnlimited
        ? "WARNING: This looks like an unlimited token approval"
        : "Approval amount appears reasonable",
    });
  }

  const allPassed = checks.every((c) => c.passed);
  const hasHighRiskFailure = checks.some(
    (c) =>
      !c.passed &&
      ["Blocklist", "Zero Address", "Unlimited Approval", "Address Format", "Source Token", "Destination Token", "Token Symbol"].includes(
        c.name
      )
  );

  let riskLevel: "low" | "medium" | "high" = "low";
  if (!allPassed && hasHighRiskFailure) riskLevel = "high";
  else if (!allPassed) riskLevel = "medium";

  return { passed: allPassed, riskLevel, checks };
}
