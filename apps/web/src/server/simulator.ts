import { createPublicClient, http, formatGwei } from "viem";
import { bscTestnet } from "viem/chains";
import type { TxPlan, SimulationResult } from "@clawops/shared";

const client = createPublicClient({
  chain: bscTestnet,
  transport: http(
    process.env.NEXT_PUBLIC_BSC_TESTNET_RPC ||
      "https://data-seed-prebsc-1-s1.bnbchain.org:8545"
  ),
});

export async function simulateTx(
  txPlan: TxPlan,
  from: string
): Promise<SimulationResult> {
  try {
    const gasEstimate = await client.estimateGas({
      to: txPlan.to as `0x${string}`,
      value: BigInt(txPlan.value),
      data: txPlan.data as `0x${string}`,
      account: from as `0x${string}`,
    });

    let callSuccess = true;
    try {
      await client.call({
        to: txPlan.to as `0x${string}`,
        value: BigInt(txPlan.value),
        data: txPlan.data as `0x${string}`,
        account: from as `0x${string}`,
      });
    } catch {
      callSuccess = false;
    }

    const gasPrice = await client.getGasPrice();
    const estimatedCost = gasEstimate * gasPrice;

    let riskFlag: "low" | "medium" | "high" = "low";
    if (!callSuccess) riskFlag = "high";
    else if (gasEstimate > 200_000n) riskFlag = "medium";

    return {
      success: callSuccess,
      estimatedGas: gasEstimate.toString(),
      gasPrice: formatGwei(gasPrice),
      estimatedCostWei: estimatedCost.toString(),
      expectedStateChange: callSuccess
        ? "Transaction expected to succeed"
        : "Simulation indicates potential failure",
      riskFlag,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return {
      success: false,
      estimatedGas: "0",
      gasPrice: "0",
      estimatedCostWei: "0",
      expectedStateChange: `Simulation error: ${message}`,
      riskFlag: "high",
    };
  }
}
