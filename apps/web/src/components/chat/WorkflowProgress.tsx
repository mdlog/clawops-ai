"use client";

import type { Workflow } from "@clawops/shared";

interface WorkflowProgressProps {
  workflow: Workflow;
  onExecuteStep?: (stepIndex: number) => void;
  isProcessing?: boolean;
}

export function WorkflowProgress({ workflow, onExecuteStep, isProcessing }: WorkflowProgressProps) {
  return (
    <div className="glass rounded-xl p-4 border border-[rgba(0,215,255,0.15)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔗</span>
          <h3 className="text-sm font-mono font-bold text-[#00d4ff]">
            {workflow.name}
          </h3>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
            workflow.status === "completed"
              ? "bg-green-500/20 text-green-300"
              : workflow.status === "failed"
                ? "bg-red-500/20 text-red-300"
                : workflow.status === "executing"
                  ? "bg-yellow-500/20 text-yellow-300"
                  : "bg-[rgba(0,215,255,0.15)] text-[#00d4ff]"
          }`}
        >
          {workflow.status.toUpperCase()}
        </span>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {workflow.steps.map((step, i) => (
          <div
            key={step.id}
            className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
              step.status === "completed"
                ? "border-green-500/20 bg-green-500/5"
                : step.status === "executing"
                  ? "border-yellow-500/30 bg-yellow-500/5 animate-pulse"
                  : step.status === "failed"
                    ? "border-red-500/20 bg-red-500/5"
                    : i === workflow.currentStepIndex
                      ? "border-[rgba(0,215,255,0.2)] bg-[rgba(0,215,255,0.05)]"
                      : "border-white/5 bg-white/[0.02]"
            }`}
          >
            {/* Step Number / Status Icon */}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-mono font-bold ${
                step.status === "completed"
                  ? "bg-green-500/20 text-green-300"
                  : step.status === "executing"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : step.status === "failed"
                      ? "bg-red-500/20 text-red-300"
                      : "bg-white/10 text-white/50"
              }`}
            >
              {step.status === "completed"
                ? "✓"
                : step.status === "failed"
                  ? "✕"
                  : step.status === "executing"
                    ? "..."
                    : i + 1}
            </div>

            {/* Step Details */}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-mono font-semibold text-white/80">
                {step.description}
              </div>
              <div className="text-[10px] font-mono text-white/40 mt-0.5">
                {step.action.type.replace("_", " ")}
                {step.txPlan?.humanReadable?.amount &&
                  ` - ${step.txPlan.humanReadable.amount}`}
              </div>
              {step.txHash && (
                <a
                  href={`https://testnet.bscscan.com/tx/${step.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-mono text-[#00d4ff] hover:underline mt-1 inline-block"
                >
                  {step.txHash.slice(0, 10)}...{step.txHash.slice(-8)}
                </a>
              )}
              {step.error && (
                <div className="text-[10px] font-mono text-red-400 mt-1">
                  {step.error}
                </div>
              )}
            </div>

            {/* Execute Button (for current step) */}
            {step.status === "pending" &&
              i === workflow.currentStepIndex &&
              onExecuteStep && (
                <button
                  onClick={() => onExecuteStep(i)}
                  disabled={isProcessing}
                  className="px-3 py-1.5 rounded text-[10px] font-mono font-bold bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00ff88] hover:bg-[rgba(0,255,136,0.2)] disabled:opacity-50 transition-all flex-shrink-0"
                >
                  Execute
                </button>
              )}
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#00ff88] to-[#00d4ff] transition-all duration-500"
          style={{
            width: `${
              (workflow.steps.filter((s) => s.status === "completed").length /
                workflow.steps.length) *
              100
            }%`,
          }}
        />
      </div>
      <div className="text-[10px] font-mono text-white/30 text-right">
        {workflow.steps.filter((s) => s.status === "completed").length}/
        {workflow.steps.length} steps completed
      </div>
    </div>
  );
}
