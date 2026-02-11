"use client";

import { useState, useCallback } from "react";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { TabNavigation } from "./TabNavigation";

interface ViewContainerProps {
  externalCommand?: () => string | null;
}

export function ViewContainer({ externalCommand }: ViewContainerProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "dashboard">("chat");
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);

  const handleStrategyExecute = useCallback((command: string) => {
    setPendingCommand(command);
    setActiveTab("chat");
  }, []);

  const consumePendingCommand = useCallback(() => {
    // Check for external command first (from sidebar quick actions)
    if (externalCommand) {
      const ext = externalCommand();
      if (ext) {
        setActiveTab("chat");
        return ext;
      }
    }
    // Then check for internal command (from strategy templates)
    const cmd = pendingCommand;
    setPendingCommand(null);
    return cmd;
  }, [pendingCommand, externalCommand]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "chat" ? (
          <ChatInterface pendingCommand={consumePendingCommand} />
        ) : (
          <Dashboard onExecuteStrategy={handleStrategyExecute} />
        )}
      </div>
    </div>
  );
}
