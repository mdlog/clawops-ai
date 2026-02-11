"use client";

import { useState } from "react";

interface FilterState {
  type: "all" | "send" | "approve";
  status: "all" | "pending" | "confirmed" | "failed";
  dateRange: "all" | "24h" | "7d" | "30d";
  amountMin: string;
  amountMax: string;
}

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export function AdvancedFilters({ onFilterChange }: AdvancedFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    type: "all",
    status: "all",
    dateRange: "all",
    amountMin: "",
    amountMax: "",
  });

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  const resetFilters = () => {
    const resetState: FilterState = {
      type: "all",
      status: "all",
      dateRange: "all",
      amountMin: "",
      amountMax: "",
    };
    setFilters(resetState);
    onFilterChange(resetState);
  };

  return (
    <div className="glass rounded-lg p-4 border border-[rgba(168,85,247,0.1)] space-y-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-mono font-semibold text-white/80">Filters</h3>
        <button
          onClick={resetFilters}
          className="text-xs font-mono text-white/40 hover:text-[#a855f7] transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Type Filter */}
      <div>
        <label className="text-xs font-mono text-white/60 mb-2 block">Type</label>
        <div className="flex gap-2">
          {["all", "send", "approve"].map((t) => (
            <button
              key={t}
              onClick={() => handleFilterChange({ type: t as FilterState["type"] })}
              className={`px-3 py-1.5 rounded text-xs font-mono font-semibold transition-all ${
                filters.type === t
                  ? "bg-[rgba(168,85,247,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.4)]"
                  : "bg-transparent text-white/40 border border-[rgba(168,85,247,0.1)] hover:text-white/60"
              }`}
            >
              {t === "all" ? "All" : t === "send" ? "📤 Send" : "✓ Approve"}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filter */}
      <div>
        <label className="text-xs font-mono text-white/60 mb-2 block">Status</label>
        <div className="flex gap-2 flex-wrap">
          {["all", "pending", "confirmed", "failed"].map((s) => (
            <button
              key={s}
              onClick={() => handleFilterChange({ status: s as FilterState["status"] })}
              className={`px-3 py-1.5 rounded text-xs font-mono font-semibold transition-all ${
                filters.status === s
                  ? s === "pending"
                    ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                    : s === "confirmed"
                      ? "bg-green-500/20 text-green-300 border border-green-500/30"
                      : s === "failed"
                        ? "bg-red-500/20 text-red-300 border border-red-500/30"
                        : "bg-[rgba(0,255,136,0.2)] text-[#00ff88] border border-[rgba(0,255,136,0.3)]"
                  : "bg-transparent text-white/40 border border-white/10 hover:text-white/60"
              }`}
            >
              {s === "all" ? "All" : s === "pending" ? "⏳ Pending" : s === "confirmed" ? "✓ OK" : "✕ Failed"}
            </button>
          ))}
        </div>
      </div>

      {/* Date Range Filter */}
      <div>
        <label className="text-xs font-mono text-white/60 mb-2 block">Date Range</label>
        <div className="flex gap-2">
          {["all", "24h", "7d", "30d"].map((d) => (
            <button
              key={d}
              onClick={() => handleFilterChange({ dateRange: d as FilterState["dateRange"] })}
              className={`px-3 py-1.5 rounded text-xs font-mono font-semibold transition-all ${
                filters.dateRange === d
                  ? "bg-[rgba(0,215,255,0.2)] text-[#00d4ff] border border-[rgba(0,215,255,0.3)]"
                  : "bg-transparent text-white/40 border border-[rgba(0,215,255,0.1)] hover:text-white/60"
              }`}
            >
              {d === "all" ? "All" : d}
            </button>
          ))}
        </div>
      </div>

      {/* Amount Range */}
      <div>
        <label className="text-xs font-mono text-white/60 mb-2 block">Amount Range (BNB)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.amountMin}
            onChange={(e) => handleFilterChange({ amountMin: e.target.value })}
            className="flex-1 px-2 py-1.5 rounded text-xs font-mono bg-[rgba(0,255,136,0.05)] border border-[rgba(0,255,136,0.2)] text-white/80 placeholder-white/30 focus:outline-none focus:border-[rgba(0,255,136,0.4)]"
          />
          <span className="text-white/40 text-xs">—</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.amountMax}
            onChange={(e) => handleFilterChange({ amountMax: e.target.value })}
            className="flex-1 px-2 py-1.5 rounded text-xs font-mono bg-[rgba(0,215,255,0.05)] border border-[rgba(0,215,255,0.2)] text-white/80 placeholder-white/30 focus:outline-none focus:border-[rgba(0,215,255,0.4)]"
          />
        </div>
      </div>

      {/* Active Filters Summary */}
      {(filters.type !== "all" ||
        filters.status !== "all" ||
        filters.dateRange !== "all" ||
        filters.amountMin ||
        filters.amountMax) && (
        <div className="text-xs text-white/40 font-mono bg-[rgba(255,255,255,0.02)] p-2 rounded border border-[rgba(255,255,255,0.05)]">
          {[
            filters.type !== "all" && `Type: ${filters.type}`,
            filters.status !== "all" && `Status: ${filters.status}`,
            filters.dateRange !== "all" && `Range: ${filters.dateRange}`,
            (filters.amountMin || filters.amountMax) &&
              `Amount: ${filters.amountMin || "0"}-${filters.amountMax || "∞"} BNB`,
          ]
            .filter(Boolean)
            .join(" • ")}
        </div>
      )}
    </div>
  );
}
