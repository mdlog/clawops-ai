"use client";

import { useSharedTxHistory } from "@/hooks/TxHistoryProvider";
import type { TransactionRecord } from "@/hooks/useTxHistory";
import { useAccount, useBalance } from "wagmi";
import { useEffect, useState, useCallback } from "react";
import { parseEther } from "viem";
import Link from "next/link";
import { useExecute } from "@/hooks/useExecute";
import { useToast } from "@/components/notifications/ToastContainer";
import { TransactionChart } from "./TransactionChart";
import { AdvancedFilters } from "./AdvancedFilters";
import { SettingsPanel } from "./SettingsPanel";
import { TransactionSearch } from "./TransactionSearch";
import { TransactionExport } from "./TransactionExport";
import { TransactionSimulation } from "./TransactionSimulation";
import { BatchOperations } from "./BatchOperations";
import { StrategyTemplates } from "./StrategyTemplates";

interface DashboardProps {
  onExecuteStrategy?: (command: string) => void;
}

export function Dashboard({ onExecuteStrategy }: DashboardProps) {
  const { address } = useAccount();
  const { data: balance, refetch: refetchBalance } = useBalance({ address, query: { refetchInterval: 5000 } });
  const { getRecent, history, addTransaction } = useSharedTxHistory();
  const { sendNative } = useExecute();
  const { addToast } = useToast();

  const [balanceDisplay, setBalanceDisplay] = useState("0.00");
  const [showSettings, setShowSettings] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [filteredTxs, setFilteredTxs] = useState<TransactionRecord[]>([]);
  const [activeFilters, setActiveFilters] = useState<{
    type: "all" | "send" | "approve";
    status: "all" | "pending" | "confirmed" | "failed";
    dateRange: "all" | "24h" | "7d" | "30d";
    amountMin: string;
    amountMax: string;
  }>({
    type: "all",
    status: "all",
    dateRange: "all",
    amountMin: "",
    amountMax: "",
  });

  // Update balance display when balance changes
  useEffect(() => {
    if (balance?.value) {
      const balanceBN = balance.value;
      const balanceNum = Number(balanceBN) / 1e18; // Convert from Wei to BNB
      setBalanceDisplay(balanceNum.toFixed(4));
    }
  }, [balance]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetchBalance();
    }, 5000);
    return () => clearInterval(interval);
  }, [refetchBalance]);

  // Apply filters to transactions
  useEffect(() => {
    let filtered = history;

    if (activeFilters.type !== "all") {
      const filterType = activeFilters.type;
      filtered = filtered.filter((tx) =>
        filterType === "send"
          ? tx.type === "TRANSFER_NATIVE"
          : tx.type === "TOKEN_APPROVE"
      );
    }

    if (activeFilters.status !== "all") {
      const filterStatus = activeFilters.status as "pending" | "confirmed" | "failed";
      filtered = filtered.filter((tx) => tx.status === filterStatus);
    }

    if (activeFilters.amountMin) {
      filtered = filtered.filter((tx) => Number(tx.amount) >= Number(activeFilters.amountMin));
    }

    if (activeFilters.amountMax) {
      filtered = filtered.filter((tx) => Number(tx.amount) <= Number(activeFilters.amountMax));
    }

    setFilteredTxs(filtered);
  }, [history, activeFilters]);

  // Handle simulation confirm -> execute transaction
  const handleSimulationConfirm = useCallback(
    (txData: { amount: string; recipient: string }) => {
      const valueWei = parseEther(txData.amount);
      addTransaction({
        hash: "",
        type: "TRANSFER_NATIVE",
        amount: txData.amount,
        recipient: txData.recipient,
      });
      sendNative(txData.recipient, valueWei);
      addToast("Transaction submitted to wallet", "info");
    },
    [sendNative, addTransaction, addToast]
  );

  const recent = getRecent(5);
  const pending = recent.filter((tx) => tx.status === "pending");
  const confirmed = recent.filter((tx) => tx.status === "confirmed");
  const failed = recent.filter((tx) => tx.status === "failed");

  // Calculate success rate
  const totalCompleted = confirmed.length + failed.length;
  const successRate = totalCompleted > 0
    ? Math.round((confirmed.length / totalCompleted) * 100)
    : 0;

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Asset Card - Balance Display */}
      <div className="glass-strong rounded-xl p-6 border border-[rgba(0,255,136,0.15)]">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm font-mono text-white/60 mb-2">Your Balance</div>
            <div className="text-4xl font-bold text-[#00ff88] font-mono">
              {address ? `${balanceDisplay}` : "—"} BNB
            </div>
            <div className="text-xs text-white/40 font-mono mt-2">
              {address ? "Connected" : "Connect wallet to see balance"}
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.2)]">
            <svg
              className="w-4 h-4 text-[#00ff88]"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
            </svg>
          </div>
        </div>

        {/* Visual Balance Bar */}
        <div className="mt-4 h-1 bg-[rgba(0,255,136,0.1)] rounded-full overflow-hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-[#00ff88] to-[#00d4ff]" />
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-lg p-4 border border-[rgba(0,215,255,0.1)] hover:border-[rgba(0,215,255,0.2)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/60 font-mono mb-1">Total Transfers</div>
              <div className="text-2xl font-bold text-[#00d4ff]">{history.length}</div>
            </div>
            <div className="text-3xl opacity-30">📤</div>
          </div>
        </div>

        <div className="glass rounded-lg p-4 border border-[rgba(255,193,7,0.1)] hover:border-[rgba(255,193,7,0.2)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/60 font-mono mb-1">Pending</div>
              <div className="text-2xl font-bold text-yellow-400">{pending.length}</div>
            </div>
            <div className="text-3xl opacity-30">⏳</div>
          </div>
        </div>

        <div className="glass rounded-lg p-4 border border-[rgba(76,175,80,0.1)] hover:border-[rgba(76,175,80,0.2)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/60 font-mono mb-1">Confirmed</div>
              <div className="text-2xl font-bold text-green-400">{confirmed.length}</div>
            </div>
            <div className="text-3xl opacity-30">✓</div>
          </div>
        </div>
      </div>

      {/* Activity Section */}
      <div>
        <h3 className="text-sm font-semibold text-white/80 font-mono mb-3 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#00ff88]" />
          Recent Activity
        </h3>

        <div className="space-y-2">
          {recent.length === 0 ? (
            <div className="glass rounded-lg p-6 border border-[rgba(255,255,255,0.05)] text-center">
              <div className="text-white/40 text-sm font-mono">
                No transactions yet. Try sending BNB!
              </div>
            </div>
          ) : (
            recent.map((tx) => (
              <Link
                key={tx.hash}
                href={`https://testnet.bscscan.com/tx/${tx.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group glass rounded-lg p-3.5 border border-[rgba(255,255,255,0.05)] hover:border-[rgba(0,255,136,0.15)] transition-all hover:shadow-lg hover:shadow-[rgba(0,255,136,0.1)]"
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left: Icon + Type */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="text-xl">
                      {tx.type === "TRANSFER_NATIVE" ? "📤" : "✓"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white/90 font-mono">
                        {tx.type === "TRANSFER_NATIVE" ? "Send" : "Approve"}
                      </div>
                      <div className="text-xs text-white/40 truncate font-mono">
                        {tx.recipient.slice(0, 6)}...{tx.recipient.slice(-4)}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Amount */}
                  <div className="text-right min-w-max">
                    <div className="text-sm font-bold text-[#00ff88] font-mono">
                      {tx.amount} BNB
                    </div>
                  </div>

                  {/* Right: Status */}
                  <div className="flex items-center gap-2 min-w-max">
                    <span
                      className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                        tx.status === "pending"
                          ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                          : tx.status === "confirmed"
                            ? "bg-green-500/20 text-green-300 border border-green-500/30"
                            : "bg-red-500/20 text-red-300 border border-red-500/30"
                      }`}
                    >
                      {tx.status === "pending"
                        ? "⏳ PENDING"
                        : tx.status === "confirmed"
                          ? "✓ OK"
                          : "✕ FAIL"}
                    </span>
                    <svg className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Summary Stats */}
      {history.length > 0 && (
        <div className="glass rounded-lg p-4 border border-[rgba(168,85,247,0.1)]">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-white/60 font-mono text-xs mb-1">Success Rate</div>
              <div className="text-xl font-bold text-[#a855f7]">
                {totalCompleted > 0 ? `${successRate}%` : "—"}
              </div>
            </div>
            <div>
              <div className="text-white/60 font-mono text-xs mb-1">Gas Spent (est.)</div>
              <div className="text-xl font-bold text-[#a855f7]">0.003 BNB</div>
            </div>
          </div>
        </div>
      )}

      {/* TIER 3: Transaction Charts */}
      {history.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-white/80 font-mono mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-[#00d4ff]" />
            Analytics
          </h3>
          <TransactionChart transactions={history} />
        </div>
      )}

      {/* TIER 3: Search & Filters */}
      {history.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white/80 font-mono mb-3 flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#ffc800]" />
              Search & Filter
            </h3>
            <TransactionSearch transactions={history} onResults={setFilteredTxs} />
          </div>

          <AdvancedFilters onFilterChange={setActiveFilters} />

          {/* Filtered Results */}
          {filteredTxs.length !== history.length && (
            <div className="text-xs text-white/40 font-mono">
              Showing {filteredTxs.length} of {history.length} transactions
            </div>
          )}
        </div>
      )}

      {/* Strategy Templates */}
      <StrategyTemplates onExecuteStrategy={onExecuteStrategy} />

      {/* TIER 3: Export & Tools */}
      <div className="space-y-4">
        <TransactionExport transactions={filteredTxs.length > 0 ? filteredTxs : history} />

        {/* TIER 3+2: Quick Action Buttons */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setShowSimulation(true)}
            className="px-3 py-2.5 rounded-lg bg-[rgba(0,215,255,0.1)] border border-[rgba(0,215,255,0.2)] text-[#00d4ff] font-mono font-semibold hover:bg-[rgba(0,215,255,0.2)] transition-all text-xs"
          >
            👁️ Preview Tx
          </button>
          <button
            onClick={() => setShowBatch(true)}
            className="px-3 py-2.5 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.2)] text-[#00ff88] font-mono font-semibold hover:bg-[rgba(0,255,136,0.2)] transition-all text-xs"
          >
            📦 Batch Send
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="px-3 py-2.5 rounded-lg bg-[rgba(168,85,247,0.1)] border border-[rgba(168,85,247,0.2)] text-[#a855f7] font-mono font-semibold hover:bg-[rgba(168,85,247,0.2)] transition-all text-xs"
          >
            ⚙️ Settings
          </button>
        </div>
      </div>

      {/* Modal Components */}
      <TransactionSimulation isOpen={showSimulation} onClose={() => setShowSimulation(false)} currentBalance={balanceDisplay} onConfirm={handleSimulationConfirm} />
      <BatchOperations isOpen={showBatch} onClose={() => setShowBatch(false)} currentBalance={balanceDisplay} />
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
