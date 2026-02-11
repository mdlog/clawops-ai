"use client";

import { useState } from "react";
import { useAccount, useBalance } from "wagmi";
import { useSharedTxHistory } from "@/hooks/TxHistoryProvider";
import { useToast } from "@/components/notifications/ToastContainer";
import { useSettings } from "@/hooks/useSettings";

interface SidebarProps {
  onQuickAction?: (command: string) => void;
}

export function Sidebar({ onQuickAction }: SidebarProps) {
  const { address, isConnected } = useAccount();
  const { data: balanceData } = useBalance({ address, query: { refetchInterval: 5000 } });
  const { getRecent } = useSharedTxHistory();
  const { addToast } = useToast();
  const { settings } = useSettings();
  const [copiedAddress, setCopiedAddress] = useState(false);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopiedAddress(true);
      addToast("✓ Address copied to clipboard", "success", 2000);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const quickActions = [
    { icon: "⚡", label: "Transfer BNB", desc: "Send native tokens", command: "Send 0.01 BNB to 0x" },
    { icon: "🔄", label: "Swap Tokens", desc: "PancakeSwap DEX", command: "Swap 0.01 BNB to USDT" },
    { icon: "💰", label: "BNB Price", desc: "Check current price", command: "What is the BNB price?" },
    { icon: "✓", label: "Approve Token", desc: "Permit spending", command: "Approve USDT for spending" },
    { icon: "❓", label: "Help", desc: "Show all commands", command: "help" },
  ];

  return (
    <aside className="w-64 glass-strong border-r border-[rgba(0,255,136,0.08)] flex flex-col overflow-y-auto">
      {/* Sidebar Content */}
      <div className="flex-1 p-4 space-y-6">
        {/* Quick Actions */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-2">
            <div className="w-1 h-1 rounded-full bg-[#00ff88]" />
            <span className="text-xs font-mono font-bold text-[#00ff88]/80 uppercase tracking-widest">
              QUICK ACTIONS
            </span>
          </div>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => onQuickAction?.(action.command)}
                className="w-full text-left glass rounded-lg px-3 py-2 group hover:border-[rgba(0,255,136,0.2)] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{action.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-mono font-semibold text-white/80 group-hover:text-[#00ff88] transition-colors">
                      {action.label}
                    </div>
                    <div className="text-[10px] text-white/30 truncate">
                      {action.desc}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Wallet Info */}
        {isConnected && address && (
          <div>
            <div className="flex items-center gap-2 mb-3 px-2">
              <div className="w-1 h-1 rounded-full bg-[#00d4ff]" />
              <span className="text-xs font-mono font-bold text-[#00d4ff]/80 uppercase tracking-widest">
                WALLET
              </span>
            </div>
            <div className="glass rounded-lg p-3 space-y-2">
              <div>
                <div className="text-[10px] text-white/40 font-mono uppercase tracking-wide mb-1">
                  Address
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-mono text-white/80 break-all flex-1">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </div>
                  <button
                    onClick={copyAddress}
                    className="text-xs px-2 py-1 rounded glass hover:border-[rgba(0,255,136,0.2)] transition-all"
                    title="Copy address"
                  >
                    {copiedAddress ? "✓" : "📋"}
                  </button>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-white/40 font-mono uppercase tracking-wide mb-1">
                  Balance
                </div>
                <div className="text-sm font-mono text-[#00ff88]">
                  {balanceData ? (Number(balanceData.value) / 1e18).toFixed(4) : "0.0000"} BNB
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-2">
            <div className="w-1 h-1 rounded-full bg-[#a855f7]" />
            <span className="text-xs font-mono font-bold text-[#a855f7]/80 uppercase tracking-widest">
              RECENT TX
            </span>
          </div>
          {(() => {
            const recent = getRecent(5);
            if (recent.length === 0) {
              return (
                <div className="text-center py-4 px-2">
                  <div className="text-xs text-white/30 font-mono">
                    No transactions yet
                  </div>
                </div>
              );
            }
            return (
              <div className="space-y-2">
                {recent.map((tx) => (
                  <a
                    key={tx.hash}
                    href={`https://testnet.bscscan.com/tx/${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block glass rounded-lg p-2 text-xs hover:border-[rgba(0,255,136,0.2)] transition-all group"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[#a855f7] font-semibold">
                        {tx.type === "TRANSFER_NATIVE" ? "⬅️ Send" : tx.type === "TOKEN_TRANSFER" ? "🪙 Token" : tx.type === "SWAP_TOKENS" ? "🔄 Swap" : "✓ Approve"}
                      </span>
                      <span className={tx.status === "pending" ? "text-yellow-400" : tx.status === "confirmed" ? "text-[#00ff88]" : "text-red-400"}>
                        {tx.status === "pending" ? "⏳" : tx.status === "confirmed" ? "✓" : "✕"}
                      </span>
                    </div>
                    <div className="text-[10px] text-white/40 truncate mt-1">
                      {tx.amount} BNB → {tx.recipient.slice(0, 6)}...{tx.recipient.slice(-4)}
                    </div>
                    <div className="text-[9px] text-white/20 truncate mt-0.5 group-hover:text-white/40">
                      {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                    </div>
                  </a>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Safety Info */}
        <div>
          <div className="flex items-center gap-2 mb-3 px-2">
            <div className="w-1 h-1 rounded-full bg-[#ffc800]" />
            <span className="text-xs font-mono font-bold text-[#ffc800]/80 uppercase tracking-widest">
              SAFETY LIMITS
            </span>
          </div>
          <div className="glass rounded-lg p-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-white/50">Per TX:</span>
              <span className="text-[#00ff88]">{settings.perTxLimit} BNB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Daily:</span>
              <span className="text-[#00ff88]">{settings.dailyLimit} BNB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Gas Limit:</span>
              <span className="text-[#00ff88]">{Number(settings.gasLimit) >= 1000 ? `${Math.round(Number(settings.gasLimit) / 1000)}k` : settings.gasLimit}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="border-t border-[rgba(0,255,136,0.06)] p-4 space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00ff88]" />
          <span className="text-[10px] font-mono text-white/40">
            Status: <span className="text-[#00ff88]">ACTIVE</span>
          </span>
        </div>
        <div className="text-[9px] font-mono text-white/20 leading-relaxed">
          All operations secured by smart contract. Transactions simulated before execution.
        </div>
      </div>
    </aside>
  );
}
