export const DAILY_LIMIT_BNB = 1.0;
export const MAX_SINGLE_TRANSFER_BNB = 0.5;
export const MAX_GAS_LIMIT = 500_000;

export const BLOCKED_ADDRESSES: string[] = [
  "0x000000000000000000000000000000000000dEaD",
];

export const BSC_TESTNET_CONFIG = {
  chainId: 97,
  name: "BSC Testnet",
  rpcUrl: "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
  explorer: "https://testnet.bscscan.com",
  currency: "tBNB",
};

// Update this after deploying the contract
export const AGENT_EXECUTOR_ADDRESS =
  process.env.NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS ||
  "0x0000000000000000000000000000000000000000";

// PancakeSwap V2 Router on BSC Testnet
export const PANCAKESWAP_ROUTER_ADDRESS =
  "0xD99D1c33F9fC3444f8101754aBC46c52416550D1";

// WBNB on BSC Testnet
export const WBNB_ADDRESS = "0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd";

// Token addresses on BSC Testnet
export const TOKENS: Record<string, { address: string; decimals: number; name: string }> = {
  WBNB: { address: WBNB_ADDRESS, decimals: 18, name: "Wrapped BNB" },
  BUSD: { address: "0xeD24FC36d5Ee211Ea25A80239Fb8C4Cfd80f12Ee", decimals: 18, name: "Binance USD" },
  USDT: { address: "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd", decimals: 18, name: "Tether USD" },
  CAKE: { address: "0xFa60D973F7642B748046464e165A65B7323b0DEE", decimals: 18, name: "PancakeSwap Token" },
  DAI: { address: "0x8a9424745056Eb399FD19a0EC26A14316684e274", decimals: 18, name: "Dai Stablecoin" },
};

// Token symbol lookup by address (lowercase)
export const TOKEN_BY_ADDRESS: Record<string, string> = Object.fromEntries(
  Object.entries(TOKENS).map(([symbol, info]) => [info.address.toLowerCase(), symbol])
);

// Default swap slippage (0.5%)
export const DEFAULT_SLIPPAGE = 50; // basis points (50 = 0.5%)

// Swap deadline (20 minutes)
export const SWAP_DEADLINE_MINUTES = 20;
