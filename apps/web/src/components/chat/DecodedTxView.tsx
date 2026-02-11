"use client";

import type { DecodedTransaction } from "@clawops/shared";

interface DecodedTxViewProps {
  decoded: DecodedTransaction;
}

export function DecodedTxView({ decoded }: DecodedTxViewProps) {
  const statusColor =
    decoded.status === "success" ? "text-green-300" : "text-red-300";
  const statusBg =
    decoded.status === "success"
      ? "bg-green-500/20 border-green-500/30"
      : "bg-red-500/20 border-red-500/30";

  return (
    <div className="glass rounded-xl p-4 border border-[rgba(168,85,247,0.15)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔍</span>
          <h3 className="text-sm font-mono font-bold text-[#a855f7]">
            Transaction Decoded
          </h3>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${statusBg} ${statusColor}`}
        >
          {decoded.status.toUpperCase()}
        </span>
      </div>

      {/* AI Explanation */}
      <div className="bg-[rgba(168,85,247,0.05)] border border-[rgba(168,85,247,0.1)] rounded-lg p-3">
        <div className="text-xs font-mono text-white/80 leading-relaxed">
          {decoded.explanation}
        </div>
      </div>

      {/* Details Grid */}
      <div className="space-y-2 text-xs font-mono">
        <div className="flex justify-between">
          <span className="text-white/50">Hash:</span>
          <a
            href={`https://testnet.bscscan.com/tx/${decoded.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#00d4ff] hover:underline"
          >
            {decoded.hash.slice(0, 10)}...{decoded.hash.slice(-8)}
          </a>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">From:</span>
          <span className="text-white/80">
            {decoded.from.slice(0, 8)}...{decoded.from.slice(-6)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">To:</span>
          <span className="text-white/80">
            {decoded.to.slice(0, 8)}...{decoded.to.slice(-6)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Value:</span>
          <span className="text-[#00ff88]">{decoded.value} BNB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Method:</span>
          <span className="text-[#a855f7]">{decoded.method}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Gas Used:</span>
          <span className="text-white/60">{decoded.gasUsed}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Gas Price:</span>
          <span className="text-white/60">{decoded.gasPrice} Gwei</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Time:</span>
          <span className="text-white/60">
            {new Date(decoded.timestamp * 1000).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Token Transfers */}
      {decoded.tokenTransfers && decoded.tokenTransfers.length > 0 && (
        <div>
          <div className="text-[10px] font-mono font-bold text-white/50 mb-2 uppercase tracking-wider">
            Token Transfers
          </div>
          <div className="space-y-1.5">
            {decoded.tokenTransfers.map((transfer, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs font-mono bg-white/[0.02] rounded px-2 py-1.5"
              >
                <span className="text-[#00ff88]">
                  {transfer.amount} {transfer.tokenSymbol}
                </span>
                <span className="text-white/40">
                  {transfer.from.slice(0, 6)}... → {transfer.to.slice(0, 6)}...
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
