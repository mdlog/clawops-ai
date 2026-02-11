"use client";

import { ConnectButton as RainbowConnectButton } from "@rainbow-me/rainbowkit";

export function ConnectButton() {
  return (
    <RainbowConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div>
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="btn-neon px-5 py-2.5 rounded-xl font-mono text-sm tracking-wide hover:shadow-lg hover:shadow-[#00ff88]/30 transition-all"
                  >
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 013 6v3" />
                      </svg>
                      <span className="hidden sm:inline">CONNECT WALLET</span>
                      <span className="sm:hidden">CONNECT</span>
                    </span>
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="px-4 py-2.5 rounded-xl font-mono text-sm tracking-wide bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all"
                  >
                    WRONG NETWORK
                  </button>
                );
              }

              return (
                <button
                  onClick={openAccountModal}
                  className="btn-neon px-4 py-2.5 rounded-xl font-mono text-xs tracking-wider hover:shadow-lg hover:shadow-[#00ff88]/30 transition-all"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#00ff88] status-dot" />
                    <span className="hidden sm:inline">{account.displayName}</span>
                    <span className="sm:hidden">{account.displayName?.split(' ')[0]}</span>
                    {account.displayBalance && (
                      <span className="text-[#00ff88]/50 hidden md:inline">
                        {account.displayBalance}
                      </span>
                    )}
                  </span>
                </button>
              );
            })()}
          </div>
        );
      }}
    </RainbowConnectButton.Custom>
  );
}
