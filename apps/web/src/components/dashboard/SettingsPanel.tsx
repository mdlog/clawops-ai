"use client";

import { useState } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const [settings, setSettings] = useLocalStorage("agent_settings", {
    dailyLimit: "1.0",
    perTxLimit: "0.5",
    gasLimit: "500000",
    autoConfirm: false,
    toastDuration: "4000",
    soundEnabled: true,
  });

  const [formData, setFormData] = useState(settings);

  const handleChange = (key: string, value: string | boolean) => {
    const updated = { ...formData, [key]: value };
    setFormData(updated);
  };

  const handleSave = () => {
    setSettings(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-strong rounded-xl border border-[rgba(168,85,247,0.2)] w-full max-w-md max-h-[80vh] overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gradient font-mono">Agent Settings ⚙️</h2>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Settings Groups */}
        <div className="space-y-6">
          {/* Transaction Limits */}
          <div>
            <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">Transaction Limits</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-white/60 mb-2 block">Daily Limit (BNB)</label>
                <input
                  type="number"
                  value={formData.dailyLimit}
                  onChange={(e) => handleChange("dailyLimit", e.target.value)}
                  step="0.1"
                  min="0"
                  className="w-full px-3 py-2 rounded-lg bg-[rgba(0,255,136,0.05)] border border-[rgba(0,255,136,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(0,255,136,0.4)]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-white/60 mb-2 block">Per-Transaction Limit (BNB)</label>
                <input
                  type="number"
                  value={formData.perTxLimit}
                  onChange={(e) => handleChange("perTxLimit", e.target.value)}
                  step="0.1"
                  min="0"
                  className="w-full px-3 py-2 rounded-lg bg-[rgba(0,215,255,0.05)] border border-[rgba(0,215,255,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(0,215,255,0.4)]"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-white/60 mb-2 block">Gas Limit</label>
                <input
                  type="number"
                  value={formData.gasLimit}
                  onChange={(e) => handleChange("gasLimit", e.target.value)}
                  step="10000"
                  min="50000"
                  className="w-full px-3 py-2 rounded-lg bg-[rgba(255,193,7,0.05)] border border-[rgba(255,193,7,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(255,193,7,0.4)]"
                />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div>
            <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.autoConfirm}
                  onChange={(e) => handleChange("autoConfirm", e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-mono text-white/70">Auto-Confirm Transactions</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.soundEnabled}
                  onChange={(e) => handleChange("soundEnabled", e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-mono text-white/70">Sound Notifications</span>
              </label>
            </div>
          </div>

          {/* Notifications */}
          <div>
            <h3 className="text-sm font-mono font-semibold text-white/80 mb-3">Notifications</h3>
            <div>
              <label className="text-xs font-mono text-white/60 mb-2 block">Toast Duration (ms)</label>
              <select
                value={formData.toastDuration}
                onChange={(e) => handleChange("toastDuration", e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[rgba(168,85,247,0.05)] border border-[rgba(168,85,247,0.2)] text-white font-mono text-sm focus:outline-none focus:border-[rgba(168,85,247,0.4)]"
              >
                <option value="2000">2 seconds</option>
                <option value="4000">4 seconds</option>
                <option value="6000">6 seconds</option>
                <option value="10000">10 seconds</option>
              </select>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-[rgba(255,255,255,0.05)] pt-6">
            <h3 className="text-sm font-mono font-semibold text-red-400 mb-3">Danger Zone</h3>
            <button
              onClick={() => {
                if (confirm("Clear all transaction history? This cannot be undone.")) {
                  localStorage.removeItem("tx_history");
                  alert("History cleared");
                }
              }}
              className="w-full px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-sm hover:bg-red-500/20 transition-all"
            >
              Clear Transaction History
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 mt-6 pt-6 border-t border-[rgba(255,255,255,0.05)]">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.1)] text-white/70 font-mono font-semibold hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 rounded-lg bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.3)] text-[#00ff88] font-mono font-semibold hover:bg-[rgba(0,255,136,0.2)] transition-all"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
