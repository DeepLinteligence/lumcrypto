/*
  # Create Learn Hub Schema

  1. New Tables
    - `academy_lessons`
      - `id` (text, primary key) - lesson identifier from Binance Academy
      - `title` (text) - lesson title
      - `summary` (text) - brief description
      - `url` (text, unique) - original article URL
      - `thumbnail` (text) - cover image URL
      - `tags` (text[]) - topic tags
      - `published_at` (timestamptz) - original publish date
      - `created_at` (timestamptz) - when cached in our DB
      - `updated_at` (timestamptz) - last cache update

    - `quizzes`
      - `id` (uuid, primary key)
      - `lesson_id` (text, foreign key, unique) - one quiz per lesson
      - `question` (text) - quiz question
      - `options` (text[]) - answer choices
      - `correct_index` (int) - index of correct answer (0-based)
      - `xp_reward` (int) - XP awarded for correct answer (default 10)
      - `created_at` (timestamptz)

    - `quiz_attempts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key) - references auth.users
      - `quiz_id` (uuid, foreign key)
      - `selected` (int) - user's answer index
      - `correct` (boolean) - whether answer was correct
      - `created_at` (timestamptz)
      - Unique constraint on (user_id, quiz_id) - one attempt per user per quiz

  2. Security
    - Enable RLS on all new tables
    - Anyone can read academy_lessons and quizzes (public educational content)
    - Only authenticated users can create quiz_attempts
    - Users can only read their own quiz_attempts
*/

-- Create academy_lessons table
CREATE TABLE IF NOT EXISTS academy_lessons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT,
  url TEXT UNIQUE NOT NULL,
  thumbnail TEXT,
  tags TEXT[] DEFAULT '{}',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id TEXT UNIQUE NOT NULL REFERENCES academy_lessons(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options TEXT[] NOT NULL,
  correct_index INT NOT NULL,
  xp_reward INT DEFAULT 10,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  selected INT NOT NULL,
  correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, quiz_id)
);

-- Enable RLS
ALTER TABLE academy_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for academy_lessons (public read)
CREATE POLICY "Anyone can view academy lessons"
  ON academy_lessons FOR SELECT
  USING (true);

-- RLS Policies for quizzes (public read)
CREATE POLICY "Anyone can view quizzes"
  ON quizzes FOR SELECT
  USING (true);

-- RLS Policies for quiz_attempts
CREATE POLICY "Users can view own quiz attempts"
  ON quiz_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own quiz attempts"
  ON quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_academy_lessons_tags ON academy_lessons USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
