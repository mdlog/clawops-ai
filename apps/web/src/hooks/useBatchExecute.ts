"use client";

import { useState, useCallback } from "react";
import { useSendTransaction } from "wagmi";

export interface BatchTransfer {
  to: string;
  value: bigint;
}

export interface BatchProgress {
  total: number;
  current: number;
  completed: number;
  failed: number;
}

export interface BatchResult {
  index: number;
  hash: string;
  success: boolean;
  error?: string;
}

export function useBatchExecute() {
  const [progress, setProgress] = useState<BatchProgress>({
    total: 0,
    current: 0,
    completed: 0,
    failed: 0,
  });
  const [isExecuting, setIsExecuting] = useState(false);

  const { sendTransactionAsync } = useSendTransaction();

  const executeBatch = useCallback(
    async (
      transfers: BatchTransfer[],
      onEachComplete?: (index: number, hash: string, success: boolean, error?: string) => void
    ): Promise<BatchResult[]> => {
      setIsExecuting(true);
      setProgress({ total: transfers.length, current: 0, completed: 0, failed: 0 });

      const results: BatchResult[] = [];

      for (let i = 0; i < transfers.length; i++) {
        const transfer = transfers[i];
        setProgress((prev) => ({ ...prev, current: i + 1 }));

        try {
          const hash = await sendTransactionAsync({
            to: transfer.to as `0x${string}`,
            value: transfer.value,
          });

          setProgress((prev) => ({ ...prev, completed: prev.completed + 1 }));
          results.push({ index: i, hash, success: true });
          onEachComplete?.(i, hash, true);

          // Delay between transactions for nonce management
          if (i < transfers.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        } catch (error) {
          const msg = error instanceof Error ? error.message : "Transaction failed";
          setProgress((prev) => ({ ...prev, failed: prev.failed + 1 }));
          results.push({ index: i, hash: "", success: false, error: msg });
          onEachComplete?.(i, "", false, msg);
        }
      }

      setIsExecuting(false);
      return results;
    },
    [sendTransactionAsync]
  );

  return { executeBatch, progress, isExecuting };
}
