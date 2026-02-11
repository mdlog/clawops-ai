"use client";

import { useState } from "react";
import type { ChatMessage } from "@/hooks/useAgent";
import { ActionSummary } from "../tx/ActionSummary";
import { TxResult } from "../tx/TxResult";
import { WorkflowProgress } from "./WorkflowProgress";
import { DecodedTxView } from "./DecodedTxView";

interface MessageBubbleProps {
  message: ChatMessage;
  onExecute?: () => void;
  onExecuteWorkflowStep?: (stepIndex: number) => void;
  isProcessing?: boolean;
}

/** Truncate a hex string to first + last N chars */
function truncateHex(hex: string, chars = 10): string {
  if (hex.length <= chars * 2 + 4) return hex;
  return `${hex.slice(0, chars + 2)}...${hex.slice(-chars)}`;
}

/** Parse structured tx error details from raw error string */
function parseTxError(content: string): {
  title: string;
  reason?: string;
  details?: { label: string; value: string; isHex?: boolean }[];
  rawVersion?: string;
} | null {
  // Check if it's a tx failure message
  if (!content.startsWith("Transaction failed:")) return null;

  const lines = content.split("\n").map((l) => l.trim());
  const title = lines[0] || "Transaction failed";

  // Extract the main reason from first line
  const reasonMatch = title.match(/Transaction failed:\s*(.+)/);
  const mainReason = reasonMatch?.[1] || "Unknown error";

  // Look for structured details
  const details: { label: string; value: string; isHex?: boolean }[] = [];
  let rawVersion = "";

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    // Match "key: value" patterns
    const kvMatch = line.match(/^(\w[\w\s]*?):\s+(.+)$/);
    if (kvMatch) {
      const label = kvMatch[1].trim();
      const value = kvMatch[2].trim();

      // Skip section headers
      if (["Raw Call Arguments", "Request Arguments", "Contract Call", "Details"].includes(label)) continue;

      if (label.toLowerCase() === "version") {
        rawVersion = value;
        continue;
      }

      const isHex = value.startsWith("0x") && value.length > 20;
      details.push({ label, value, isHex });
    }
  }

  if (details.length === 0) {
    return { title: "Transaction Failed", reason: mainReason };
  }

  return { title: "Transaction Failed", reason: mainReason, details, rawVersion };
}

