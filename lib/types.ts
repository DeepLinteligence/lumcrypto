export type PlanType = 'FREE' | 'PRO' | 'PRO_PLUS';
export type ExchangeType = 'BINANCE' | 'COINBASE' | 'MOCK';
export type AlertKind = 'risk_drop' | 'unlock_soon' | 'concentration' | 'leverage_flag';
export type TradeStrategy = 'BREAKOUT' | 'PULLBACK' | 'DCA';
export type TradeStatus = 'PLANNED' | 'ACTIVE' | 'CLOSED';

export interface User {
  id: string;
  email: string;
  plan: PlanType;
  xp: number;
  level: number;
  streak: number;
  streak_days: number;
  created_at: string;
  updated_at: string;
}

export interface ApiKey {
  id: string;
  user_id: string;
  exchange: ExchangeType;
  label: string;
  encrypted_key: string;
  encrypted_secret?: string;
  is_active: boolean;
  created_at: string;
}

export interface ExchangeApiKey {
  id: string;
  user_id: string;
  exchange: string;
  label: string;
  encrypted_key: string;
  encrypted_secret?: string;
  is_active: boolean;
  created_at: string;
}

export interface Portfolio {
  id: string;
  user_id: string;
  name: string;
  safety_score: number;
  total_value_usd: number;
  last_synced_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Holding {
  id: string;
  portfolio_id: string;
  symbol: string;
  amount: number;
  cost_basis?: number;
  current_price_usd?: number;
  safety_score: number;
  created_at: string;
  updated_at: string;
}

export interface SafetySnapshot {
  id: string;
  holding_id: string;
  score: number;
  factors: SafetyFactors;
  created_at: string;
}

export interface SafetyFactors {
  volatility?: number;
  liquidity?: number;
  drawdown?: number;
  concentration?: number;
  unlock_proximity?: number;
  sentiment?: number;
}

export interface Alert {
  id: string;
  user_id: string;
  kind: AlertKind;
  message: string;
  severity: number;
  is_read: boolean;
  created_at: string;
}

export interface Narrative {
  id: string;
  name: string;
  description: string;
  trend_score: number;
  associated_symbols: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  category: string;
  duration_minutes: number;
  xp_reward: number;
  order_index: number;
  is_published: boolean;
  created_at: string;
}

export interface UserLesson {
  id: string;
  user_id: string;
  lesson_id: string;
  completed_at: string;
  quiz_score?: number;
}

export interface PaperTrade {
  id: string;
  user_id: string;
  symbol: string;
  strategy: TradeStrategy;
  entry_price: number;
  stop_loss: number;
  take_profits: TakeProfitLevel[];
  position_size: number;
  status: TradeStatus;
  pnl_usd?: number;
  created_at: string;
  closed_at?: string;
}

export interface TakeProfitLevel {
  price: number;
  percentage: number;
}

export interface RiskConfig {
  id: string;
  name: string;
  value: number;
  description: string;
  updated_at: string;
}

export interface SafetyScoreResult {
  score: number;
  level: 'HIGH_RISK' | 'MODERATE' | 'SAFER';
  factors: SafetyFactors;
  recommendations: string[];
}

export interface OCOPlan {
  symbol: string;
  entryZone: { low: number; high: number };
  stopLoss: number;
  takeProfits: TakeProfitLevel[];
  positionSize: number;
  riskRewardRatio: number;
  maxRiskUsd: number;
}

export interface AIResponse {
  message: string;
  plan?: OCOPlan;
  risks: string[];
  checklist: string[];
}

export interface MarketData {
  symbol: string;
  price: number;
  volume24h: number;
  priceChange24h: number;
  high24h: number;
  low24h: number;
  marketCap?: number;
}
