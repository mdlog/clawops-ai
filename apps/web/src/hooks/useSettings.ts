"use client";

import { useLocalStorage } from "./useLocalStorage";

export interface AgentSettings {
  dailyLimit: string;
  perTxLimit: string;
  gasLimit: string;
  autoConfirm: boolean;
  toastDuration: string;
  soundEnabled: boolean;
}

export const DEFAULT_SETTINGS: AgentSettings = {
  dailyLimit: "1.0",
  perTxLimit: "0.5",
  gasLimit: "500000",
  autoConfirm: false,
  toastDuration: "4000",
  soundEnabled: true,
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<AgentSettings>(
    "agent_settings",
    DEFAULT_SETTINGS
  );

  const updateSettings = (partial: Partial<AgentSettings>) => {
    setSettings({ ...settings, ...partial });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return { settings, setSettings, updateSettings, resetSettings };
}
