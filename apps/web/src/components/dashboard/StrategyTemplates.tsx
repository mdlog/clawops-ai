"use client";

import { useState } from "react";
import type { StrategyTemplate } from "@clawops/shared";

const STRATEGIES: StrategyTemplate[] = [
  {
    id: "dca-bnb",
    name: "DCA into Token",
    description: "Dollar-cost average BNB into a token over multiple swaps",
    icon: "📊",
    category: "defi",
    steps: [
      "Swap {amount} BNB to {token} (1/{intervals})",
      "Repeat at configured interval",
    ],
    params: [
      { key: "amount", label: "Total BNB", type: "amount", placeholder: "0.5", required: true },
      { key: "token", label: "Target Token", type: "token", placeholder: "USDT", required: true },
      { key: "intervals", label: "# of Splits", type: "amount", placeholder: "5", required: true },
    ],
  },
  {
    id: "auto-compound",
    name: "Auto-Compound",
    description: "Swap rewards back into staking token automatically",
    icon: "🔄",
    category: "defi",
    steps: [
      "Swap {rewardAmount} {rewardToken} to BNB",
      "Swap BNB to {stakeToken}",
      "Approve {stakeToken} for staking",
    ],
    params: [
      { key: "rewardAmount", label: "Reward Amount", type: "amount", placeholder: "100", required: true },
      { key: "rewardToken", label: "Reward Token", type: "token", placeholder: "CAKE", required: true },
      { key: "stakeToken", label: "Stake Token", type: "token", placeholder: "CAKE", required: true },
    ],
  },
  {
    id: "rebalance",
    name: "Portfolio Rebalance",
    description: "Rebalance your portfolio to target allocations",
    icon: "⚖️",
    category: "management",
    steps: [
      "Swap {sellAmount} {sellToken} to BNB",
      "Swap BNB to {buyAmount} {buyToken}",
    ],
    params: [
      { key: "sellAmount", label: "Sell Amount", type: "amount", placeholder: "50", required: true },
      { key: "sellToken", label: "Sell Token", type: "token", placeholder: "BUSD", required: true },
      { key: "buyAmount", label: "Buy Amount (BNB)", type: "amount", placeholder: "0.1", required: true },
      { key: "buyToken", label: "Buy Token", type: "token", placeholder: "CAKE", required: true },
    ],
  },
  {
    id: "multi-send",
    name: "Multi-Send BNB",
    description: "Send BNB to multiple addresses in one workflow",
    icon: "📤",
    category: "transfer",
    steps: [
      "Send {amount1} BNB to {address1}",
      "Send {amount2} BNB to {address2}",
      "Send {amount3} BNB to {address3}",
    ],
    params: [
      { key: "amount1", label: "Amount 1", type: "amount", placeholder: "0.01", required: true },
      { key: "address1", label: "Address 1", type: "address", placeholder: "0x...", required: true },
      { key: "amount2", label: "Amount 2", type: "amount", placeholder: "0.01", required: true },
      { key: "address2", label: "Address 2", type: "address", placeholder: "0x...", required: true },
      { key: "amount3", label: "Amount 3", type: "amount", placeholder: "0.01", required: false },
      { key: "address3", label: "Address 3", type: "address", placeholder: "0x...", required: false },
    ],
  },
  {
    id: "swap-and-send",
    name: "Swap & Send",
    description: "Swap BNB to a token then send it to a recipient",
    icon: "🔀",
    category: "defi",
    steps: [
      "Swap {amount} BNB to {token}",
      "Send {token} to {recipient}",
    ],
    params: [
      { key: "amount", label: "BNB Amount", type: "amount", placeholder: "0.1", required: true },
      { key: "token", label: "Token", type: "token", placeholder: "USDT", required: true },
      { key: "recipient", label: "Recipient", type: "address", placeholder: "0x...", required: true },
    ],
  },
];

interface StrategyTemplatesProps {
  onExecuteStrategy?: (command: string) => void;
}

