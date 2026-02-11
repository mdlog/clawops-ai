"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { parseEther } from "viem";
import { useToast } from "@/components/notifications/ToastContainer";

interface SimulationData {
  amount: string;
  recipient: string;
  estimatedGas: string;
  gasPrice: string;
  totalCost: string;
  finalBalance: string;
  riskLevel: "low" | "medium" | "high";
  warnings: string[];
}

interface TransactionSimulationProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: string;
  onConfirm?: (txData: { amount: string; recipient: string }) => void;
}

export function TransactionSimulation({
  isOpen,
  onClose,
  currentBalance,
  onConfirm,
}: TransactionSimulationProps) {
  const { addToast } = useToast();
  const { address } = useAccount();
  const [formData, setFormData] = useState({
    amount: "",
    recipient: "",
  });
  const [simulation, setSimulation] = useState<SimulationData | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulate = async () => {
    if (!formData.amount || !formData.recipient) {
      addToast("Please fill in all fields", "warning");
      return;
    }

    if (!address) {
      addToast("Wallet not connected", "error");
      return;
    }

    const amount = parseFloat(formData.amount);
    const currentBal = parseFloat(currentBalance);

    if (amount <= 0) {
      addToast("Amount must be greater than 0", "error");
      return;
    }

    if (!formData.recipient.match(/^0x[a-fA-F0-9]{40}$/)) {
      addToast("Invalid address format", "error");
      return;
    }

    setIsSimulating(true);

    try {
      const valueWei = parseEther(formData.amount);
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: formData.recipient,
          value: valueWei.toString(),
          data: "0x",
          from: address,
          gasLimit: "150000",
        }),
      });

      const result = await response.json();

      if (!result.success && result.error) {
        addToast(`Simulation failed: ${result.error}`, "error");
        setIsSimulating(false);
        return;
      }

      // Convert gas estimate to BNB cost
      const estimatedGasUnits = BigInt(result.estimatedGas || "21000");
      const gasPriceGwei = parseFloat(result.gasPrice || "5");
      const gasPriceWei = BigInt(Math.floor(gasPriceGwei * 1e9));
      const estimatedCostWei = estimatedGasUnits * gasPriceWei;
      const estimatedCostBnb = Number(estimatedCostWei) / 1e18;

      const totalCost = amount + estimatedCostBnb;
      const finalBalance = currentBal - totalCost;

      // Build risk assessment from simulation result
      let riskLevel: "low" | "medium" | "high" = result.riskFlag || "low";
      const warnings: string[] = [];

      if (!result.success) {
        riskLevel = "high";
        warnings.push("Transaction simulation indicates potential failure");
      }

      if (amount > parseFloat(currentBalance) * 0.5) {
        if (riskLevel === "low") riskLevel = "medium";
        warnings.push("Sending more than 50% of your balance");
      }

      if (finalBalance < 0.01) {
        riskLevel = "high";
        warnings.push("Balance will be very low after transaction");
      }

      if (finalBalance < 0) {
        riskLevel = "high";
        warnings.push("Insufficient balance for this transaction");
      }

      setSimulation({
        amount: formData.amount,
        recipient: formData.recipient,
        estimatedGas: estimatedCostBnb.toFixed(6),
        gasPrice: `${gasPriceGwei.toFixed(1)} Gwei`,
        totalCost: totalCost.toFixed(6),
        finalBalance: finalBalance.toFixed(6),
        riskLevel,
        warnings,
      });

      addToast("Transaction simulated with real gas data", "success");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      addToast(`Simulation error: ${msg}`, "error");
    } finally {
      setIsSimulating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-strong rounded-xl border border-[rgba(0,215,255,0.2)] w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gradient font-mono">Transaction Preview</h2>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {!simulation ? (
          <div className="space-y-6">
            {/* Input Form */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-white/60 mb-2 block">
                  Amount (BNB)
                </label>
                <input
                  type="number"
                  placeholder="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  step="0.001"
                  min="0"
                  className="w-full px-3 py-2 rounded-lg bg-[rgba(0,215,255,0.05)] border border-[rgba(0,215,255,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(0,215,255,0.4)]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-white/60 mb-2 block">
                  Recipient Address
                </label>
                <input
                  type="text"
                  placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18"
                  value={formData.recipient}
                  onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[rgba(0,215,255,0.05)] border border-[rgba(0,215,255,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(0,215,255,0.4)]"
                />
              </div>

              <div className="bg-[rgba(0,255,136,0.05)] border border-[rgba(0,255,136,0.2)] rounded-lg p-3">
                <div className="text-xs font-mono text-white/60">Current Balance</div>
                <div className="text-2xl font-bold text-[#00ff88]">{currentBalance} BNB</div>
              </div>
            </div>

            {/* Simulate Button */}
            <button
              onClick={handleSimulate}
              disabled={isSimulating}
              className="w-full px-4 py-2.5 rounded-lg bg-[rgba(0,215,255,0.1)] border border-[rgba(0,215,255,0.3)] text-[#00d4ff] font-mono font-semibold hover:bg-[rgba(0,215,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isSimulating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </span>
                  Simulating on BSC Testnet...
                </span>
              ) : (
                "Simulate Transaction"
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Simulation Results */}
            <div className="space-y-4">
              {/* Transaction Details */}
              <div className="glass rounded-lg p-4 border border-[rgba(0,215,255,0.1)]">
                <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">
                  Transaction Details
                </h3>
                <div className="space-y-2 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-white/60">Recipient:</span>
                    <span className="text-[#00d4ff] truncate">
                      {simulation.recipient.slice(0, 6)}...{simulation.recipient.slice(-4)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Amount:</span>
                    <span className="text-[#00ff88]">{simulation.amount} BNB</span>
                  </div>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="glass rounded-lg p-4 border border-[rgba(168,85,247,0.1)]">
                <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">
                  Cost Breakdown
                </h3>
                <div className="space-y-2 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-white/60">Transaction Amount:</span>
                    <span className="text-[#00ff88]">{simulation.amount} BNB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Estimated Gas Fee:</span>
                    <span className="text-yellow-400">{simulation.estimatedGas} BNB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Gas Price:</span>
                    <span className="text-white/40">{simulation.gasPrice}</span>
                  </div>
                  <div className="h-px bg-white/10 my-2" />
                  <div className="flex justify-between">
                    <span className="text-white font-semibold">Total Cost:</span>
                    <span className="text-[#a855f7] font-bold">{simulation.totalCost} BNB</span>
                  </div>
                </div>
              </div>

              {/* Balance After */}
              <div
                className={`glass rounded-lg p-4 border ${
                  simulation.riskLevel === "high"
                    ? "border-red-500/30"
                    : simulation.riskLevel === "medium"
                      ? "border-yellow-500/30"
                      : "border-green-500/30"
                }`}
              >
                <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">
                  After Transaction
                </h3>
                <div className="text-2xl font-bold text-gradient">
                  {simulation.finalBalance} BNB
                </div>
                <div className="text-xs text-white/40 font-mono mt-1">
                  {simulation.riskLevel === "high"
                    ? "Low balance warning"
                    : simulation.riskLevel === "medium"
                      ? "Medium risk"
                      : "Safe balance"}
                </div>
              </div>

              {/* Risk Level Badge */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/20">
                <span className="text-xs font-mono text-white/60">Risk Level:</span>
                <span
                  className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                    simulation.riskLevel === "high"
                      ? "bg-red-500/20 text-red-300"
                      : simulation.riskLevel === "medium"
                        ? "bg-yellow-500/20 text-yellow-300"
                        : "bg-green-500/20 text-green-300"
                  }`}
                >
                  {simulation.riskLevel === "high" ? "HIGH" : simulation.riskLevel === "medium" ? "MEDIUM" : "LOW"}
                </span>
              </div>

              {/* Warnings */}
              {simulation.warnings.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <h4 className="text-xs font-mono font-semibold text-red-400 mb-2">Warnings:</h4>
                  <ul className="space-y-1">
                    {simulation.warnings.map((warning, i) => (
                      <li key={i} className="text-xs font-mono text-red-300">
                        - {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-[rgba(255,255,255,0.05)]">
              <button
                onClick={() => {
                  setSimulation(null);
                  setFormData({ amount: "", recipient: "" });
                }}
                className="flex-1 px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.1)] text-white/70 font-mono font-semibold hover:bg-white/5 transition-all"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (simulation && onConfirm) {
                    onConfirm({
                      amount: simulation.amount,
                      recipient: simulation.recipient,
                    });
                  }
                  addToast("Proceeding to execute transaction", "success");
                  onClose();
                }}
                disabled={parseFloat(simulation.finalBalance) < 0}
                className="flex-1 px-4 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00ff88] font-mono font-semibold hover:bg-[rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Proceed to Execute
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
