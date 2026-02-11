"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { parseEther } from "viem";
import { useToast } from "@/components/notifications/ToastContainer";
import { useBatchExecute } from "@/hooks/useBatchExecute";
import { useSharedTxHistory } from "@/hooks/TxHistoryProvider";

interface BatchItem {
  id: string;
  address: string;
  amount: string;
  status: "pending" | "valid" | "error" | "executing" | "confirmed" | "failed";
  error?: string;
  txHash?: string;
}

interface BatchOperationsProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: string;
}

export function BatchOperations({ isOpen, onClose, currentBalance }: BatchOperationsProps) {
  const { addToast } = useToast();
  const { address } = useAccount();
  const { executeBatch, progress, isExecuting } = useBatchExecute();
  const { addTransaction } = useSharedTxHistory();
  const [items, setItems] = useState<BatchItem[]>([
    { id: "1", address: "", amount: "", status: "pending" },
  ]);
  const [csvInput, setCSVInput] = useState("");
  const [showCSVMode, setShowCSVMode] = useState(false);

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        address: "",
        amount: "",
        status: "pending",
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: "address" | "amount", value: string) => {
    setItems(
      items.map((item) => {
        if (item.id !== id) return item;

        const updated = { ...item, [field]: value };

        // Validate
        if (updated.address && updated.amount) {
          const isValidAddress = updated.address.match(/^0x[a-fA-F0-9]{40}$/);
          const isValidAmount = !isNaN(parseFloat(updated.amount)) && parseFloat(updated.amount) > 0;

          if (!isValidAddress) {
            updated.status = "error";
            updated.error = "Invalid address";
          } else if (!isValidAmount) {
            updated.status = "error";
            updated.error = "Invalid amount";
          } else {
            updated.status = "valid";
            updated.error = undefined;
          }
        } else {
          updated.status = "pending";
          updated.error = undefined;
        }

        return updated;
      })
    );
  };

  const parseCSV = (text: string) => {
    const lines = text.split("\n").filter((line) => line.trim());
    const newItems: BatchItem[] = lines.map((line, idx) => {
      const [address, amount] = line.split(",").map((s) => s.trim());
      const item: BatchItem = {
        id: Date.now().toString() + idx,
        address: address || "",
        amount: amount || "",
        status: "pending",
      };

      if (address && amount) {
        const isValidAddress = address.match(/^0x[a-fA-F0-9]{40}$/);
        const isValidAmount = !isNaN(parseFloat(amount)) && parseFloat(amount) > 0;

        if (!isValidAddress) {
          item.status = "error";
          item.error = "Invalid address";
        } else if (!isValidAmount) {
          item.status = "error";
          item.error = "Invalid amount";
        } else {
          item.status = "valid";
        }
      }

      return item;
    });

    setItems(newItems);
    setCSVInput("");
    setShowCSVMode(false);
    addToast(`Imported ${newItems.length} recipients`, "success");
  };

  const calculateTotal = () => {
    return items
      .filter((item) => item.status === "valid" || item.status === "confirmed" || item.status === "executing")
      .reduce((sum, item) => sum + parseFloat(item.amount), 0)
      .toFixed(6);
  };

  const validItems = items.filter((item) => item.status === "valid");
  const totalCost = parseFloat(calculateTotal());
  const canExecute = validItems.length > 0 && totalCost <= parseFloat(currentBalance) && !isExecuting;

  const handleExecute = async () => {
    if (!canExecute || !address) {
      addToast("Cannot execute batch", "error");
      return;
    }

    const validItemsToExecute = items.filter((item) => item.status === "valid");

    // Build transfers array
    const transfers = validItemsToExecute.map((item) => ({
      to: item.address,
      value: parseEther(item.amount),
    }));

    addToast(`Starting batch: ${transfers.length} transfers`, "info");

    await executeBatch(transfers, (index, hash, success, error) => {
      const item = validItemsToExecute[index];

      if (success) {
        // Add to transaction history
        addTransaction({
          hash,
          type: "TRANSFER_NATIVE",
          amount: item.amount,
          recipient: item.address,
        });

        // Update item status
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, status: "confirmed" as const, txHash: hash }
              : it
          )
        );

        addToast(
          `[${index + 1}/${transfers.length}] Sent ${item.amount} BNB to ${item.address.slice(0, 6)}...`,
          "success"
        );
      } else {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, status: "failed" as const, error: error || "Failed" }
              : it
          )
        );

        addToast(
          `[${index + 1}/${transfers.length}] Failed: ${error || "Unknown error"}`,
          "error"
        );
      }
    });

    const confirmedCount = items.filter((it) => it.status === "confirmed").length;
    addToast(`Batch complete! ${confirmedCount}/${transfers.length} succeeded`, "success");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-strong rounded-xl border border-[rgba(168,85,247,0.2)] w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gradient font-mono">Batch Operations</h2>
          <button
            onClick={onClose}
            disabled={isExecuting}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-30"
          >
            ✕
          </button>
        </div>

        {/* CSV Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setShowCSVMode(false)}
            disabled={isExecuting}
            className={`flex-1 px-3 py-2 rounded-lg font-mono text-sm font-semibold transition-all ${
              !showCSVMode
                ? "bg-[rgba(0,255,136,0.1)] text-[#00ff88] border border-[rgba(0,255,136,0.3)]"
                : "bg-transparent text-white/40 border border-[rgba(255,255,255,0.1)]"
            }`}
          >
            Manual Entry
          </button>
          <button
            onClick={() => setShowCSVMode(true)}
            disabled={isExecuting}
            className={`flex-1 px-3 py-2 rounded-lg font-mono text-sm font-semibold transition-all ${
              showCSVMode
                ? "bg-[rgba(0,215,255,0.1)] text-[#00d4ff] border border-[rgba(0,215,255,0.3)]"
                : "bg-transparent text-white/40 border border-[rgba(255,255,255,0.1)]"
            }`}
          >
            CSV Import
          </button>
        </div>

        {/* CSV Import Mode */}
        {showCSVMode && (
          <div className="mb-6 space-y-3">
            <div>
              <label className="text-xs font-mono text-white/60 mb-2 block">
                Paste CSV (address,amount per line)
              </label>
              <textarea
                placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18,0.01&#10;0x1234567890123456789012345678901234567890,0.02"
                value={csvInput}
                onChange={(e) => setCSVInput(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 rounded-lg bg-[rgba(168,85,247,0.05)] border border-[rgba(168,85,247,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(168,85,247,0.4)]"
              />
              <div className="text-xs text-white/40 font-mono mt-2">
                Format: One line per transfer. Example: address,amount
              </div>
            </div>
            <button
              onClick={() => parseCSV(csvInput)}
              disabled={!csvInput.trim()}
              className="w-full px-3 py-2 rounded-lg bg-[rgba(0,215,255,0.1)] border border-[rgba(0,215,255,0.3)] text-[#00d4ff] font-mono font-semibold hover:bg-[rgba(0,215,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Import from CSV
            </button>
          </div>
        )}

        {/* Items List */}
        <div className="space-y-3 mb-6 max-h-[35vh] overflow-y-auto">
          {items.map((item) => (
            <div
              key={item.id}
              className={`glass rounded-lg p-3 border ${
                item.status === "error" || item.status === "failed"
                  ? "border-red-500/30"
                  : item.status === "valid"
                    ? "border-green-500/30"
                    : item.status === "confirmed"
                      ? "border-[#00ff88]/50"
                      : item.status === "executing"
                        ? "border-yellow-500/50"
                        : "border-[rgba(255,255,255,0.1)]"
              }`}
            >
              <div className="flex gap-2 items-end">
                <div className="flex-1 min-w-0">
                  <label className="text-[10px] font-mono text-white/50 mb-1 block">Address</label>
                  <input
                    type="text"
                    placeholder="0x..."
                    value={item.address}
                    onChange={(e) => updateItem(item.id, "address", e.target.value)}
                    disabled={isExecuting || item.status === "confirmed"}
                    className="w-full px-2 py-1.5 rounded text-xs font-mono bg-black/20 border border-[rgba(255,255,255,0.1)] text-white focus:outline-none focus:border-[rgba(0,215,255,0.3)] disabled:opacity-50"
                  />
                </div>

                <div className="w-24">
                  <label className="text-[10px] font-mono text-white/50 mb-1 block">Amount</label>
                  <input
                    type="number"
                    placeholder="0.01"
                    value={item.amount}
                    onChange={(e) => updateItem(item.id, "amount", e.target.value)}
                    step="0.001"
                    min="0"
                    disabled={isExecuting || item.status === "confirmed"}
                    className="w-full px-2 py-1.5 rounded text-xs font-mono bg-black/20 border border-[rgba(255,255,255,0.1)] text-white focus:outline-none focus:border-[rgba(0,215,255,0.3)] disabled:opacity-50"
                  />
                </div>

                {/* Status Indicator */}
                <div className="w-8 h-8 rounded flex items-center justify-center">
                  {item.status === "valid" && (
                    <span className="text-lg text-green-400">✓</span>
                  )}
                  {item.status === "confirmed" && (
                    <span className="text-lg text-[#00ff88]">✓</span>
                  )}
                  {item.status === "executing" && (
                    <span className="w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                  )}
                  {(item.status === "error" || item.status === "failed") && (
                    <span className="text-lg text-red-400 cursor-help" title={item.error}>
                      ✕
                    </span>
                  )}
                  {item.status === "pending" && <span className="text-lg text-white/30">-</span>}
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1 || isExecuting}
                  className="px-2 py-1.5 rounded text-xs font-mono text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Error Message */}
              {item.error && (
                <div className="text-[10px] text-red-400 font-mono mt-1">{item.error}</div>
              )}

              {/* TX Hash for confirmed */}
              {item.txHash && (
                <a
                  href={`https://testnet.bscscan.com/tx/${item.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-[#00d4ff]/60 font-mono mt-1 block hover:text-[#00d4ff] transition-colors"
                >
                  TX: {item.txHash.slice(0, 10)}...{item.txHash.slice(-8)}
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Add Item Button */}
        <button
          onClick={addItem}
          disabled={isExecuting}
          className="w-full px-3 py-2 rounded-lg border border-[rgba(0,255,136,0.2)] text-[#00ff88] font-mono text-xs font-semibold hover:bg-[rgba(0,255,136,0.05)] disabled:opacity-30 transition-all mb-6"
        >
          + Add Recipient
        </button>

        {/* Summary */}
        <div className="glass rounded-lg p-4 border border-[rgba(168,85,247,0.1)] mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-xs font-mono text-white/60 mb-1">Total Recipients</div>
              <div className="text-xl font-bold text-[#00d4ff]">{validItems.length}</div>
            </div>
            <div>
              <div className="text-xs font-mono text-white/60 mb-1">Total Amount</div>
              <div className="text-xl font-bold text-[#00ff88]">{calculateTotal()} BNB</div>
            </div>
            <div>
              <div className="text-xs font-mono text-white/60 mb-1">Your Balance</div>
              <div className={`text-xl font-bold ${canExecute || isExecuting ? "text-green-400" : "text-red-400"}`}>
                {currentBalance} BNB
              </div>
            </div>
          </div>

          {!canExecute && validItems.length > 0 && !isExecuting && (
            <div className="text-xs text-red-400 font-mono mt-3">
              Insufficient balance ({calculateTotal()} BNB needed, {currentBalance} BNB available)
            </div>
          )}

          {/* Progress bar during execution */}
          {isExecuting && (
            <div className="mt-3">
              <div className="flex justify-between text-xs font-mono text-white/60 mb-1">
                <span>Progress</span>
                <span>{progress.current}/{progress.total}</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] transition-all duration-300"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              <div className="flex gap-3 mt-1 text-[10px] font-mono">
                <span className="text-green-400">{progress.completed} confirmed</span>
                <span className="text-red-400">{progress.failed} failed</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isExecuting}
            className="flex-1 px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.1)] text-white/70 font-mono font-semibold hover:bg-white/5 disabled:opacity-30 transition-all"
          >
            {isExecuting ? "Executing..." : "Cancel"}
          </button>
          <button
            onClick={handleExecute}
            disabled={!canExecute}
            className="flex-1 px-4 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00ff88] font-mono font-semibold hover:bg-[rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isExecuting
              ? `Executing (${progress.current}/${progress.total})...`
              : `Execute Batch (${validItems.length})`
            }
          </button>
        </div>
      </div>
    </div>
  );
}
