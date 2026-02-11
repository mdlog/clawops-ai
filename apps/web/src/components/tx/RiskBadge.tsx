"use client";

import type { RiskLevel } from "@clawops/shared";

const riskConfig: Record<RiskLevel, { bg: string; text: string; dot: string; glow: string; label: string }> = {
  low: {
    bg: "bg-[rgba(0,255,136,0.08)]",
    text: "text-[#00ff88]",
    dot: "bg-[#00ff88]",
    glow: "shadow-[0_0_8px_rgba(0,255,136,0.3)]",
    label: "SECURE",
  },
  medium: {
    bg: "bg-[rgba(255,200,0,0.08)]",
    text: "text-[#ffc800]",
    dot: "bg-[#ffc800]",
    glow: "shadow-[0_0_8px_rgba(255,200,0,0.3)]",
    label: "CAUTION",
  },
  high: {
    bg: "bg-[rgba(255,50,50,0.08)]",
    text: "text-[#ff3232]",
    dot: "bg-[#ff3232]",
    glow: "shadow-[0_0_8px_rgba(255,50,50,0.3)]",
    label: "DANGER",
  },
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  const cfg = riskConfig[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md ${cfg.bg} border border-current/10 font-mono text-[10px] tracking-widest uppercase ${cfg.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${cfg.glow}`} />
      {cfg.label}
    </span>
  );
}
