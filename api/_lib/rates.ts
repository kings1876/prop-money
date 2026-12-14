// Live crypto price at order time (CoinGecko public API, no key), used to tell the customer the
// exact coin amount to send. Best-effort: on any failure the order still goes through and the
// customer is asked to send the AUD equivalent instead.
const COINS: Record<string, { id: string; symbol: string; decimals: number }> = {
  btc: { id: 'bitcoin', symbol: 'BTC', decimals: 8 },
  eth: { id: 'ethereum', symbol: 'ETH', decimals: 6 },
  'usdt-trc20': { id: 'tether', symbol: 'USDT', decimals: 2 }
};

export const coinSymbol = (methodId: string) => COINS[methodId]?.symbol ?? '';

export const coinAmount = async (methodId: string, aud: number): Promise<{ amount: string; symbol: string; rateAud: number } | null> => {
  const coin = COINS[methodId];
  if (!coin) return null;
  try {
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coin.id}&vs_currencies=aud`, {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const rateAud = Number((await res.json())?.[coin.id]?.aud);
    if (!(rateAud > 0)) return null;
    // Round up so the customer never underpays by a rounding fraction.
    const factor = 10 ** coin.decimals;
    const amount = (Math.ceil((aud / rateAud) * factor) / factor).toFixed(coin.decimals);
    return { amount, symbol: coin.symbol, rateAud };
  } catch {
    return null;
  }
};
