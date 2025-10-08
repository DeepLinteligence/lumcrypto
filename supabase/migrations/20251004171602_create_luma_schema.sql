/*
  # Luma SafeTrade AI - Database Schema

  Creates the complete database schema for Luma, a crypto trading safety platform.

  ## Tables Created
  - users: User profiles with XP and subscription plans
  - api_keys: Encrypted exchange API credentials
  - portfolios: User crypto portfolios with safety scores
  - holdings: Individual coin positions
  - safety_snapshots: Historical safety score data
  - alerts: Risk alerts and notifications
  - narratives: Trending crypto narratives
  - lessons: Educational content
  - user_lessons: Lesson completion tracking
  - paper_trades: Simulated trades
  - risk_config: Admin-configurable risk parameters

  ## Security
  All tables have RLS enabled with user-scoped policies
*/

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  plan text DEFAULT 'FREE' NOT NULL CHECK (plan IN ('FREE', 'PRO', 'PRO_PLUS')),
  xp integer DEFAULT 0 NOT NULL,
  streak_days integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- API Keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exchange text NOT NULL CHECK (exchange IN ('BINANCE', 'COINBASE', 'MOCK')),
  label text NOT NULL,
  encrypted_key text NOT NULL,
  encrypted_secret text,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own API keys" ON api_keys FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own API keys" ON api_keys FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own API keys" ON api_keys FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own API keys" ON api_keys FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Portfolios table
CREATE TABLE IF NOT EXISTS portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text DEFAULT 'Main' NOT NULL,
  safety_score integer DEFAULT 50 NOT NULL,
  total_value_usd numeric(20, 2) DEFAULT 0 NOT NULL,
  last_synced_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own portfolios" ON portfolios FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own portfolios" ON portfolios FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own portfolios" ON portfolios FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own portfolios" ON portfolios FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Holdings table
CREATE TABLE IF NOT EXISTS holdings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id uuid NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  symbol text NOT NULL,
  amount numeric(38, 18) NOT NULL,
  cost_basis numeric(20, 8),
  current_price_usd numeric(20, 8),
  safety_score integer DEFAULT 50 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view holdings" ON holdings FOR SELECT TO authenticated 
  USING (EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.user_id = auth.uid()));
CREATE POLICY "Users can insert holdings" ON holdings FOR INSERT TO authenticated 
  WITH CHECK (EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.user_id = auth.uid()));
CREATE POLICY "Users can update holdings" ON holdings FOR UPDATE TO authenticated 
  USING (EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.user_id = auth.uid()));
CREATE POLICY "Users can delete holdings" ON holdings FOR DELETE TO authenticated 
  USING (EXISTS (SELECT 1 FROM portfolios WHERE portfolios.id = holdings.portfolio_id AND portfolios.user_id = auth.uid()));

-- Safety Snapshots table
CREATE TABLE IF NOT EXISTS safety_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  holding_id uuid NOT NULL REFERENCES holdings(id) ON DELETE CASCADE,
  score integer NOT NULL,
  factors jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE safety_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view safety snapshots" ON safety_snapshots FOR SELECT TO authenticated 
  USING (EXISTS (SELECT 1 FROM holdings JOIN portfolios ON portfolios.id = holdings.portfolio_id 
    WHERE holdings.id = safety_snapshots.holding_id AND portfolios.user_id = auth.uid()));

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  message text NOT NULL,
  severity integer DEFAULT 1 NOT NULL,
  is_read boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts" ON alerts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own alerts" ON alerts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Narratives table
CREATE TABLE IF NOT EXISTS narratives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  trend_score integer DEFAULT 0 NOT NULL,
  associated_symbols text[] DEFAULT ARRAY[]::text[],
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE narratives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active narratives" ON narratives FOR SELECT TO authenticated USING (is_active = true);

-- Lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL,
  duration_minutes integer DEFAULT 2 NOT NULL,
  xp_reward integer DEFAULT 10 NOT NULL,
  order_index integer DEFAULT 0 NOT NULL,
  is_published boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published lessons" ON lessons FOR SELECT TO authenticated USING (is_published = true);

-- User Lessons table
CREATE TABLE IF NOT EXISTS user_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at timestamptz DEFAULT now() NOT NULL,
  quiz_score integer,
  UNIQUE(user_id, lesson_id)
);

ALTER TABLE user_lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own lesson progress" ON user_lessons FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own lesson progress" ON user_lessons FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Paper Trades table
CREATE TABLE IF NOT EXISTS paper_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol text NOT NULL,
  strategy text NOT NULL,
  entry_price numeric(20, 8) NOT NULL,
  stop_loss numeric(20, 8) NOT NULL,
  take_profits jsonb NOT NULL DEFAULT '[]',
  position_size numeric(20, 8) NOT NULL,
  status text DEFAULT 'PLANNED' NOT NULL,
  pnl_usd numeric(20, 2) DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  closed_at timestamptz
);

ALTER TABLE paper_trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own paper trades" ON paper_trades FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own paper trades" ON paper_trades FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own paper trades" ON paper_trades FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Risk Config table
CREATE TABLE IF NOT EXISTS risk_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  value numeric(10, 4) NOT NULL,
  description text NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE risk_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view risk config" ON risk_config FOR SELECT TO authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_user_id ON portfolios(user_id);
CREATE INDEX IF NOT EXISTS idx_holdings_portfolio_id ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_holdings_symbol ON holdings(symbol);
CREATE INDEX IF NOT EXISTS idx_safety_snapshots_holding_id ON safety_snapshots(holding_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_user_lessons_user_id ON user_lessons(user_id);
CREATE INDEX IF NOT EXISTS idx_paper_trades_user_id ON paper_trades(user_id);

-- Default risk configuration
INSERT INTO risk_config (name, value, description) VALUES
  ('volatility_weight', 0.30, 'Weight for volatility in safety score'),
  ('liquidity_weight', 0.20, 'Weight for liquidity in safety score'),
  ('drawdown_weight', 0.15, 'Weight for drawdown risk in safety score'),
  ('concentration_weight', 0.15, 'Weight for concentration in safety score'),
  ('unlock_weight', 0.10, 'Weight for unlock proximity in safety score'),
  ('sentiment_weight', 0.10, 'Weight for sentiment in safety score'),
  ('max_position_pct', 40.00, 'Max position size percentage'),
  ('leverage_threshold', 3.00, 'Leverage warning threshold')
ON CONFLICT (name) DO NOTHING;