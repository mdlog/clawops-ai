"use client";

import { useState } from "react";
import { TransactionRecord } from "@/hooks/useTxHistory";

interface TransactionSearchProps {
  transactions: TransactionRecord[];
  onResults: (results: TransactionRecord[]) => void;
}

export function TransactionSearch({ transactions, onResults }: TransactionSearchProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (q: string) => {
    setQuery(q);

    if (!q.trim()) {
      onResults(transactions);
      return;
    }

    const lowerQuery = q.toLowerCase();
    const results = transactions.filter((tx) => {
      return (
        tx.hash.toLowerCase().includes(lowerQuery) ||
        tx.recipient.toLowerCase().includes(lowerQuery) ||
        tx.amount.includes(q) ||
        tx.type.toLowerCase().includes(lowerQuery)
      );
    });

    onResults(results);
  };

  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Search by hash, address, amount..."
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg bg-[rgba(0,215,255,0.05)] border border-[rgba(0,215,255,0.2)] text-white/80 placeholder-white/30 font-mono text-sm focus:outline-none focus:border-[rgba(0,215,255,0.4)] transition-all"
      />
      {query && (
        <button
          onClick={() => handleSearch("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
        >
          ✕
        </button>
      )}
    </div>
  );
}
