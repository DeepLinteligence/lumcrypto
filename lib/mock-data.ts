import { Portfolio, Holding, Narrative, Lesson } from './types';

export const MOCK_PORTFOLIO: Portfolio = {
  id: 'mock-portfolio-1',
  user_id: 'demo-user',
  name: 'Demo Portfolio',
  safety_score: 62,
  total_value_usd: 12450.75,
  last_synced_at: new Date().toISOString(),
  created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  updated_at: new Date().toISOString(),
};

export const MOCK_HOLDINGS: Holding[] = [
  {
    id: 'holding-1',
    portfolio_id: 'mock-portfolio-1',
    symbol: 'BTC',
    amount: 0.15,
    cost_basis: 42000,
    current_price_usd: 43500,
    safety_score: 78,
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'holding-2',
    portfolio_id: 'mock-portfolio-1',
    symbol: 'ETH',
    amount: 2.5,
    cost_basis: 2200,
    current_price_usd: 2280,
    safety_score: 72,
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'holding-3',
    portfolio_id: 'mock-portfolio-1',
    symbol: 'SOL',
    amount: 25,
    cost_basis: 98,
    current_price_usd: 105,
    safety_score: 58,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'holding-4',
    portfolio_id: 'mock-portfolio-1',
    symbol: 'FLOKI',
    amount: 50000,
    cost_basis: 0.000025,
    current_price_usd: 0.000028,
    safety_score: 32,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'holding-5',
    portfolio_id: 'mock-portfolio-1',
    symbol: 'USDT',
    amount: 1250,
    cost_basis: 1.0,
    current_price_usd: 1.0,
    safety_score: 95,
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const MOCK_NARRATIVES: Narrative[] = [
  {
    id: 'narrative-1',
    name: 'BTC-Fi',
    description:
      'Bitcoin DeFi protocols and yield opportunities built on Bitcoin Layer 2s',
    trend_score: 82,
    associated_symbols: ['STX', 'ALEX', 'ORDI'],
    is_active: true,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'narrative-2',
    name: 'SOL Memes',
    description:
      'Meme coins launching on Solana with strong community engagement',
    trend_score: 75,
    associated_symbols: ['BONK', 'WIF', 'POPCAT'],
    is_active: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'narrative-3',
    name: 'AI Coins',
    description:
      'AI-focused blockchain projects and decentralized compute networks',
    trend_score: 88,
    associated_symbols: ['RNDR', 'FET', 'AGIX'],
    is_active: true,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const MOCK_LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    title: 'Stop Losses 101',
    content: `# Stop Losses 101

A stop loss is your safety net in trading. It's a predetermined price level where you'll exit a trade to limit your loss.

## Why Use Stop Losses?

1. **Protect Your Capital** - Prevents small losses from becoming devastating
2. **Remove Emotion** - No panic decisions when prices drop
3. **Discipline** - Forces you to plan risk before entering

## How to Set a Stop Loss

- **Technical Levels**: Below support lines or key moving averages
- **Percentage Method**: 5-10% below entry for most crypto trades
- **ATR-Based**: Use Average True Range to account for volatility

## Common Mistakes

- Setting stops too tight (getting stopped out by normal volatility)
- Moving stops further away when losing (hoping for recovery)
- Not using stops at all (the biggest mistake)

Remember: A stop loss is not optional. It's your trading insurance policy.`,
    category: 'Risk Management',
    duration_minutes: 2,
    xp_reward: 10,
    order_index: 1,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-2',
    title: 'Position Sizing Basics',
    content: `# Position Sizing Basics

Position sizing determines how much of your portfolio you risk on each trade. Get this wrong and even winning strategies fail.

## The 1-2% Rule

Never risk more than 1-2% of your total portfolio on a single trade. This means:

- Portfolio: $10,000
- Max Risk Per Trade: $100-200
- If stop is 10% away: Position size = $1,000-2,000

## Why It Matters

With 2% risk:
- 10 losses in a row = 18% portfolio drawdown (recoverable)
- 20 losses in a row = 33% portfolio drawdown (still trading)

With 10% risk:
- 10 losses in a row = 65% portfolio drawdown (devastating)
- 20 losses in a row = 88% portfolio drawdown (game over)

## Formula

**Position Size = (Account Risk $) / (Entry Price - Stop Price)**

Example:
- Account: $10,000
- Risk: 2% = $200
- Entry: $100
- Stop: $90
- Position Size: $200 / ($100 - $90) = $200 / $10 = 20 coins

Always calculate before you trade.`,
    category: 'Risk Management',
    duration_minutes: 3,
    xp_reward: 15,
    order_index: 2,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-3',
    title: 'Understanding FOMO',
    content: `# Understanding FOMO

Fear Of Missing Out (FOMO) is the #1 killer of trading accounts. Here's how to beat it.

## What Causes FOMO?

- Seeing others profit on social media
- Rapid price increases (green candles everywhere)
- "Last chance" narratives
- Comparison with others' gains

## Why FOMO Hurts You

1. **Bad Entries**: Buying at the top of a pump
2. **Skipped Analysis**: No plan, no risk management
3. **Overleveraging**: Taking on too much risk
4. **Emotional Trading**: Panic selling when it reverses

## How to Beat FOMO

### Have a Checklist
- Is there a clear entry zone?
- Where's my stop loss?
- What's my take profit plan?
- Does it fit my risk profile?

### Remember Statistics
- 80% of pumps retrace 50%+ within days
- Early buyers already took profit
- There's always another opportunity

### Use a Watchlist
Keep a list of coins you're interested in. When FOMO hits, check if it's on your list. If not, it's probably noise.

## The Truth

Missing a trade is not a loss. Making a bad trade IS a loss. Better to miss 10 winners than blow up your account on 1 FOMO trade.`,
    category: 'Psychology',
    duration_minutes: 2,
    xp_reward: 10,
    order_index: 3,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-4',
    title: 'Reading Support & Resistance',
    content: `# Reading Support & Resistance

Support and resistance are the foundation of technical analysis. Master these and you'll trade with confidence.

## What Are They?

**Support**: Price level where buying pressure overcomes selling (floor)
**Resistance**: Price level where selling pressure overcomes buying (ceiling)

## Why They Matter

- Show you where other traders are likely to buy/sell
- Help identify good entry and exit points
- Become stop loss and take profit targets

## How to Identify Them

1. **Historical Turning Points**: Look for levels where price reversed 2+ times
2. **Round Numbers**: $100, $50, $1 act as psychological barriers
3. **Moving Averages**: 200-day MA often acts as support/resistance
4. **Previous Highs/Lows**: Old resistance becomes new support (and vice versa)

## Trading with S&R

### Buying Setup
- Wait for price to pull back to support
- Look for bullish confirmation (volume spike, reversal candle)
- Place stop below support
- Target previous resistance level

### Selling Setup
- Price approaches resistance
- Look for rejection signs (long wicks, volume drop)
- Sell or reduce position
- Re-enter at support if bullish

## Pro Tip

Support and resistance are ZONES, not exact prices. Give them 2-3% wiggle room.`,
    category: 'Technical Analysis',
    duration_minutes: 3,
    xp_reward: 15,
    order_index: 4,
    is_published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-5',
    title: 'Take Profit Strategies',
    content: `# Take Profit Strategies

Taking profit is harder than entering trades. Here's how winners lock in gains.

## The Problem

- Exit too early: Miss big moves
- Exit too late: Give back profits
- Hold forever: Unrealized gains = $0 realized

## Strategy 1: Laddered Exits

Split position into thirds:
- 33% at first target (1:1 risk/reward)
- 33% at second target (1:2 risk/reward)
- 33% at third target (1:3 risk/reward)

**Pros**: Lock in profit while keeping upside
**Cons**: May leave big runners early

## Strategy 2: Trailing Stop

Move stop loss up as price rises:
- Start with 10% stop
- When up 20%, move stop to breakeven
- When up 40%, move stop to +20%
- When up 60%, move stop to +40%

**Pros**: Let winners run
**Cons**: May get stopped on pullbacks

## Strategy 3: Time-Based

Set a time limit regardless of price:
- Day trade: Exit before close
- Swing trade: Exit in 5-10 days
- Position trade: Review monthly

**Pros**: Prevents holding losers
**Cons**: Arbitrary timing

## The Best Approach

**Combine them!**
- Take 50% at 2x risk/reward
- Trail stop on remaining 50%
- Review every 7 days

Remember: You can't go broke taking profit. But you CAN go broke refusing to.`,
    category: 'Trading Strategy',
    duration_minutes: 3,
    xp_reward: 15,
    order_index: 5,
    is_published: true,
    created_at: new Date().toISOString(),
  },
];

export async function seedDemoData(userId: string) {
  return {
    portfolio: { ...MOCK_PORTFOLIO, user_id: userId },
    holdings: MOCK_HOLDINGS.map((h) => ({
      ...h,
      portfolio_id: `portfolio-${userId}`,
    })),
  };
}
