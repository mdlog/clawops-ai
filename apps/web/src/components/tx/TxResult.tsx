"use client";

import { BSC_TESTNET_CONFIG } from "@clawops/shared";

interface TxResultProps {
  txHash: string;
}

export function TxResult({ txHash }: TxResultProps) {
  const explorerUrl = `${BSC_TESTNET_CONFIG.explorer}/tx/${txHash}`;

  return (
    <div className="glass rounded-xl overflow-hidden glow-green-strong animate-slide-up">
      {/* Success accent */}
      <div className="h-px bg-gradient-to-r from-transparent via-[#00ff88] to-transparent" />

      <div className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[rgba(0,255,136,0.15)] flex items-center justify-center">
            <svg className="w-4 h-4 text-[#00ff88]" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#00ff88] font-mono tracking-wide text-glow-green">
              TX CONFIRMED
            </h3>
            <p className="text-[10px] font-mono text-[#00ff88]/40 tracking-wider">ON-CHAIN EXECUTION SUCCESSFUL</p>
          </div>
        </div>

        {/* Hash */}
        <div className="bg-[rgba(0,0,0,0.3)] rounded-lg p-3">
          <p className="text-[10px] font-mono text-white/30 uppercase tracking-wider mb-1">Transaction Hash</p>
          <p className="text-xs font-mono text-[#00d4ff] break-all leading-relaxed">{txHash}</p>
        </div>

        {/* Explorer Link */}
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 btn-neon w-full py-2.5 rounded-lg font-mono text-xs tracking-wider"
        >
          VIEW ON BSCSCAN
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  );
}
