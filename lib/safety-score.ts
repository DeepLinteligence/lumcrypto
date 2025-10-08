import { SafetyFactors, SafetyScoreResult, RiskConfig } from './types';

export async function calculateSafetyScore(
  symbol: string,
  amount: number,
  portfolioContext?: {
    totalValue: number;
    holdings: Array<{ symbol: string; value: number }>;
  },
  weights?: Record<string, number>
): Promise<SafetyScoreResult> {
  const defaultWeights = {
    volatility: 0.30,
    liquidity: 0.20,
    drawdown: 0.15,
    concentration: 0.15,
    unlock: 0.10,
    sentiment: 0.10,
  };

  const w = weights || defaultWeights;

  const volatilityScore = await calculateVolatilityScore(symbol);
  const liquidityScore = await calculateLiquidityScore(symbol);
  const drawdownScore = await calculateDrawdownScore(symbol);
  const concentrationScore = calculateConcentrationScore(
    amount,
    portfolioContext
  );
  const unlockScore = await calculateUnlockScore(symbol);
  const sentimentScore = await calculateSentimentScore(symbol);

  const factors: SafetyFactors = {
    volatility: volatilityScore,
    liquidity: liquidityScore,
    drawdown: drawdownScore,
    concentration: concentrationScore,
    unlock_proximity: unlockScore,
    sentiment: sentimentScore,
  };

  const weightedScore =
    volatilityScore * w.volatility +
    liquidityScore * w.liquidity +
    drawdownScore * w.drawdown +
    concentrationScore * w.concentration +
    unlockScore * w.unlock +
    sentimentScore * w.sentiment;

  const score = Math.round(Math.max(0, Math.min(100, weightedScore)));

  let level: 'HIGH_RISK' | 'MODERATE' | 'SAFER';
  if (score < 40) level = 'HIGH_RISK';
  else if (score < 70) level = 'MODERATE';
  else level = 'SAFER';

  const recommendations = generateRecommendations(score, factors);

  return { score, level, factors, recommendations };
}

async function calculateVolatilityScore(symbol: string): Promise<number> {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${symbol.toLowerCase()}/market_chart?vs_currency=usd&days=30`
    );
    if (!response.ok) return 50;

    const data = await response.json();
    const prices = data.prices.map((p: [number, number]) => p[1]);

    if (prices.length < 2) return 50;

    const returns = [];
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
    }

    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance =
      returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) /
      returns.length;
    const stdDev = Math.sqrt(variance);
    const volatilityPct = stdDev * 100;

    if (volatilityPct < 2) return 90;
    if (volatilityPct < 5) return 70;
    if (volatilityPct < 10) return 50;
    if (volatilityPct < 20) return 30;
    return 10;
  } catch {
    return 50;
  }
}

async function calculateLiquidityScore(symbol: string): Promise<number> {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${symbol.toLowerCase()}`
    );
    if (!response.ok) return 50;

    const data = await response.json();
    const volume24h = data.market_data?.total_volume?.usd || 0;

    if (volume24h > 1000000000) return 90;
    if (volume24h > 100000000) return 75;
    if (volume24h > 10000000) return 60;
    if (volume24h > 1000000) return 40;
    if (volume24h > 100000) return 20;
    return 10;
  } catch {
    return 50;
  }
}

async function calculateDrawdownScore(symbol: string): Promise<number> {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/${symbol.toLowerCase()}`
    );
    if (!response.ok) return 50;

    const data = await response.json();
    const currentPrice = data.market_data?.current_price?.usd || 0;
    const ath = data.market_data?.ath?.usd || currentPrice;

    if (ath === 0) return 50;

    const drawdownPct = ((ath - currentPrice) / ath) * 100;

    if (drawdownPct < 10) return 70;
    if (drawdownPct < 30) return 60;
    if (drawdownPct < 50) return 50;
    if (drawdownPct < 70) return 40;
    if (drawdownPct < 85) return 30;
    return 20;
  } catch {
    return 50;
  }
}

function calculateConcentrationScore(
  amount: number,
  portfolioContext?: {
    totalValue: number;
    holdings: Array<{ symbol: string; value: number }>;
  }
): number {
  if (!portfolioContext || portfolioContext.totalValue === 0) return 70;

  const positionValue = amount;
  const concentrationPct =
    (positionValue / portfolioContext.totalValue) * 100;

  if (concentrationPct < 10) return 90;
  if (concentrationPct < 20) return 75;
  if (concentrationPct < 30) return 60;
  if (concentrationPct < 40) return 40;
  if (concentrationPct < 50) return 25;
  return 10;
}

async function calculateUnlockScore(symbol: string): Promise<number> {
  return 70;
}

async function calculateSentimentScore(symbol: string): Promise<number> {
  return 70;
}

function generateRecommendations(
  score: number,
  factors: SafetyFactors
): string[] {
  const recommendations: string[] = [];

  if (score < 40) {
    recommendations.push(
      'High risk detected. Consider reducing position size or waiting for better entry.'
    );
  }

  if (factors.volatility && factors.volatility < 40) {
    recommendations.push(
      'High volatility detected. Use wider stop losses and smaller position sizes.'
    );
  }

  if (factors.liquidity && factors.liquidity < 40) {
    recommendations.push(
      'Low liquidity warning. May experience slippage on larger orders.'
    );
  }

  if (factors.concentration && factors.concentration < 40) {
    recommendations.push(
      'Position too concentrated. Diversify to reduce portfolio risk.'
    );
  }

  if (factors.drawdown && factors.drawdown < 40) {
    recommendations.push(
      'Significant drawdown from ATH. Research recent developments before entering.'
    );
  }

  if (score >= 70) {
    recommendations.push(
      'Relatively safer asset. Still use proper risk management and stop losses.'
    );
  }

  return recommendations;
}

export function getSafetyScoreColor(score: number): string {
  if (score < 40) return 'text-red-500';
  if (score < 70) return 'text-amber-500';
  return 'text-teal-500';
}

export function getSafetyScoreBgColor(score: number): string {
  if (score < 40) return 'bg-red-500/10';
  if (score < 70) return 'bg-amber-500/10';
  return 'bg-teal-500/10';
}

export function getSafetyScoreLabel(score: number): string {
  if (score < 40) return 'High Risk';
  if (score < 70) return 'Moderate';
  return 'Safer';
}
