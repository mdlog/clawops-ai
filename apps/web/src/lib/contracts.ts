import { AGENT_EXECUTOR_ABI, AGENT_EXECUTOR_ADDRESS } from "@clawops/shared";

export const agentExecutorConfig = {
  address: AGENT_EXECUTOR_ADDRESS as `0x${string}`,
  abi: AGENT_EXECUTOR_ABI,
} as const;
