"use client";

import type { AgentResponse } from "@clawops/shared";
import { RiskBadge } from "./RiskBadge";

interface ActionSummaryProps {
  response: AgentResponse;
  onExecute: () => void;
  disabled?: boolean;
}

export function ActionSummary({
  response,
  onExecute,
  disabled,
}: ActionSummaryProps) {
  const { action, safety, simulation, txPlan } = response;

  return (
    <div className="glass rounded-xl overflow-hidden animate-slide-up">
      {/* Header with scan line effect */}
      <div className="relative px-4 py-3 border-b border-[rgba(0,255,136,0.08)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[rgba(0,255,136,0.15)] flex items-center justify-center">
              <svg className="w-3 h-3 text-[#00ff88]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <h3 className="text-[11px] font-mono font-bold text-[#00ff88]/80 uppercase tracking-widest">
              Execution Plan
            </h3>
          </div>
          {safety && <RiskBadge level={safety.riskLevel} />}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Action Details - Terminal Style */}
        {action && txPlan?.humanReadable && (
          <div className="bg-[rgba(0,0,0,0.3)] rounded-lg p-3 font-mono text-xs space-y-1.5">
            {Object.entries(txPlan.humanReadable).map(([key, value]) => (
              <div key={key} className="flex gap-2">
                <span className="text-[#00d4ff]/60 min-w-[60px]">{key}:</span>
                <span className="text-[#00ff88] break-all">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Safety Checks */}
        {safety && (
          <div className="space-y-2">
            <p className="text-[10px] font-mono font-bold text-white/30 uppercase tracking-widest">
              Safety Verification
            </p>
            <div className="grid gap-1">
              {safety.checks.map((check, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono">
                  <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                    check.passed
                      ? "bg-[rgba(0,255,136,0.1)] text-[#00ff88]"
                      : "bg-[rgba(255,50,50,0.1)] text-[#ff3232]"
                  }`}>
                    {check.passed ? "\u2713" : "\u2717"}
                  </span>
                  <span className="text-white/50">{check.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Simulation Data */}
        {simulation && (
          <div className="flex items-center gap-3 text-[10px] font-mono text-white/30">
            <span>GAS: <span className="text-[#00d4ff]">{simulation.estimatedGas}</span></span>
            <span className="text-white/10">|</span>
            <span>PRICE: <span className="text-[#00d4ff]">{simulation.gasPrice} Gwei</span></span>
            <span className="text-white/10">|</span>
            <RiskBadge level={simulation.riskFlag} />
          </div>
        )}

        {/* Execute Button */}
        <button
          onClick={onExecute}
          disabled={disabled || !response.success}
          className="w-full btn-neon-solid py-3 px-4 rounded-lg text-sm font-mono tracking-wider uppercase"
        >
          {!response.success
            ? "BLOCKED"
            : disabled
            ? "PROCESSING..."
            : "EXECUTE TRANSACTION"}
        </button>
      </div>
    </div>
  );
}
