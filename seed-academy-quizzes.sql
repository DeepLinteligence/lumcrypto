-- Seed sample academy lessons and quizzes

-- Insert sample lessons (these will be supplemented by real Binance Academy content)
INSERT INTO academy_lessons (id, title, summary, url) VALUES
  ('what-is-a-stop-loss-order', 'What is a Stop-Loss Order?', 'Learn about risk management with stop-loss orders', 'https://academy.binance.com/en/articles/what-is-a-stop-loss-order'),
  ('what-is-bitcoin', 'What is Bitcoin?', 'Introduction to the first cryptocurrency', 'https://academy.binance.com/en/articles/what-is-bitcoin'),
  ('what-is-a-blockchain', 'What is a Blockchain?', 'Understanding distributed ledger technology', 'https://academy.binance.com/en/articles/what-is-a-blockchain'),
  ('what-is-cryptocurrency', 'What is Cryptocurrency?', 'Learn the basics of digital currencies', 'https://academy.binance.com/en/articles/what-is-cryptocurrency'),
  ('how-to-store-bitcoin', 'How to Store Bitcoin', 'Best practices for securing your crypto', 'https://academy.binance.com/en/articles/how-to-store-bitcoin')
ON CONFLICT (id) DO NOTHING;

-- Insert quizzes for each lesson
INSERT INTO quizzes (lesson_id, question, options, correct_index, xp_reward) VALUES
  (
    'what-is-a-stop-loss-order',
    'What is the main purpose of a stop-loss order?',
    ARRAY['To maximize profits automatically', 'To buy more assets during dips', 'To limit downside risk at a predetermined price', 'To eliminate all trading risk'],
    2,
    10
  ),
  (
    'what-is-bitcoin',
    'What makes Bitcoin decentralized?',
    ARRAY['It is controlled by a central bank', 'No single entity controls the network', 'It requires government approval', 'Banks process all transactions'],
    1,
    10
  ),
  (
    'what-is-a-blockchain',
    'What is a blockchain?',
    ARRAY['A type of cryptocurrency', 'A distributed ledger technology', 'A centralized database', 'A trading platform'],
    1,
    10
  ),
  (
    'what-is-cryptocurrency',
    'What is the key feature of cryptocurrency?',
    ARRAY['Government control', 'Physical form', 'Cryptographic security', 'Bank intermediaries'],
    2,
    10
  ),
  (
    'how-to-store-bitcoin',
    'What is the safest way to store large amounts of cryptocurrency?',
    ARRAY['On an exchange', 'In a hardware wallet', 'Written on paper only', 'In email'],
    1,
    10
  )
ON CONFLICT (lesson_id) DO NOTHING;
