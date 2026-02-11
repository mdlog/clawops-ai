import type { Metadata } from "next";
import { WagmiProvider } from "@/components/providers/WagmiProvider";
import { ToastProvider } from "@/components/notifications/ToastContainer";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClawOps AI - Autonomous On-Chain Agent",
  description:
    "AI Agent for safe on-chain operations on BNB Chain. Execute blockchain actions using natural language.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a0a0a]">
        <WagmiProvider>
          <ToastProvider>{children}</ToastProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
