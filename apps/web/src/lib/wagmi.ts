import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { bscTestnet } from "wagmi/chains";
import { http, fallback } from "wagmi";

export const config = getDefaultConfig({
  appName: "ClawOps AI",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo_project_id",
  chains: [bscTestnet],
  transports: {
    [bscTestnet.id]: fallback([
      http(process.env.NEXT_PUBLIC_BSC_TESTNET_RPC || "https://bsc-testnet-rpc.publicnode.com"),
      http("https://data-seed-prebsc-1-s1.bnbchain.org:8545"),
      http("https://data-seed-prebsc-2-s1.bnbchain.org:8545"),
    ]),
  },
  ssr: true,
});
