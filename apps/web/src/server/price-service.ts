import type { PriceData } from "@clawops/shared";

let cachedPrice: PriceData | null = null;
const CACHE_TTL = 60_000; // 1 minute cache

export async function getBnbPrice(): Promise<PriceData> {
  if (cachedPrice && Date.now() - cachedPrice.timestamp < CACHE_TTL) {
    return cachedPrice;
  }

  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd",
      { next: { revalidate: 60 } }
    );
    const data = await res.json();
    const price = data.binancecoin?.usd || 0;

    cachedPrice = {
      bnbUsd: price,
      timestamp: Date.now(),
      source: "CoinGecko",
    };
    return cachedPrice;
  } catch {
    // Fallback price if API fails
    return {
      bnbUsd: 300,
      timestamp: Date.now(),
      source: "Fallback (CoinGecko unavailable)",
    };
  }
}

export function usdToBnb(usdAmount: number, bnbPrice: number): string {
  if (bnbPrice <= 0) return "0";
  return (usdAmount / bnbPrice).toFixed(6);
}

export function bnbToUsd(bnbAmount: number, bnbPrice: number): string {
  return (bnbAmount * bnbPrice).toFixed(2);
}
