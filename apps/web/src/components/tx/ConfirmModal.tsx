"use client";

import type { AgentResponse } from "@clawops/shared";
import { RiskBadge } from "./RiskBadge";

interface ConfirmModalProps {
  response: AgentResponse;
  onConfirm: () => void;
  onCancel: () => void;
  isPending: boolean;
}

export function ConfirmModal({
  response,
  onConfirm,
  onCancel,
  isPending,
}: ConfirmModalProps) {
  const { txPlan, safety, simulation } = response;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#050a0e]/80 backdrop-blur-md" onClick={onCancel} />

      {/* Modal */}
      <div className="relative glass-strong rounded-2xl max-w-md w-full mx-4 overflow-hidden glow-green animate-slide-up">
        {/* Top accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#00ff88] to-transparent" />

        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[rgba(0,255,136,0.1)] flex items-center justify-center">
                <svg className="w-4 h-4 text-[#00ff88]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-bold text-white font-mono">CONFIRM TX</h2>
                <p className="text-[10px] font-mono text-white/30 tracking-wider">AUTHORIZATION REQUIRED</p>
              </div>
            </div>
            {safety && <RiskBadge level={safety.riskLevel} />}
          </div>

          {/* Transaction Details */}
          {txPlan?.humanReadable && (
            <div className="bg-[rgba(0,0,0,0.3)] rounded-xl p-4 font-mono text-xs space-y-2">
              {Object.entries(txPlan.humanReadable).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4">
                  <span className="text-[#00d4ff]/50 uppercase text-[10px] tracking-wider min-w-[60px]">{key}</span>
                  <span className="text-white/80 text-right break-all">{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Simulation Data */}
          {simulation && (
            <div className="bg-[rgba(0,0,0,0.2)] rounded-lg p-3 font-mono text-[10px] text-white/40 space-y-1.5">
              <div className="flex justify-between">
                <span>EST. GAS</span>
                <span className="text-[#00d4ff]">{simulation.estimatedGas}</span>
              </div>
              <div className="flex justify-between">
                <span>GAS PRICE</span>
                <span className="text-[#00d4ff]">{simulation.gasPrice} Gwei</span>
              </div>
              <div className="flex justify-between">
                <span>SIMULATION</span>
                <span className="text-[#00ff88]">{simulation.expectedStateChange}</span>
              </div>
            </div>
          )}

          {/* Warning */}
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-[rgba(255,200,0,0.05)] border border-[rgba(255,200,0,0.1)]">
            <svg className="w-3.5 h-3.5 text-[#ffc800] mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <p className="text-[10px] font-mono text-[#ffc800]/60 leading-relaxed">
              TRANSACTION ROUTED VIA AGENTEXECUTOR CONTRACT ON BSC TESTNET. VERIFY ALL PARAMETERS BEFORE SIGNING.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={isPending}
              className="flex-1 px-4 py-3 rounded-lg glass font-mono text-xs tracking-wider text-white/60 hover:text-white/80 hover:border-white/20 transition-all disabled:opacity-50"
            >
              ABORT
            </button>
            <button
              onClick={onConfirm}
              disabled={isPending}
              className="flex-1 btn-neon-solid py-3 rounded-lg font-mono text-xs tracking-wider uppercase"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border-2 border-[#050a0e]/30 border-t-[#050a0e] rounded-full animate-spin" />
                  SIGNING...
                </span>
              ) : (
                "CONFIRM & SIGN"
              )}
            </button>
          </div>
        </div>

        {/* Bottom accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#00ff88]/30 to-transparent" />
      </div>
    </div>
  );
}
