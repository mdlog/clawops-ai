"use client";

import { useRef, useEffect, useCallback } from "react";
import { useAccount } from "wagmi";
import { parseEther } from "viem";
import { useAgent } from "@/hooks/useAgent";
import { useExecute } from "@/hooks/useExecute";
import { useSharedTxHistory } from "@/hooks/TxHistoryProvider";
import { useToast } from "@/components/notifications/ToastContainer";
import { CommandInput } from "./CommandInput";
import { MessageBubble } from "./MessageBubble";
import { ConfirmModal } from "../tx/ConfirmModal";
import {
  PANCAKESWAP_ROUTER_ABI,
  PANCAKESWAP_ROUTER_ADDRESS,
  TOKENS,
  WBNB_ADDRESS,
} from "@clawops/shared";
import { useSettings } from "@/hooks/useSettings";

interface ChatInterfaceProps {
  pendingCommand?: () => string | null;
}

export function ChatInterface({ pendingCommand }: ChatInterfaceProps) {
  const { address, isConnected } = useAccount();
  const {
    state,
    sendCommand,
    confirmExecution,
    startExecuting,
    onTxSuccess,
    onTxError,
    reset,
  } = useAgent();
  const {
    sendNative,
    transferToken,
    approveToken,
    callContract,
    hash,
    isWritePending,
    isConfirming,
    isConfirmed,
    error: txError,
  } = useExecute();
  const { addTransaction, confirmTransaction, failTransaction } = useSharedTxHistory();
  const { addToast } = useToast();
  const { settings } = useSettings();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages]);

  useEffect(() => {
    if (isConfirmed && hash) {
      confirmTransaction(hash);
      addToast(`✓ Transaction confirmed!`, "success");
      onTxSuccess(hash);
    }
  }, [isConfirmed, hash, onTxSuccess, confirmTransaction]);

  useEffect(() => {
    if (txError) {
      if (hash) {
        failTransaction(hash, txError.message);
      }
      addToast(`✕ ${txError.message}`, "error");
      onTxError(txError.message);
    }
  }, [txError, onTxError, failTransaction, hash]);

  // Handle pending command from strategy templates
  useEffect(() => {
    if (pendingCommand && address) {
      const cmd = pendingCommand();
      if (cmd) {
        sendCommand(cmd, address, settings);
      }
    }
  }, [pendingCommand, address, sendCommand, settings]);

  const handleSendCommand = useCallback(
    (command: string) => {
      if (!address) return;
      sendCommand(command, address, settings);
    },
    [address, sendCommand, settings]
  );

  const handleConfirmTx = useCallback(() => {
    if (!state.response?.txPlan || !state.response.action) return;
    startExecuting();

    const { action, txPlan } = state.response;
    addToast("⏳ Waiting for wallet confirmation...", "info");

    if (action.type === "TRANSFER_NATIVE") {
      // Send BNB directly from user's wallet
      const valueWei = parseEther(action.params.amount);
      addTransaction({
        hash: "",
        type: "TRANSFER_NATIVE",
        amount: action.params.amount,
        recipient: action.params.to,
      });
      sendNative(action.params.to, valueWei);
    } else if (action.type === "TOKEN_TRANSFER") {
      // Call token contract directly: token.transfer(to, amount)
      const tokenSymbol = action.params.token.toUpperCase();
      const tokenInfo = TOKENS[tokenSymbol];
      const amountWei = parseEther(action.params.amount);
      addTransaction({
        hash: "",
        type: "TOKEN_TRANSFER",
        amount: `${action.params.amount} ${tokenSymbol}`,
        recipient: action.params.to,
      });
      transferToken(tokenInfo.address, action.params.to, amountWei);
    } else if (action.type === "TOKEN_APPROVE") {
      // Call token contract directly: token.approve(spender, amount)
      const amountWei = parseEther(action.params.amount);
      addTransaction({
        hash: "",
        type: "TOKEN_APPROVE",
        amount: action.params.amount,
        recipient: action.params.spender,
      });
      approveToken(action.params.token, action.params.spender, amountWei);
    } else if (action.type === "SWAP_TOKENS") {
      // Call PancakeSwap router directly
      const fromUpper = action.params.fromToken.toUpperCase();
      const toUpper = action.params.toToken.toUpperCase();
      const amountWei = parseEther(action.params.amount);
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 20 * 60);

      addTransaction({
        hash: "",
        type: "SWAP_TOKENS",
        amount: `${action.params.amount} ${fromUpper}`,
        recipient: PANCAKESWAP_ROUTER_ADDRESS,
      });

      if (fromUpper === "BNB") {
        // BNB → Token: swapExactETHForTokens
        const toAddress = TOKENS[toUpper].address;
        const path = [WBNB_ADDRESS, toAddress];
        callContract(
          PANCAKESWAP_ROUTER_ADDRESS,
          PANCAKESWAP_ROUTER_ABI,
          "swapExactETHForTokens",
          [0n, path, address!, deadline],
          amountWei,
        );
      } else if (toUpper === "BNB") {
        // Token → BNB: swapExactTokensForETH
        const fromAddress = TOKENS[fromUpper].address;
        const path = [fromAddress, WBNB_ADDRESS];
        callContract(
          PANCAKESWAP_ROUTER_ADDRESS,
          PANCAKESWAP_ROUTER_ABI,
          "swapExactTokensForETH",
          [amountWei, 0n, path, address!, deadline],
        );
      } else {
        // Token → Token: swapExactTokensForTokens
        const fromAddress = TOKENS[fromUpper].address;
        const toAddress = TOKENS[toUpper].address;
        const path = [fromAddress, WBNB_ADDRESS, toAddress];
        callContract(
          PANCAKESWAP_ROUTER_ADDRESS,
          PANCAKESWAP_ROUTER_ABI,
          "swapExactTokensForTokens",
          [amountWei, 0n, path, address!, deadline],
        );
      }
    }
  }, [state.response, startExecuting, sendNative, transferToken, approveToken, callContract, addTransaction, address, addToast]);

  const isProcessing =
    state.step === "parsing" ||
    state.step === "executing" ||
    isWritePending ||
    isConfirming;

  const lastActionMsgIndex = [...state.messages]
    .reverse()
    .findIndex((m) => m.response?.success && !m.txHash);
  const actionableIndex =
    lastActionMsgIndex >= 0
      ? state.messages.length - 1 - lastActionMsgIndex
      : -1;

  // Not connected state
  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 text-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[rgba(0,255,136,0.1)] to-[rgba(0,212,255,0.05)] flex items-center justify-center border border-[rgba(0,255,136,0.15)] glow-green">
            <svg className="w-8 h-8 text-[#00ff88]/60" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 6v3" />
            </svg>
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#ffc800] border-2 border-[#050a0e]" />
        </div>
        <h2 className="text-xl font-bold text-gradient mt-6 mb-2 font-mono">WALLET REQUIRED</h2>
        <p className="text-white/30 text-xs font-mono max-w-xs leading-relaxed tracking-wide">
          CONNECT YOUR WALLET TO INITIALIZE THE AUTONOMOUS AGENT INTERFACE ON BSC TESTNET
        </p>
        <div className="mt-6 flex items-center gap-2 text-[10px] font-mono text-white/15">
          <span className="w-1 h-1 rounded-full bg-[#00ff88]/30" />
          <span>AWAITING WALLET CONNECTION</span>
          <span className="w-1.5 h-4 bg-[#00ff88]/30 cursor-blink" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto data-stream">
        <div className="space-y-6 p-6 max-w-3xl mx-auto">
          {/* Empty State */}
          {state.messages.length === 0 && (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[rgba(0,255,136,0.1)] to-[rgba(0,212,255,0.05)] flex items-center justify-center mx-auto border border-[rgba(0,255,136,0.1)] mb-6">
                <svg className="w-6 h-6 text-[#00ff88]/50" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                </svg>
              </div>

              <h3 className="text-gradient text-lg font-bold font-mono mb-2">
                AGENT READY
              </h3>
              <p className="text-white/25 text-xs font-mono max-w-sm mx-auto leading-relaxed tracking-wide">
                ENTER A NATURAL LANGUAGE COMMAND TO EXECUTE SAFE ON-CHAIN OPERATIONS
              </p>

              {/* Example Commands */}
              <div className="mt-8 space-y-2 max-w-md mx-auto">
                {[
                  { cmd: "Send 0.01 BNB to 0x742d...bD18", label: "TRANSFER" },
                  { cmd: "Swap 0.1 BNB to USDT", label: "SWAP" },
                  { cmd: "What is the BNB price?", label: "PRICE" },
                  { cmd: "Swap 0.05 BNB to CAKE then send to 0xABC...DEF", label: "WORKFLOW" },
                  { cmd: "Explain tx 0xabc123...", label: "DECODE" },
                ].map(({ cmd, label }) => (
                  <button
                    key={cmd}
                    onClick={() => handleSendCommand(cmd)}
                    className="w-full text-left glass rounded-lg px-4 py-3 hover:border-[rgba(0,255,136,0.2)] transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-white/40 group-hover:text-white/60 transition-colors">
                        {cmd}
                      </span>
                      <span className="text-[9px] font-mono text-[#00ff88]/30 uppercase tracking-widest">
                        {label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {state.messages.map((msg, i) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onExecute={
                i === actionableIndex && state.step === "ready"
                  ? confirmExecution
                  : undefined
              }
              isProcessing={isProcessing}
            />
          ))}

          {/* Parsing Indicator */}
          {state.step === "parsing" && (
            <div className="flex justify-start animate-slide-up">
              <div className="glass rounded-2xl px-5 py-4 border-[rgba(0,255,136,0.1)]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 rounded bg-gradient-to-br from-[#00ff88] to-[#00d4ff] flex items-center justify-center">
                    <svg className="w-3 h-3 text-[#050a0e]" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[#00ff88]/50">
                    CLAWOPS AI
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </div>
                  <span className="text-xs font-mono text-white/30">
                    PARSING INTENT &amp; RUNNING SAFETY CHECKS...
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="glass-strong border-t border-[rgba(0,255,136,0.06)] p-4">
        <div className="max-w-3xl mx-auto">
          <CommandInput
            onSend={handleSendCommand}
            disabled={isProcessing || !isConnected}
          />
          <div className="flex items-center justify-between mt-2 px-1">
            <span className="text-[9px] font-mono text-white/15 tracking-wider">
              AI-POWERED INTENT PARSING // SAFETY ENGINE ACTIVE
            </span>
            <span className="text-[9px] font-mono text-white/15 tracking-wider flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-[#00ff88]/40" />
              SECURE MODE
            </span>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      {state.step === "confirming" && state.response && (
        <ConfirmModal
          response={state.response}
          onConfirm={handleConfirmTx}
          onCancel={reset}
          isPending={isWritePending}
        />
      )}
    </div>
  );
}
