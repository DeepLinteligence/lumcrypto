import crypto from 'crypto';

export interface BinanceBalance {
  asset: string;
  free: string;
  locked: string;
}

export interface BinanceAccountInfo {
  balances: BinanceBalance[];
}

const BINANCE_BASE_URL = process.env.NEXT_PUBLIC_BINANCE_API || 'https://api.binance.us';

export async function fetchBinanceBalances(
  apiKey: string,
  apiSecret: string
): Promise<BinanceBalance[]> {
  if (!apiKey || !apiSecret) {
    throw new Error('API Key and Secret are required');
  }

  const timestamp = Date.now();
  const queryString = `timestamp=${timestamp}`;

  const signature = crypto
    .createHmac('sha256', apiSecret)
    .update(queryString)
    .digest('hex');

  const url = `${BINANCE_BASE_URL}/api/v3/account?${queryString}&signature=${signature}`;

  console.log('Calling Binance API:', BINANCE_BASE_URL);

  const response = await fetch(url, {
    headers: {
      'X-MBX-APIKEY': apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Binance API error response:', errorText);
    let errorMessage = 'Binance API error';

    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.msg || errorText;
    } catch {
      errorMessage = errorText;
    }

    throw new Error(`Binance API error: ${errorMessage}`);
  }

  const data: BinanceAccountInfo = await response.json();

  const filtered = data.balances.filter((balance) => {
    const total = parseFloat(balance.free) + parseFloat(balance.locked);
    return total > 0;
  });

  console.log(`Found ${filtered.length} non-zero balances`);

  return filtered;
}

export async function fetchBinancePrice(symbol: string): Promise<number> {
  try {
    const response = await fetch(
      `${BINANCE_BASE_URL}/api/v3/ticker/price?symbol=${symbol}USDT`
    );

    if (!response.ok) {
      return 0;
    }

    const data = await response.json();
    return parseFloat(data.price);
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error);
    return 0;
  }
}
