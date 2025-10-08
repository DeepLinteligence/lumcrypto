export interface CoinPrice {
  id: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
}

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';

const SYMBOL_TO_ID_MAP: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  USDT: 'tether',
  USDC: 'usd-coin',
  BNB: 'binancecoin',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  AVAX: 'avalanche-2',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LINK: 'chainlink',
  UNI: 'uniswap',
  ATOM: 'cosmos',
};

export async function getCoinPrices(symbols: string[]): Promise<Map<string, CoinPrice>> {
  try {
    const coinIds = symbols
      .map(symbol => SYMBOL_TO_ID_MAP[symbol.toUpperCase()])
      .filter(Boolean)
      .join(',');

    if (!coinIds) {
      return new Map();
    }

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${coinIds}&order=market_cap_desc&per_page=100&sparkline=false`,
      { next: { revalidate: 60 } }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch prices');
    }

    const data = await response.json();
    const priceMap = new Map<string, CoinPrice>();

    data.forEach((coin: any) => {
      const symbol = Object.keys(SYMBOL_TO_ID_MAP).find(
        key => SYMBOL_TO_ID_MAP[key] === coin.id
      );

      if (symbol) {
        priceMap.set(symbol, {
          id: coin.id,
          symbol: symbol,
          current_price: coin.current_price,
          price_change_percentage_24h: coin.price_change_percentage_24h,
          market_cap: coin.market_cap,
          total_volume: coin.total_volume,
        });
      }
    });

    return priceMap;
  } catch (error) {
    console.error('Error fetching coin prices:', error);
    return new Map();
  }
}

export async function getSingleCoinPrice(symbol: string): Promise<CoinPrice | null> {
  const prices = await getCoinPrices([symbol]);
  return prices.get(symbol.toUpperCase()) || null;
}

export function addCoinIdMapping(symbol: string, coinId: string) {
  SYMBOL_TO_ID_MAP[symbol.toUpperCase()] = coinId;
}
