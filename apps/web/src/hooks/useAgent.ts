"use client";

import { useState, useCallback } from "react";
import type { AgentResponse } from "@clawops/shared";

export type AgentStep =
  | "idle"
  | "parsing"
  | "ready"
  | "confirming"
  | "executing"
  | "completed"
  | "failed"
  | "refused";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: AgentResponse;
  txHash?: string;
}

interface AgentState {
  step: AgentStep;
  response: AgentResponse | null;
  txHash: string | null;
  error: string | null;
  messages: ChatMessage[];
}

export function useAgent() {
  const [state, setState] = useState<AgentState>({
    step: "idle",
    response: null,
    txHash: null,
    error: null,
    messages: [],
  });

  const sendCommand = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (command: string, walletAddress: string, userSettings?: any) => {
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: command,
      };

      setState((prev) => ({
        ...prev,
        step: "parsing",
        error: null,
        messages: [...prev.messages, userMsg],
      }));

      try {
        const res = await fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command, walletAddress, userSettings }),
        });
        const data: AgentResponse = await res.json();

        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.explanation,
          response: data,
        };

        if (!data.success) {
          setState((prev) => ({
            ...prev,
            step: data.action?.type === "REFUSED" ? "refused" : "failed",
            response: data,
            error: data.explanation,
            messages: [...prev.messages, assistantMsg],
          }));
          return;
        }

        setState((prev) => ({
          ...prev,
          step: "ready",
          response: data,
          messages: [...prev.messages, assistantMsg],
        }));
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        setState((prev) => ({
          ...prev,
          step: "failed",
          error: message,
          messages: [
            ...prev.messages,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: `Error: ${message}`,
            },
          ],
        }));
      }
    },
    []
  );

  const confirmExecution = useCallback(() => {
    setState((prev) => ({ ...prev, step: "confirming" }));
  }, []);

  const startExecuting = useCallback(() => {
    setState((prev) => ({ ...prev, step: "executing" }));
  }, []);

  const onTxSuccess = useCallback((txHash: string) => {
    setState((prev) => {
      const updatedMessages = [...prev.messages];
      // Add tx result message
      updatedMessages.push({
        id: (Date.now() + 2).toString(),
        role: "assistant",
        content: `Transaction successful!`,
        txHash,
      });
      return {
        ...prev,
        step: "completed",
        txHash,
        messages: updatedMessages,
      };
    });
  }, []);

  const onTxError = useCallback((error: string) => {
    setState((prev) => ({
      ...prev,
      step: "failed",
      error,
      messages: [
        ...prev.messages,
        {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content: `Transaction failed: ${error}`,
        },
      ],
    }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => ({
      ...prev,
      step: "idle",
      response: null,
      txHash: null,
      error: null,
    }));
  }, []);

  return {
    state,
    sendCommand,
    confirmExecution,
    startExecuting,
    onTxSuccess,
    onTxError,
    reset,
  };
}
