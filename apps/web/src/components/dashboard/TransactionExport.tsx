"use client";

import { TransactionRecord } from "@/hooks/useTxHistory";
import { useToast } from "@/components/notifications/ToastContainer";

interface TransactionExportProps {
  transactions: TransactionRecord[];
}

export function TransactionExport({ transactions }: TransactionExportProps) {
  const { addToast } = useToast();

  const exportAsCSV = () => {
    if (transactions.length === 0) {
      addToast("No transactions to export", "warning");
      return;
    }

    const headers = ["Date", "Type", "To", "Amount (BNB)", "Status", "Hash"];
    const rows = transactions.map((tx) => [
      new Date(tx.timestamp).toLocaleString(),
      tx.type === "TRANSFER_NATIVE" ? "Send" : "Approve",
      tx.recipient,
      tx.amount,
      tx.status,
      tx.hash,
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

    downloadFile(csv, "transactions.csv", "text/csv");
    addToast("✓ Exported as CSV", "success");
  };

  const exportAsJSON = () => {
    if (transactions.length === 0) {
      addToast("No transactions to export", "warning");
      return;
    }

    const json = JSON.stringify(transactions, null, 2);
    downloadFile(json, "transactions.json", "application/json");
    addToast("✓ Exported as JSON", "success");
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass rounded-lg p-4 border border-[rgba(0,215,255,0.1)] space-y-3">
      <h3 className="text-sm font-mono font-semibold text-white/80 flex items-center gap-2">
        <span>Export Transactions</span>
        <span className="text-xs text-white/40">({transactions.length} total)</span>
      </h3>

      <div className="flex gap-2">
        <button
          onClick={exportAsCSV}
          disabled={transactions.length === 0}
          className="flex-1 px-3 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.2)] text-[#00ff88] font-mono text-xs font-semibold hover:bg-[rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          📊 CSV
        </button>
        <button
          onClick={exportAsJSON}
          disabled={transactions.length === 0}
          className="flex-1 px-3 py-2 rounded-lg bg-[rgba(0,215,255,0.1)] border border-[rgba(0,215,255,0.2)] text-[#00d4ff] font-mono text-xs font-semibold hover:bg-[rgba(0,215,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          💾 JSON
        </button>
      </div>

      <div className="text-xs text-white/40 font-mono">
        Format: Date, Type, Recipient, Amount, Status, Hash
      </div>
    </div>
  );
}
