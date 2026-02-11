"use client";

import { useState, useCallback } from "react";
import { ConnectButton } from "@/components/wallet/ConnectButton";
import { Sidebar } from "@/components/layout/Sidebar";
import { ViewContainer } from "@/components/layout/ViewContainer";
import { TxHistoryProvider } from "@/hooks/TxHistoryProvider";

export default function Home() {
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);

  const handleQuickAction = useCallback((command: string) => {
    setPendingCommand(command);
  }, []);

  const consumePendingCommand = useCallback(() => {
    const cmd = pendingCommand;
    setPendingCommand(null);
    return cmd;
  }, [pendingCommand]);

  return (
    <div className="relative flex flex-col h-screen overflow-hidden bg-grid">
      {/* Background Orbs */}
      <div className="orb-green" style={{ top: "-200px", left: "-200px" }} />
      <div className="orb-blue" style={{ bottom: "-200px", right: "-100px" }} />
      <div className="orb-green" style={{ top: "50%", right: "-300px", opacity: 0.5 }} />

      {/* Header */}
      <header className="relative z-10 glass-strong border-b border-[rgba(0,255,136,0.08)]">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00ff88] to-[#00cc6a] flex items-center justify-center glow-green">
                <svg className="w-5 h-5 text-[#050a0e]" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#00ff88] status-dot" />
            </div>

            {/* Title */}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gradient">ClawOps AI</h1>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase rounded-full bg-[rgba(0,255,136,0.1)] text-[#00ff88] border border-[rgba(0,255,136,0.2)]">
                  v2.0
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                <p className="text-[11px] font-mono text-[#00ff88]/60 tracking-wide">
                  AUTONOMOUS ON-CHAIN AGENT // BSC TESTNET
                </p>
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Network indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-xs font-mono text-[#00d4ff]/70">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff]" />
              BNB Testnet
            </div>
            <ConnectButton />
          </div>
        </div>

        {/* Animated scan line on header */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(0,255,136,0.3)] to-transparent" />
      </header>

      {/* Main Layout with Sidebar */}
      <TxHistoryProvider>
        <div className="relative z-10 flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar onQuickAction={handleQuickAction} />

          {/* Main Content Area */}
          <main className="flex-1 overflow-hidden flex flex-col">
            <ViewContainer externalCommand={consumePendingCommand} />
          </main>
        </div>
      </TxHistoryProvider>

      {/* Footer */}
      <footer className="relative z-10 glass-strong border-t border-[rgba(0,255,136,0.06)]">
        <div className="flex items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-[#00ff88]/40" />
              <span className="w-1 h-1 rounded-full bg-[#00d4ff]/40" />
              <span className="w-1 h-1 rounded-full bg-[#a855f7]/40" />
            </div>
            <span className="text-[10px] font-mono text-white/20 tracking-wider uppercase">
              ClawOps AI // DoraHacks BNB Chain Hackathon
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-white/20 tracking-wider">
              Powered by AI + Smart Contract
            </span>
            <div className="w-4 h-4 rounded bg-[rgba(0,255,136,0.08)] flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-[#00ff88]/40" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
