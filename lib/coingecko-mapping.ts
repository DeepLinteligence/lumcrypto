export const symbolToCoingeckoId: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  BNB: 'binancecoin',
  SOL: 'solana',
  XRP: 'ripple',
  USDC: 'usd-coin',
  ADA: 'cardano',
  AVAX: 'avalanche-2',
  DOGE: 'dogecoin',
  TRX: 'tron',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LTC: 'litecoin',
  SHIB: 'shiba-inu',
  WBTC: 'wrapped-bitcoin',
  DAI: 'dai',
  LINK: 'chainlink',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  XLM: 'stellar',
  XMR: 'monero',
  ETC: 'ethereum-classic',
  FIL: 'filecoin',
  APT: 'aptos',
  HBAR: 'hedera-hashgraph',
  ARB: 'arbitrum',
  OP: 'optimism',
  NEAR: 'near',
  VET: 'vechain',
  ALGO: 'algorand',
  ICP: 'internet-computer',
  QNT: 'quant-network',
  AAVE: 'aave',
  GRT: 'the-graph',
  MKR: 'maker',
  SNX: 'synthetix-network-token',
  FTM: 'fantom',
  RUNE: 'thorchain',
  SAND: 'the-sandbox',
  MANA: 'decentraland',
  AXS: 'axie-infinity',
  KLAY: 'klay-token',
  XTZ: 'tezos',
  EGLD: 'elrond-erd-2',
  FLOW: 'flow',
  EOS: 'eos',
  THETA: 'theta-token',
  CAKE: 'pancakeswap-token',
  CHZ: 'chiliz',
  CRV: 'curve-dao-token',
  ZEC: 'zcash',
  ENJ: 'enjincoin',
  BAT: 'basic-attention-token',
  COMP: 'compound-governance-token',
  YFI: 'yearn-finance',
  ZIL: 'zilliqa',
  SUSHI: 'sushi',
  '1INCH': '1inch',
  LDO: 'lido-dao',
  INJ: 'injective-protocol',
  PEPE: 'pepe',
  WIF: 'dogwifcoin',
  BONK: 'bonk',
  JUP: 'jupiter-exchange-solana',
  PYTH: 'pyth-network',
  SEI: 'sei-network',
  TIA: 'celestia',
  SUI: 'sui',
  RNDR: 'render-token',
  FET: 'fetch-ai',
  OCEAN: 'ocean-protocol',
  AGIX: 'singularitynet',
  IMX: 'immutable-x',
  ONDO: 'ondo-finance',
  GMX: 'gmx',
  GNS: 'gains-network',
  RDNT: 'radiant-capital',
  STX: 'blockstack',
  ORDI: 'ordinals',
  SATS: '1000sats'
};

export function getCoinGeckoId(symbol: string): string {
  const normalized = symbol.toUpperCase();
  return symbolToCoingeckoId[normalized] || symbol.toLowerCase();
}

export async function fetchCryptoPrices(symbols: string[]): Promise<Record<string, { usd: number; usd_24h_change?: number }>> {
  if (symbols.length === 0) return {};

  const coinIds = symbols.map(s => getCoinGeckoId(s)).join(',');

  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`
    );

    if (!response.ok) {
      console.error('CoinGecko API error:', response.status);
      return {};
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    return {};
  }
}
