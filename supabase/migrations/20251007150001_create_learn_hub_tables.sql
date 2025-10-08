/*
  # Create Learn Hub Tables for Gamified Learning

  1. New Tables
    - `learn_hub_lessons`
      - `id` (uuid, primary key)
      - `title` (text) - lesson title
      - `description` (text) - brief description
      - `content` (text) - full HTML lesson content
      - `category` (text) - lesson category (Fundamentals, Technical, etc.)
      - `level` (integer) - difficulty level 1-5
      - `duration` (text) - estimated time (e.g., "5 min")
      - `xp_reward` (integer) - XP for completion
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `learn_hub_questions`
      - `id` (uuid, primary key)
      - `lesson_id` (uuid, foreign key)
      - `question` (text) - the quiz question
      - `options` (jsonb) - array of answer options
      - `correct_answer` (integer) - index of correct answer
      - `explanation` (text) - explanation of answer
      - `created_at` (timestamptz)

    - `learn_hub_progress`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `lesson_id` (uuid, foreign key)
      - `completed` (boolean) - whether lesson was completed
      - `score` (numeric) - quiz score percentage
      - `completed_at` (timestamptz)
      - Unique constraint on (user_id, lesson_id)

  2. Security
    - Enable RLS on all tables
    - Anyone can read lessons and questions (educational content)
    - Only authenticated users can create/update progress
    - Users can only access their own progress
*/

-- Create learn_hub_lessons table
CREATE TABLE IF NOT EXISTS learn_hub_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  duration TEXT NOT NULL DEFAULT '5 min',
  xp_reward INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create learn_hub_questions table
CREATE TABLE IF NOT EXISTS learn_hub_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES learn_hub_lessons(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create learn_hub_progress table
CREATE TABLE IF NOT EXISTS learn_hub_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES learn_hub_lessons(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT false,
  score NUMERIC DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, lesson_id)
);

-- Enable RLS
ALTER TABLE learn_hub_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_hub_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE learn_hub_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for learn_hub_lessons (public read)
CREATE POLICY "Anyone can view lessons"
  ON learn_hub_lessons FOR SELECT
  USING (true);

-- RLS Policies for learn_hub_questions (public read)
CREATE POLICY "Anyone can view questions"
  ON learn_hub_questions FOR SELECT
  USING (true);

-- RLS Policies for learn_hub_progress
CREATE POLICY "Users can view own progress"
  ON learn_hub_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON learn_hub_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON learn_hub_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Insert sample lessons
INSERT INTO learn_hub_lessons (title, description, content, category, level, duration, xp_reward) VALUES
('Understanding Crypto Basics', 'Learn the fundamentals of cryptocurrency and blockchain technology', '<h2>What is Cryptocurrency?</h2><p>Cryptocurrency is a digital or virtual form of currency that uses cryptography for security. Unlike traditional currencies issued by governments, cryptocurrencies operate on decentralized networks based on blockchain technology.</p><h3>Key Concepts</h3><ul><li><strong>Blockchain:</strong> A distributed ledger that records all transactions</li><li><strong>Decentralization:</strong> No single authority controls the network</li><li><strong>Cryptography:</strong> Secures transactions and controls creation of new units</li></ul><h3>Why Crypto Matters</h3><p>Cryptocurrencies enable peer-to-peer transactions without intermediaries, potentially reducing costs and increasing financial inclusion worldwide.</p>', 'Fundamentals', 1, '5 min', 50),

('Risk Management 101', 'Essential risk management strategies for crypto traders', '<h2>Managing Your Risk</h2><p>Risk management is the #1 skill that separates successful traders from those who blow up their accounts.</p><h3>The Golden Rules</h3><ol><li><strong>Never risk more than 2% per trade</strong> - This lets you survive 10 losing trades in a row</li><li><strong>Always use stop losses</strong> - Know your exit before you enter</li><li><strong>Size your positions properly</strong> - Calculate position size based on your risk tolerance</li></ol><h3>Position Sizing Formula</h3><p>Position Size = (Account Risk) / (Entry Price - Stop Loss Price)</p><p>Example: If you have $10,000 and risk 2% ($200) on a trade with entry at $100 and stop at $90, your position size is $200 / $10 = 20 units.</p>', 'Fundamentals', 1, '7 min', 75),

('Reading Charts and Indicators', 'Learn how to analyze price charts and use technical indicators', '<h2>Technical Analysis Basics</h2><p>Technical analysis involves studying price charts and patterns to predict future price movements.</p><h3>Essential Chart Types</h3><ul><li><strong>Candlestick Charts:</strong> Show open, high, low, and close prices</li><li><strong>Line Charts:</strong> Connect closing prices over time</li><li><strong>Bar Charts:</strong> Display price range and direction</li></ul><h3>Key Indicators</h3><p><strong>Moving Averages:</strong> Smooth out price data to identify trends. The 50-day and 200-day MAs are most popular.</p><p><strong>RSI (Relative Strength Index):</strong> Measures momentum. Above 70 = overbought, below 30 = oversold.</p><p><strong>Volume:</strong> Confirms price movements. Rising prices with high volume show strong conviction.</p>', 'Technical', 2, '10 min', 100)
ON CONFLICT (id) DO NOTHING;

-- Insert sample questions for each lesson
INSERT INTO learn_hub_questions (lesson_id, question, options, correct_answer, explanation)
SELECT id, 'What is the main technology behind cryptocurrency?', 
  '["Artificial Intelligence", "Blockchain", "Cloud Computing", "Machine Learning"]'::jsonb,
  1,
  'Blockchain is the distributed ledger technology that underpins cryptocurrencies, providing security and transparency.'
FROM learn_hub_lessons WHERE title = 'Understanding Crypto Basics' LIMIT 1;

INSERT INTO learn_hub_questions (lesson_id, question, options, correct_answer, explanation)
SELECT id, 'What is the maximum percentage you should risk per trade?',
  '["5%", "10%", "2%", "20%"]'::jsonb,
  2,
  'The golden rule is to never risk more than 1-2% of your portfolio on a single trade. This protects you from catastrophic losses.'
FROM learn_hub_lessons WHERE title = 'Risk Management 101' LIMIT 1;

INSERT INTO learn_hub_questions (lesson_id, question, options, correct_answer, explanation)
SELECT id, 'What does RSI above 70 typically indicate?',
  '["Oversold", "Overbought", "Neutral", "Bearish"]'::jsonb,
  1,
  'RSI above 70 suggests an asset is overbought and may be due for a pullback. Below 30 suggests oversold conditions.'
FROM learn_hub_lessons WHERE title = 'Reading Charts and Indicators' LIMIT 1;
