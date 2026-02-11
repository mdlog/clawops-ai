"use client";

interface TabNavigationProps {
  activeTab: "chat" | "dashboard";
  onTabChange: (tab: "chat" | "dashboard") => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className="flex items-center gap-2 px-6 py-3 border-b border-[rgba(0,255,136,0.08)]">
      <button
        onClick={() => onTabChange("chat")}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm font-semibold transition-all duration-200 ${
          activeTab === "chat"
            ? "glass-strong bg-[rgba(0,255,136,0.15)] text-[#00ff88] border border-[rgba(0,255,136,0.3)]"
            : "text-white/60 hover:text-white/80 border border-transparent hover:border-[rgba(0,255,136,0.1)]"
        }`}
      >
        <span className="text-lg">💬</span>
        <span>Chat</span>
        {activeTab === "chat" && (
          <span className="ml-1 w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
        )}
      </button>

      <button
        onClick={() => onTabChange("dashboard")}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm font-semibold transition-all duration-200 ${
          activeTab === "dashboard"
            ? "glass-strong bg-[rgba(0,215,255,0.15)] text-[#00d4ff] border border-[rgba(0,215,255,0.3)]"
            : "text-white/60 hover:text-white/80 border border-transparent hover:border-[rgba(0,215,255,0.1)]"
        }`}
      >
        <span className="text-lg">📊</span>
        <span>Dashboard</span>
        {activeTab === "dashboard" && (
          <span className="ml-1 w-2 h-2 rounded-full bg-[#00d4ff] animate-pulse" />
        )}
      </button>

      {/* Divider */}
      <div className="flex-1" />

      {/* Info Text */}
      <div className="text-xs text-white/40 font-mono pr-2">
        {activeTab === "chat" ? "Natural language commands" : "Transaction overview"}
      </div>
    </div>
  );
}