/** Render structured error card */
function TxErrorCard({ parsed }: { parsed: NonNullable<ReturnType<typeof parseTxError>> }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="space-y-2">
      {/* Main error reason */}
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
          <span className="text-red-400 text-xs">!</span>
        </div>
        <span className="text-sm text-red-400 font-mono font-semibold">{parsed.title}</span>
      </div>
      <p className="text-sm text-white/70 font-mono pl-7">{parsed.reason}</p>

      {/* Expandable details */}
      {parsed.details && parsed.details.length > 0 && (
        <div className="pl-7">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-[10px] font-mono text-white/30 hover:text-white/50 transition-colors flex items-center gap-1 mt-1"
          >
            <svg
              className={`w-3 h-3 transition-transform ${showDetails ? "rotate-90" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
            {showDetails ? "HIDE DETAILS" : "SHOW DETAILS"}
          </button>

          {showDetails && (
            <div className="mt-2 glass rounded-lg p-3 space-y-1.5 border border-[rgba(255,255,255,0.05)] overflow-hidden">
              {parsed.details.map((d, i) => (
                <div key={i} className="flex gap-2 text-[11px] font-mono">
                  <span className="text-white/30 flex-shrink-0 min-w-[80px]">{d.label}:</span>
                  <span
                    className="text-white/50 break-all"
                    title={d.isHex ? d.value : undefined}
                  >
                    {d.isHex ? truncateHex(d.value, 16) : d.value}
                  </span>
                </div>
              ))}
              {parsed.rawVersion && (
                <div className="text-[9px] font-mono text-white/15 mt-2 pt-1.5 border-t border-[rgba(255,255,255,0.05)]">
                  {parsed.rawVersion}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function MessageBubble({
  message,
  onExecute,
  onExecuteWorkflowStep,
  isProcessing,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const response = message.response;

  // Determine if this is a non-tx response (info only, no execute button)
  const isInfoResponse =
    response?.success &&
    (response.action?.type === "DECODE_TX" ||
      response.action?.type === "CHECK_PRICE" ||
      response.action?.type === "REFUSED");

  const isWorkflowResponse = response?.success && response?.workflow;
  const isDecodedTxResponse = response?.success && response?.decodedTx;
  const isPriceResponse = response?.success && response?.action?.type === "CHECK_PRICE";

  // Parse tx error for structured display
  const txError = !isUser ? parseTxError(message.content) : null;

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} animate-slide-up`}
    >
      <div className={`max-w-[85%] min-w-0 space-y-3 ${isUser ? "" : ""}`}>
        {/* Avatar + Label */}
        <div className={`flex items-center gap-2 ${isUser ? "justify-end" : ""}`}>
          {!isUser && (
            <div className="w-5 h-5 rounded bg-gradient-to-br from-[#00ff88] to-[#00d4ff] flex items-center justify-center">
              <svg className="w-3 h-3 text-[#050a0e]" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
          )}
          <span className={`text-[10px] font-mono tracking-widest uppercase ${
            isUser ? "text-[#00d4ff]/50" : "text-[#00ff88]/50"
          }`}>
            {isUser ? "OPERATOR" : "CLAWOPS AI"}
          </span>
          {isUser && (
            <div className="w-5 h-5 rounded bg-[rgba(0,212,255,0.15)] flex items-center justify-center">
              <svg className="w-3 h-3 text-[#00d4ff]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
          )}
        </div>

        {/* Message Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 overflow-hidden ${
            isUser
              ? "glass border-[rgba(0,212,255,0.12)] ml-8"
              : txError
                ? "glass border-[rgba(255,80,80,0.15)] mr-8"
                : "glass border-[rgba(0,255,136,0.08)] mr-8"
          }`}
        >
          {txError ? (
            <TxErrorCard parsed={txError} />
          ) : (
            <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap break-words font-mono overflow-hidden">
              {message.content}
            </p>
          )}
        </div>

        {/* Price Response Card */}
        {isPriceResponse && response?.priceData && (
          <div className="mr-8">
            <div className="glass rounded-xl p-4 border border-[rgba(0,255,136,0.15)] space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">💰</span>
                <h3 className="text-sm font-mono font-bold text-[#00ff88]">
                  BNB Price
                </h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#00ff88] font-mono">
                  ${response.priceData.bnbUsd.toFixed(2)}
                </span>
                <span className="text-xs font-mono text-white/40">USD</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-mono text-white/30">
                <span>Source: {response.priceData.source}</span>
                <span className="text-white/10">|</span>
                <span>{new Date(response.priceData.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Decoded Transaction View */}
        {isDecodedTxResponse && response?.decodedTx && (
          <div className="mr-8">
            <DecodedTxView decoded={response.decodedTx} />
          </div>
        )}

        {/* Workflow Progress */}
        {isWorkflowResponse && response?.workflow && (
          <div className="mr-8">
            <WorkflowProgress
              workflow={response.workflow}
              onExecuteStep={onExecuteWorkflowStep}
              isProcessing={isProcessing}
            />
          </div>
        )}

        {/* Action Summary (for standard tx actions: TRANSFER, APPROVE, SWAP) */}
        {response &&
          response.success &&
          !isInfoResponse &&
          !isWorkflowResponse &&
          onExecute && (
            <div className={isUser ? "ml-8" : "mr-8"}>
              <ActionSummary
                response={response}
                onExecute={onExecute}
                disabled={isProcessing}
              />
            </div>
          )}

        {/* Tx Result */}
        {message.txHash && (
          <div className={isUser ? "ml-8" : "mr-8"}>
            <TxResult txHash={message.txHash} />
          </div>
        )}
      </div>
    </div>
  );
}
