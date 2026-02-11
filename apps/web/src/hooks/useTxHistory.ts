"use client";

import { useState, useCallback, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";

export interface TransactionRecord {
  hash: string;
  type: "TRANSFER_NATIVE" | "TOKEN_TRANSFER" | "TOKEN_APPROVE" | "SWAP_TOKENS";
  amount: string;
  recipient: string;
  timestamp: number;
  status: "pending" | "confirmed" | "failed";
  error?: string;
}

export function useTxHistory() {
  const [historyFromStorage, setHistoryStorage] = useLocalStorage<TransactionRecord[]>("tx_history", []);
  const [history, setHistory] = useState<TransactionRecord[]>(historyFromStorage);
  const [pendingTx, setPendingTx] = useState<TransactionRecord | null>(null);

  // Sync changes back to localStorage
  useEffect(() => {
    setHistoryStorage(history);
  }, [history, setHistoryStorage]);

  // Sync storage changes to state
  useEffect(() => {
    setHistory(historyFromStorage);
  }, [historyFromStorage]);

  const addTransaction = useCallback(
    (tx: Omit<TransactionRecord, "status" | "timestamp">) => {
      const newTx: TransactionRecord = {
        ...tx,
        status: "pending",
        timestamp: Date.now(),
      };
      setPendingTx(newTx);
      return newTx;
    },
    []
  );

  const confirmTransaction = useCallback((hash: string) => {
    setPendingTx((prev) => {
      if (prev) {
        const confirmed = { ...prev, hash, status: "confirmed" as const };
        setHistory((history) => [confirmed, ...history.slice(0, 49)]);
      }
      return null;
    });
  }, []);

  const failTransaction = useCallback((hash: string, error: string) => {
    setPendingTx((prev) => {
      if (prev) {
        const failed = { ...prev, hash: hash || prev.hash, status: "failed" as const, error };
        setHistory((history) => [failed, ...history.slice(0, 49)]);
      }
      return null;
    });
  }, []);

  const getRecent = useCallback((count: number = 5): TransactionRecord[] => {
    const allTxs = [
      ...(pendingTx ? [pendingTx] : []),
      ...history,
    ];
    return allTxs.slice(0, count);
  }, [pendingTx, history]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setPendingTx(null);
  }, []);

  return {
    history,
    pending: pendingTx ? [pendingTx] : [],
    addTransaction,
    confirmTransaction,
    failTransaction,
    getRecent,
    clearHistory,
  };
}
