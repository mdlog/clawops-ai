export type ActionType =
  | "TRANSFER_NATIVE"
  | "TOKEN_TRANSFER"
  | "TOKEN_APPROVE"
  | "SWAP_TOKENS"
  | "MULTI_STEP"
  | "DECODE_TX"
  | "CHECK_PRICE"
  | "STAKE"
  | "CUSTOM"
  | "REFUSED";

export type RiskLevel = "low" | "medium" | "high";

export interface ParsedAction {
  type: ActionType;
  params: Record<string, string>;
  description: string;
  reason?: string;
  // Multi-step workflow
  steps?: ParsedAction[];
}

export interface SafetyCheck {
  name: string;
  passed: boolean;
  message: string;
}

export interface SafetyCheckResult {
  passed: boolean;
  riskLevel: RiskLevel;
  checks: SafetyCheck[];
}

export interface TxPlan {
  to: string;
  value: string;
  data: string;
  gasLimit: string;
  humanReadable: Record<string, string>;
}

export interface SimulationResult {
  success: boolean;
  estimatedGas: string;
  gasPrice: string;
  estimatedCostWei: string;
  expectedStateChange: string;
  riskFlag: RiskLevel;
}

// Multi-step workflow types
export interface WorkflowStep {
  id: string;
  action: ParsedAction;
  txPlan?: TxPlan;
  status: "pending" | "executing" | "completed" | "failed" | "skipped";
  txHash?: string;
  error?: string;
  description: string;
}

export interface Workflow {
  id: string;
  name: string;
  steps: WorkflowStep[];
  status: "planning" | "executing" | "completed" | "failed";
  currentStepIndex: number;
}

// Strategy template types
export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: "defi" | "transfer" | "management";
  steps: string[];
  params: StrategyParam[];
}

export interface StrategyParam {
  key: string;
  label: string;
  type: "amount" | "address" | "token" | "percentage";
  placeholder: string;
  required: boolean;
}

// Decoded transaction data
export interface DecodedTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  method?: string;
  args?: Record<string, string>;
  gasUsed: string;
  gasPrice: string;
  status: "success" | "failed";
  timestamp: number;
  explanation: string;
  tokenTransfers?: TokenTransfer[];
}

export interface TokenTransfer {
  token: string;
  tokenSymbol: string;
  from: string;
  to: string;
  amount: string;
}

// Price data
export interface PriceData {
  bnbUsd: number;
  timestamp: number;
  source: string;
}

export interface AgentResponse {
  success: boolean;
  action?: ParsedAction;
  safety?: SafetyCheckResult;
  simulation?: SimulationResult;
  txPlan?: TxPlan;
  explanation: string;
  // Multi-step workflow
  workflow?: Workflow;
  // Decoded transaction
  decodedTx?: DecodedTransaction;
  // Price data
  priceData?: PriceData;
}
