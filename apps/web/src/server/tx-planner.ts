import { encodeFunctionData, parseEther } from "viem";
import {
  AGENT_EXECUTOR_ABI,
  AGENT_EXECUTOR_ADDRESS,
  PANCAKESWAP_ROUTER_ABI,
  PANCAKESWAP_ROUTER_ADDRESS,
  WBNB_ADDRESS,
  TOKENS,
  SWAP_DEADLINE_MINUTES,
} from "@clawops/shared";
import type { ParsedAction, TxPlan } from "@clawops/shared";

function getTokenAddress(symbol: string): string {
  const upper = symbol.toUpperCase();
  if (upper === "BNB") return WBNB_ADDRESS;
  const token = TOKENS[upper];
  if (!token) throw new Error(`Unknown token: ${symbol}. Available: BNB, ${Object.keys(TOKENS).join(", ")}`);
  return token.address;
}

function getDeadline(): bigint {
  return BigInt(Math.floor(Date.now() / 1000) + SWAP_DEADLINE_MINUTES * 60);
}

export function buildTxPlan(action: ParsedAction): TxPlan {
  switch (action.type) {
    case "TRANSFER_NATIVE": {
      const { to, amount } = action.params;
      const valueWei = parseEther(amount);

      const data = encodeFunctionData({
        abi: AGENT_EXECUTOR_ABI,
        functionName: "execute",
        args: [to as `0x${string}`, valueWei, "0x"],
      });

      return {
        to: AGENT_EXECUTOR_ADDRESS,
        value: "0",
        data,
        gasLimit: "150000",
        humanReadable: {
          action: "Transfer BNB",
          from: "Your wallet (via AgentExecutor)",
          to,
          amount: `${amount} BNB`,
        },
      };
    }

    case "TOKEN_APPROVE": {
      const { token, spender, amount } = action.params;

      const approveData = encodeFunctionData({
        abi: [
          {
            name: "approve",
            type: "function",
            inputs: [
              { name: "spender", type: "address" },
              { name: "amount", type: "uint256" },
            ],
            outputs: [{ type: "bool" }],
            stateMutability: "nonpayable",
          },
        ] as const,
        functionName: "approve",
        args: [spender as `0x${string}`, parseEther(amount)],
      });

      const data = encodeFunctionData({
        abi: AGENT_EXECUTOR_ABI,
        functionName: "execute",
        args: [token as `0x${string}`, 0n, approveData],
      });

      return {
        to: AGENT_EXECUTOR_ADDRESS,
        value: "0",
        data,
        gasLimit: "200000",
        humanReadable: {
          action: "Token Approval",
          token,
          spender,
          amount: `${amount} tokens`,
        },
      };
    }

    case "TOKEN_TRANSFER": {
      const { token, to, amount } = action.params;
      const tokenUpper = token.toUpperCase();
      const tokenAddress = getTokenAddress(tokenUpper);
      const amountWei = parseEther(amount);

      const transferData = encodeFunctionData({
        abi: [
          {
            name: "transfer",
            type: "function",
            inputs: [
              { name: "to", type: "address" },
              { name: "amount", type: "uint256" },
            ],
            outputs: [{ type: "bool" }],
            stateMutability: "nonpayable",
          },
        ] as const,
        functionName: "transfer",
        args: [to as `0x${string}`, amountWei],
      });

      return {
        to: tokenAddress,
        value: "0",
        data: transferData,
        gasLimit: "100000",
        humanReadable: {
          action: "Token Transfer",
          token: tokenUpper,
          to,
          amount: `${amount} ${tokenUpper}`,
        },
      };
    }

    case "SWAP_TOKENS": {
      const { fromToken, toToken, amount } = action.params;
      const fromUpper = fromToken.toUpperCase();
      const toUpper = toToken.toUpperCase();
      const amountWei = parseEther(amount);
      const deadline = getDeadline();

      if (fromUpper === "BNB") {
        // BNB → Token: swapExactETHForTokens
        const toAddress = getTokenAddress(toUpper);
        const path = [WBNB_ADDRESS, toAddress] as readonly `0x${string}`[];

        const swapData = encodeFunctionData({
          abi: PANCAKESWAP_ROUTER_ABI,
          functionName: "swapExactETHForTokens",
          args: [0n, path, "WALLET_PLACEHOLDER" as `0x${string}`, deadline],
        });

        return {
          to: PANCAKESWAP_ROUTER_ADDRESS,
          value: amountWei.toString(),
          data: swapData,
          gasLimit: "300000",
          humanReadable: {
            action: "Swap on PancakeSwap",
            protocol: "PancakeSwap V2",
            from: `${amount} BNB`,
            to: toUpper,
            router: PANCAKESWAP_ROUTER_ADDRESS,
            slippage: "0.5%",
          },
        };
      } else if (toUpper === "BNB") {
        // Token → BNB: swapExactTokensForETH
        const fromAddress = getTokenAddress(fromUpper);
        const path = [fromAddress, WBNB_ADDRESS] as readonly `0x${string}`[];

        const swapData = encodeFunctionData({
          abi: PANCAKESWAP_ROUTER_ABI,
          functionName: "swapExactTokensForETH",
          args: [amountWei, 0n, path, "WALLET_PLACEHOLDER" as `0x${string}`, deadline],
        });

        return {
          to: PANCAKESWAP_ROUTER_ADDRESS,
          value: "0",
          data: swapData,
          gasLimit: "300000",
          humanReadable: {
            action: "Swap on PancakeSwap",
            protocol: "PancakeSwap V2",
            from: `${amount} ${fromUpper}`,
            to: "BNB",
            router: PANCAKESWAP_ROUTER_ADDRESS,
            slippage: "0.5%",
          },
        };
      } else {
        // Token → Token: swapExactTokensForTokens
        const fromAddress = getTokenAddress(fromUpper);
        const toAddress = getTokenAddress(toUpper);
        const path = [fromAddress, WBNB_ADDRESS, toAddress] as readonly `0x${string}`[];

        const swapData = encodeFunctionData({
          abi: PANCAKESWAP_ROUTER_ABI,
          functionName: "swapExactTokensForTokens",
          args: [amountWei, 0n, path, "WALLET_PLACEHOLDER" as `0x${string}`, deadline],
        });

        return {
          to: PANCAKESWAP_ROUTER_ADDRESS,
          value: "0",
          data: swapData,
          gasLimit: "350000",
          humanReadable: {
            action: "Swap on PancakeSwap",
            protocol: "PancakeSwap V2",
            from: `${amount} ${fromUpper}`,
            to: toUpper,
            router: PANCAKESWAP_ROUTER_ADDRESS,
            slippage: "0.5%",
          },
        };
      }
    }

    default:
      throw new Error(`Unsupported action type: ${action.type}`);
  }
}
