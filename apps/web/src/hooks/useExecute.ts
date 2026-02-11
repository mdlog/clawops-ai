"use client";

import {
  useWriteContract,
  useSendTransaction,
  useWaitForTransactionReceipt,
} from "wagmi";

const ERC20_TRANSFER_ABI = [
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
] as const;

const ERC20_APPROVE_ABI = [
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
] as const;

export function useExecute() {
  // For raw BNB transfers
  const {
    sendTransaction,
    data: sendHash,
    isPending: isSendPending,
    error: sendError,
  } = useSendTransaction();

  // For contract interactions (token transfer, approve, swap)
  const {
    writeContract,
    data: writeHash,
    isPending: isWritePending,
    error: writeError,
  } = useWriteContract();

  // Use whichever hash is active
  const hash = sendHash || writeHash;

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    error: confirmError,
  } = useWaitForTransactionReceipt({ hash });

  /** Send native BNB directly from user's wallet */
  const sendNative = (to: string, value: bigint) => {
    sendTransaction({
      to: to as `0x${string}`,
      value,
    });
  };

  /** Transfer ERC20 tokens directly from user's wallet */
  const transferToken = (tokenAddress: string, to: string, amount: bigint) => {
    writeContract({
      address: tokenAddress as `0x${string}`,
      abi: ERC20_TRANSFER_ABI,
      functionName: "transfer",
      args: [to as `0x${string}`, amount],
    });
  };

  /** Approve ERC20 token spending */
  const approveToken = (tokenAddress: string, spender: string, amount: bigint) => {
    writeContract({
      address: tokenAddress as `0x${string}`,
      abi: ERC20_APPROVE_ABI,
      functionName: "approve",
      args: [spender as `0x${string}`, amount],
    });
  };

  /** Call a contract directly (for swaps, etc.) */
  const callContract = (
    contractAddress: string,
    abi: readonly unknown[],
    functionName: string,
    args: readonly unknown[],
    value?: bigint,
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    writeContract({
      address: contractAddress as `0x${string}`,
      abi,
      functionName,
      args,
      ...(value && value > 0n ? { value } : {}),
    } as any);
  };

  return {
    sendNative,
    transferToken,
    approveToken,
    callContract,
    hash,
    isWritePending: isWritePending || isSendPending,
    isConfirming,
    isConfirmed,
    error: sendError || writeError || confirmError,
  };
}