export function StrategyTemplates({ onExecuteStrategy }: StrategyTemplatesProps) {
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyTemplate | null>(null);
  const [paramValues, setParamValues] = useState<Record<string, string>>({});

  const handleSelectStrategy = (strategy: StrategyTemplate) => {
    setSelectedStrategy(strategy);
    setParamValues({});
  };

  const handleParamChange = (key: string, value: string) => {
    setParamValues((prev) => ({ ...prev, [key]: value }));
  };

  const buildCommand = (strategy: StrategyTemplate): string => {
    switch (strategy.id) {
      case "dca-bnb": {
        const perSwap = (parseFloat(paramValues.amount || "0") / parseInt(paramValues.intervals || "1")).toFixed(4);
        return `Swap ${perSwap} BNB to ${paramValues.token || "USDT"}`;
      }
      case "auto-compound":
        return `Swap ${paramValues.rewardAmount || "0"} ${paramValues.rewardToken || "CAKE"} to ${paramValues.stakeToken || "CAKE"} via BNB`;
      case "rebalance":
        return `Swap ${paramValues.sellAmount || "0"} ${paramValues.sellToken || "BUSD"} to BNB then swap to ${paramValues.buyToken || "CAKE"}`;
      case "multi-send":
        return [
          paramValues.address1 && `Send ${paramValues.amount1 || "0"} BNB to ${paramValues.address1}`,
          paramValues.address2 && `then send ${paramValues.amount2 || "0"} BNB to ${paramValues.address2}`,
          paramValues.address3 && `then send ${paramValues.amount3 || "0"} BNB to ${paramValues.address3}`,
        ].filter(Boolean).join(" ");
      case "swap-and-send":
        return `Swap ${paramValues.amount || "0"} BNB to ${paramValues.token || "USDT"} then send to ${paramValues.recipient || "0x..."}`;
      default:
        return "";
    }
  };

  const allRequiredFilled = selectedStrategy
    ? selectedStrategy.params
        .filter((p) => p.required)
        .every((p) => paramValues[p.key]?.trim())
    : false;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-white/80 font-mono flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-[#a855f7]" />
        Strategy Templates
      </h3>

      {/* Strategy Cards */}
      {!selectedStrategy ? (
        <div className="grid grid-cols-2 gap-3">
          {STRATEGIES.map((strategy) => (
            <button
              key={strategy.id}
              onClick={() => handleSelectStrategy(strategy)}
              className="glass rounded-lg p-4 border border-[rgba(168,85,247,0.1)] hover:border-[rgba(168,85,247,0.3)] transition-all text-left group"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{strategy.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-mono font-bold text-white/80 group-hover:text-[#a855f7] transition-colors">
                    {strategy.name}
                  </div>
                  <div className="text-[10px] font-mono text-white/40 mt-1 leading-relaxed">
                    {strategy.description}
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                      strategy.category === "defi"
                        ? "bg-[rgba(0,255,136,0.1)] text-[#00ff88]"
                        : strategy.category === "transfer"
                          ? "bg-[rgba(0,212,255,0.1)] text-[#00d4ff]"
                          : "bg-[rgba(168,85,247,0.1)] text-[#a855f7]"
                    }`}>
                      {strategy.category}
                    </span>
                    <span className="text-[8px] font-mono text-white/20">
                      {strategy.steps.length} steps
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="glass rounded-xl p-4 border border-[rgba(168,85,247,0.2)] space-y-4">
          {/* Selected Strategy Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{selectedStrategy.icon}</span>
              <div>
                <div className="text-sm font-mono font-bold text-[#a855f7]">
                  {selectedStrategy.name}
                </div>
                <div className="text-[10px] font-mono text-white/40">
                  {selectedStrategy.description}
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedStrategy(null)}
              className="text-xs font-mono text-white/40 hover:text-white/70 transition-colors"
            >
              ← Back
            </button>
          </div>

          {/* Steps Preview */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono text-white/30 uppercase tracking-wider">
              Workflow Steps
            </div>
            {selectedStrategy.steps.map((step, i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-mono">
                <span className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white/40 flex-shrink-0">
                  {i + 1}
                </span>
                <span className="text-white/60">{step}</span>
              </div>
            ))}
          </div>

          {/* Parameter Inputs */}
          <div className="space-y-3">
            <div className="text-[10px] font-mono text-white/30 uppercase tracking-wider">
              Parameters
            </div>
            {selectedStrategy.params.map((param) => (
              <div key={param.key}>
                <label className="text-[10px] font-mono text-white/50 mb-1 block">
                  {param.label} {param.required && <span className="text-red-400">*</span>}
                </label>
                <input
                  type="text"
                  value={paramValues[param.key] || ""}
                  onChange={(e) => handleParamChange(param.key, e.target.value)}
                  placeholder={param.placeholder}
                  className="w-full bg-[rgba(0,0,0,0.3)] border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white/80 placeholder:text-white/20 focus:border-[rgba(168,85,247,0.4)] focus:outline-none transition-colors"
                />
              </div>
            ))}
          </div>

          {/* Execute Button */}
          <button
            onClick={() => {
              if (onExecuteStrategy && allRequiredFilled) {
                onExecuteStrategy(buildCommand(selectedStrategy));
                setSelectedStrategy(null);
                setParamValues({});
              }
            }}
            disabled={!allRequiredFilled}
            className="w-full py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-[rgba(168,85,247,0.15)] border border-[rgba(168,85,247,0.3)] text-[#a855f7] hover:bg-[rgba(168,85,247,0.25)]"
          >
            Generate & Execute Strategy
          </button>
        </div>
      )}
    </div>
  );
}
