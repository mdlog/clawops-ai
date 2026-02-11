import { anthropic, SYSTEM_PROMPT } from "./claude";
import { ALL_TOOLS } from "./tools";
import type { ParsedAction } from "@clawops/shared";

export async function parseIntent(
  command: string,
  walletAddress: string
): Promise<ParsedAction> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    tools: ALL_TOOLS,
    tool_choice: { type: "any" },
    messages: [
      {
        role: "user",
        content: `My wallet address is ${walletAddress}.\n\nExecute this command: "${command}"`,
      },
    ],
  });

  const toolUseBlock = response.content.find(
    (block) => block.type === "tool_use"
  );

  if (!toolUseBlock || toolUseBlock.type !== "tool_use") {
    return {
      type: "REFUSED",
      params: {},
      description: "",
      reason: "Could not understand the command. Try: \"Send 0.01 BNB to 0x...\", \"Swap 0.1 BNB to USDT\", or type \"help\".",
    };
  }

  const input = toolUseBlock.input as Record<string, unknown>;

  switch (toolUseBlock.name) {
    case "transfer_native":
      return {
        type: "TRANSFER_NATIVE",
        params: {
          to: input.to as string,
          amount: input.amount as string,
        },
        description: input.description as string,
      };

    case "transfer_token":
      return {
        type: "TOKEN_TRANSFER",
        params: {
          token: (input.token as string).toUpperCase(),
          to: input.to as string,
          amount: input.amount as string,
        },
        description: input.description as string,
      };

    case "token_approve":
      return {
        type: "TOKEN_APPROVE",
        params: {
          token: input.token as string,
          spender: input.spender as string,
          amount: input.amount as string,
        },
        description: input.description as string,
      };

    case "swap_tokens":
      return {
        type: "SWAP_TOKENS",
        params: {
          fromToken: (input.fromToken as string).toUpperCase(),
          toToken: (input.toToken as string).toUpperCase(),
          amount: input.amount as string,
        },
        description: input.description as string,
      };

    case "multi_step_plan": {
      const steps = (input.steps as Array<Record<string, unknown>>).map(
        (step) => {
          const actionMap: Record<string, string> = {
            transfer_native: "TRANSFER_NATIVE",
            transfer_token: "TOKEN_TRANSFER",
            token_approve: "TOKEN_APPROVE",
            swap_tokens: "SWAP_TOKENS",
          };
          const params = step.params as Record<string, string>;
          // Normalize token symbols to uppercase
          if (params.fromToken) params.fromToken = params.fromToken.toUpperCase();
          if (params.toToken) params.toToken = params.toToken.toUpperCase();
          return {
            type: (actionMap[step.action as string] || step.action) as ParsedAction["type"],
            params,
            description: step.description as string,
          };
        }
      );
      return {
        type: "MULTI_STEP",
        params: { name: input.name as string },
        description: input.description as string,
        steps,
      };
    }

    case "decode_transaction":
      return {
        type: "DECODE_TX",
        params: { txHash: input.txHash as string },
        description: input.description as string,
      };

    case "check_price":
      return {
        type: "CHECK_PRICE",
        params: {
          action: input.action as string,
          amount: (input.amount as string) || "",
        },
        description: input.description as string,
      };

    case "refuse_action":
      return {
        type: "REFUSED",
        params: {},
        description: "",
        reason: input.reason as string,
      };

    default:
      return {
        type: "REFUSED",
        params: {},
        description: "",
        reason: "Unknown action type",
      };
  }
}
