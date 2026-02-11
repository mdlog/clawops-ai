"use client";

import { useState } from "react";
import { useToast } from "@/components/notifications/ToastContainer";

interface BatchItem {
  id: string;
  address: string;
  amount: string;
  status: "pending" | "valid" | "error";
  error?: string;
}

interface BatchOperationsProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: string;
}

export function BatchOperations({ isOpen, onClose, currentBalance }: BatchOperationsProps) {
  const { addToast } = useToast();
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
    addToast(`✓ Imported ${newItems.length} recipients`, "success");
  };

  const calculateTotal = () => {
    return items
      .filter((item) => item.status === "valid")
      .reduce((sum, item) => sum + parseFloat(item.amount), 0)
      .toFixed(6);
  };

  const validItems = items.filter((item) => item.status === "valid");
  const totalCost = parseFloat(calculateTotal());
  const canExecute = validItems.length > 0 && totalCost <= parseFloat(currentBalance);

  const handleExecute = () => {
    if (!canExecute) {
      addToast("❌ Cannot execute: insufficient funds or no valid items", "error");
      return;
    }

    addToast(
      `✓ Ready to execute batch: ${validItems.length} transfers for ${calculateTotal()} BNB`,
      "success"
    );
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-strong rounded-xl border border-[rgba(168,85,247,0.2)] w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gradient font-mono">Batch Operations 📦</h2>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* CSV Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setShowCSVMode(false)}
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
              Import from CSV 📥
            </button>
          </div>
        )}

        {/* Items List */}
        <div className="space-y-3 mb-6 max-h-[35vh] overflow-y-auto">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`glass rounded-lg p-3 border ${
                item.status === "error"
                  ? "border-red-500/30"
                  : item.status === "valid"
                    ? "border-green-500/30"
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
                    className="w-full px-2 py-1.5 rounded text-xs font-mono bg-black/20 border border-[rgba(255,255,255,0.1)] text-white focus:outline-none focus:border-[rgba(0,215,255,0.3)]"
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
                    className="w-full px-2 py-1.5 rounded text-xs font-mono bg-black/20 border border-[rgba(255,255,255,0.1)] text-white focus:outline-none focus:border-[rgba(0,215,255,0.3)]"
                  />
                </div>

                {/* Status Indicator */}
                <div className="w-8 h-8 rounded flex items-center justify-center">
                  {item.status === "valid" && (
                    <span className="text-lg text-green-400">✓</span>
                  )}
                  {item.status === "error" && (
                    <span className="text-lg text-red-400 cursor-help" title={item.error}>
                      ✕
                    </span>
                  )}
                  {item.status === "pending" && <span className="text-lg text-white/30">◯</span>}
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1}
                  className="px-2 py-1.5 rounded text-xs font-mono text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Error Message */}
              {item.error && (
                <div className="text-[10px] text-red-400 font-mono mt-1">⚠️ {item.error}</div>
              )}
            </div>
          ))}
        </div>

        {/* Add Item Button */}
        <button
          onClick={addItem}
          className="w-full px-3 py-2 rounded-lg border border-[rgba(0,255,136,0.2)] text-[#00ff88] font-mono text-xs font-semibold hover:bg-[rgba(0,255,136,0.05)] transition-all mb-6"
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
              <div className={`text-xl font-bold ${canExecute ? "text-green-400" : "text-red-400"}`}>
                {currentBalance} BNB
              </div>
            </div>
          </div>

          {!canExecute && validItems.length > 0 && (
            <div className="text-xs text-red-400 font-mono mt-3">
              ⚠️ Insufficient balance ({calculateTotal()} BNB needed, {currentBalance} BNB available)
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.1)] text-white/70 font-mono font-semibold hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleExecute}
            disabled={!canExecute}
            className="flex-1 px-4 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00ff88] font-mono font-semibold hover:bg-[rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Execute Batch ({validItems.length}) 📦
          </button>
        </div>
      </div>
    </div>
  );
}
