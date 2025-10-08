INSERT INTO narratives (name, description, trend_score, associated_symbols) VALUES
  ('BTC-Fi', 'Bitcoin DeFi protocols and yield opportunities built on Bitcoin Layer 2s', 82, ARRAY['STX', 'ALEX', 'ORDI']),
  ('SOL Memes', 'Meme coins launching on Solana with strong community engagement', 75, ARRAY['BONK', 'WIF', 'POPCAT']),
  ('AI Coins', 'AI-focused blockchain projects and decentralized compute networks', 88, ARRAY['RNDR', 'FET', 'AGIX'])
ON CONFLICT (name) DO NOTHING;

INSERT INTO lessons (title, content, category, duration_minutes, xp_reward, order_index) VALUES
  ('Stop Losses 101', 'A stop loss is your safety net in trading...', 'Risk Management', 2, 10, 1),
  ('Position Sizing', 'Never risk more than 1-2% per trade...', 'Risk Management', 3, 15, 2),
  ('Understanding FOMO', 'Fear Of Missing Out kills accounts...', 'Psychology', 2, 10, 3)
ON CONFLICT (title) DO NOTHING;
