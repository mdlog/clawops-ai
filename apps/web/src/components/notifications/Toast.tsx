"use client";

import { useEffect } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  onClose: (id: string) => void;
}

const toastStyles: Record<ToastType, { bg: string; border: string; icon: string }> = {
  success: {
    bg: "bg-green-500/10",
    border: "border-[#00ff88]/30",
    icon: "✓",
  },
  error: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: "✕",
  },
  info: {
    bg: "bg-blue-500/10",
    border: "border-[#00d4ff]/30",
    icon: "ℹ",
  },
  warning: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    icon: "⚠",
  },
};

export function Toast({ id, message, type, duration = 4000, onClose }: ToastProps) {
  const style = toastStyles[type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const textColor = {
    success: "text-[#00ff88]",
    error: "text-red-400",
    info: "text-[#00d4ff]",
    warning: "text-yellow-400",
  }[type];

  return (
    <div
      className={`${style.bg} border ${style.border} rounded-lg px-4 py-3 backdrop-blur-sm animate-slide-up flex items-center gap-3 max-w-md`}
    >
      <span className={`text-lg font-bold ${textColor}`}>{style.icon}</span>
      <span className="text-sm font-mono text-white/80">{message}</span>
    </div>
  );
}
