"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useTxHistory } from "./useTxHistory";

type TxHistoryContextType = ReturnType<typeof useTxHistory>;

const TxHistoryContext = createContext<TxHistoryContextType | null>(null);

export function TxHistoryProvider({ children }: { children: ReactNode }) {
  const txHistory = useTxHistory();
  return (
    <TxHistoryContext.Provider value={txHistory}>
      {children}
    </TxHistoryContext.Provider>
  );
}

export function useSharedTxHistory(): TxHistoryContextType {
  const ctx = useContext(TxHistoryContext);
  if (!ctx) throw new Error("useSharedTxHistory must be used within TxHistoryProvider");
  return ctx;
}
