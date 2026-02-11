"use client";

import { useState, type FormEvent } from "react";

interface CommandInputProps {
  onSend: (command: string) => void;
  disabled?: boolean;
}

export function CommandInput({ onSend, disabled }: CommandInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex gap-3">
        {/* Input Field */}
        <div className="relative flex-1">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <span className="text-[#00ff88]/40 font-mono text-xs">&gt;_</span>
          </div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter command... e.g. Send 0.01 BNB to 0x742d..."
            disabled={disabled}
            className="w-full glass rounded-xl pl-12 pr-4 py-3.5 text-white/90 placeholder-white/20 font-mono text-sm focus:outline-none input-glow border-[rgba(0,255,136,0.12)] disabled:opacity-40 transition-all"
          />
          {input && !disabled && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <span className="w-1.5 h-4 bg-[#00ff88] inline-block cursor-blink" />
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          type="submit"
          disabled={disabled || !input.trim()}
          className="btn-neon-solid px-6 py-3.5 rounded-xl font-mono text-sm tracking-wider uppercase whitespace-nowrap"
        >
          {disabled ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-[#050a0e]/30 border-t-[#050a0e] rounded-full animate-spin" />
              WAIT
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
              SEND
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
