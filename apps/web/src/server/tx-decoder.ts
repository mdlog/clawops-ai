import { createPublicClient, http, formatEther, formatGwei } from "viem";
import { bscTestnet } from "viem/chains";
import { anthropic } from "./claude";
import type { DecodedTransaction } from "@clawops/shared";
import { TOKEN_BY_ADDRESS } from "@clawops/shared";

const client = createPublicClient({
  chain: bscTestnet,
  transport: http(
    process.env.NEXT_PUBLIC_BSC_TESTNET_RPC ||
      "https://data-seed-prebsc-1-s1.bnbchain.org:8545"
  ),
});

export async function decodeTx(txHash: string): Promise<DecodedTransaction> {
  const hash = txHash as `0x${string}`;

  // Fetch transaction and receipt
  const [tx, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash }),
  ]);

  const block = await client.getBlock({ blockNumber: tx.blockNumber! });

  const value = formatEther(tx.value);
  const gasUsed = receipt.gasUsed.toString();
  const gasPrice = formatGwei(tx.gasPrice || 0n);
  const status = receipt.status === "success" ? "success" : "failed";

  // Detect token transfers from logs (Transfer event signature)
  const transferEventSig = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
  const tokenTransfers = receipt.logs
    .filter((log) => log.topics[0] === transferEventSig && log.topics.length >= 3)
    .map((log) => {
      const from = "0x" + (log.topics[1]?.slice(26) || "");
      const to = "0x" + (log.topics[2]?.slice(26) || "");
      const amount = log.data ? formatEther(BigInt(log.data)) : "0";
      const tokenAddr = log.address.toLowerCase();
      const symbol = TOKEN_BY_ADDRESS[tokenAddr] || "UNKNOWN";
      return { token: log.address, tokenSymbol: symbol, from, to, amount };
    });

  // Determine method from input data
  let method = "Native Transfer";
  const inputData = tx.input;
  if (inputData && inputData.length > 10) {
    const selector = inputData.slice(0, 10);
    const knownSelectors: Record<string, string> = {
      "0x7ff36ab5": "swapExactETHForTokens (PancakeSwap)",
      "0x18cbafe5": "swapExactTokensForETH (PancakeSwap)",
      "0x38ed1739": "swapExactTokensForTokens (PancakeSwap)",
      "0x095ea7b3": "approve (ERC20)",
      "0xa9059cbb": "transfer (ERC20)",
      "0x23b872dd": "transferFrom (ERC20)",
      "0xb6f9de95": "swapExactETHForTokensSupportingFeeOnTransferTokens",
    };
    method = knownSelectors[selector] || `Unknown (${selector})`;
  }

  // Use Claude to generate a human-readable explanation
  let explanation: string;
  try {
    const explainResponse = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `Explain this BSC testnet transaction in 2-3 concise sentences:
- Hash: ${txHash}
- From: ${tx.from}
- To: ${tx.to}
- Value: ${value} BNB
- Method: ${method}
- Status: ${status}
- Gas Used: ${gasUsed}
- Gas Price: ${gasPrice} Gwei
- Token Transfers: ${tokenTransfers.length > 0 ? tokenTransfers.map((t) => `${t.amount} ${t.tokenSymbol} from ${t.from.slice(0, 8)}... to ${t.to.slice(0, 8)}...`).join(", ") : "None"}
- Timestamp: ${new Date(Number(block.timestamp) * 1000).toISOString()}

Explain what this transaction did in plain language. Be specific about amounts and addresses.`,
        },
      ],
    });
    const textBlock = explainResponse.content.find((b) => b.type === "text");
    explanation = textBlock ? textBlock.text : "Transaction decoded successfully.";
  } catch {
    explanation = `${status === "success" ? "Successful" : "Failed"} transaction: ${method} with ${value} BNB. Gas used: ${gasUsed} at ${gasPrice} Gwei.`;
  }

  return {
    hash: txHash,
    from: tx.from,
    to: tx.to || "",
    value,
    method,
    gasUsed,
    gasPrice,
    status,
    timestamp: Number(block.timestamp),
    explanation,
    tokenTransfers,
  };
}
