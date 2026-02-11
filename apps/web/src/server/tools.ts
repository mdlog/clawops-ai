import type Anthropic from "@anthropic-ai/sdk";

export const transferNativeTool: Anthropic.Tool = {
  name: "transfer_native",
  description: "Transfer native BNB to a recipient address",
  input_schema: {
    type: "object" as const,
    properties: {
      to: { type: "string", description: "Recipient address (0x-prefixed, 42 characters)" },
      amount: { type: "string", description: "Amount of BNB to send (e.g., '0.01')" },
      description: { type: "string", description: "Human-readable explanation of what this transaction does" },
    },
    required: ["to", "amount", "description"],
  },
};

export const tokenApproveTool: Anthropic.Tool = {
  name: "token_approve",
  description: "Approve a token for spending by a spender address",
  input_schema: {
    type: "object" as const,
    properties: {
      token: { type: "string", description: "Token contract address" },
      spender: { type: "string", description: "Spender address to approve" },
      amount: { type: "string", description: "Amount to approve (in human-readable token units)" },
      description: { type: "string", description: "Human-readable explanation" },
    },
    required: ["token", "spender", "amount", "description"],
  },
};

export const transferTokenTool: Anthropic.Tool = {
  name: "transfer_token",
  description: "Transfer ERC20 tokens (USDT, BUSD, CAKE, DAI) to a recipient address. Use this when user wants to send/transfer tokens (not native BNB). Available tokens: BUSD, USDT, CAKE, DAI.",
  input_schema: {
    type: "object" as const,
    properties: {
      token: { type: "string", description: "Token symbol to transfer (e.g., 'USDT', 'BUSD', 'CAKE', 'DAI')" },
      to: { type: "string", description: "Recipient address (0x-prefixed, 42 characters)" },
      amount: { type: "string", description: "Amount of tokens to send (e.g., '10', '100.5')" },
      description: { type: "string", description: "Human-readable explanation of the transfer" },
    },
    required: ["token", "to", "amount", "description"],
  },
};

export const swapTokensTool: Anthropic.Tool = {
  name: "swap_tokens",
  description: "Swap tokens on PancakeSwap DEX. Supports BNB<>Token and Token<>Token swaps on BSC Testnet. Available tokens: BNB, BUSD, USDT, CAKE, DAI.",
  input_schema: {
    type: "object" as const,
    properties: {
      fromToken: { type: "string", description: "Source token symbol (e.g., 'BNB', 'BUSD', 'USDT', 'CAKE'). Use 'BNB' for native BNB." },
      toToken: { type: "string", description: "Destination token symbol (e.g., 'BNB', 'BUSD', 'USDT', 'CAKE'). Use 'BNB' for native BNB." },
      amount: { type: "string", description: "Amount of source token to swap (e.g., '0.1')" },
      description: { type: "string", description: "Human-readable explanation of the swap" },
    },
    required: ["fromToken", "toToken", "amount", "description"],
  },
};

export const multiStepTool: Anthropic.Tool = {
  name: "multi_step_plan",
  description: "Create a multi-step workflow that chains multiple operations. Use when user wants something requiring multiple transactions (e.g., 'swap BNB to CAKE then send to 0x...', 'approve then swap', 'swap and stake').",
  input_schema: {
    type: "object" as const,
    properties: {
      name: { type: "string", description: "Short name for the workflow" },
      steps: {
        type: "array",
        description: "Array of steps to execute in order",
        items: {
          type: "object",
          properties: {
            action: { type: "string", description: "Action type: 'transfer_native', 'transfer_token', 'token_approve', or 'swap_tokens'" },
            params: { type: "object", description: "Parameters for the action" },
            description: { type: "string", description: "What this step does" },
          },
          required: ["action", "params", "description"],
        },
      },
      description: { type: "string", description: "Overall description of the workflow" },
    },
    required: ["name", "steps", "description"],
  },
};

export const decodeTxTool: Anthropic.Tool = {
  name: "decode_transaction",
  description: "Decode and explain a blockchain transaction by its hash. User provides a tx hash (0x...) and agent explains what happened.",
  input_schema: {
    type: "object" as const,
    properties: {
      txHash: { type: "string", description: "Transaction hash to decode (0x-prefixed, 66 characters)" },
      description: { type: "string", description: "What the user wants to know" },
    },
    required: ["txHash", "description"],
  },
};

export const checkPriceTool: Anthropic.Tool = {
  name: "check_price",
  description: "Check BNB price in USD, or convert USD<>BNB amounts. Use when user asks about prices, says 'send $X worth of BNB', or asks 'how much is X BNB worth'.",
  input_schema: {
    type: "object" as const,
    properties: {
      action: { type: "string", description: "'get_price' to check BNB/USD price, 'usd_to_bnb' to convert USD→BNB, 'bnb_to_usd' to convert BNB→USD" },
      amount: { type: "string", description: "Amount to convert (optional for get_price)" },
      description: { type: "string", description: "Human-readable explanation" },
    },
    required: ["action", "description"],
  },
};

export const refuseActionTool: Anthropic.Tool = {
  name: "refuse_action",
  description: "Refuse to execute an action that is unsafe, ambiguous, or unsupported",
  input_schema: {
    type: "object" as const,
    properties: {
      reason: { type: "string", description: "Clear explanation of why the action was refused" },
    },
    required: ["reason"],
  },
};

export const ALL_TOOLS: Anthropic.Tool[] = [
  transferNativeTool,
  transferTokenTool,
  tokenApproveTool,
  swapTokensTool,
  multiStepTool,
  decodeTxTool,
  checkPriceTool,
  refuseActionTool,
];
