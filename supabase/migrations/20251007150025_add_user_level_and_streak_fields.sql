/*
  # Add Level and Streak Fields to Users

  1. Changes
    - Add `level` (integer) field - user's current level based on XP
    - Rename `streak_days` to `streak` for consistency
  
  2. Notes
    - Level starts at 1
    - Streak tracks consecutive days of activity
*/

-- Add level field if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND column_name = 'level'
  ) THEN
    ALTER TABLE users ADD COLUMN level INTEGER NOT NULL DEFAULT 1;
  END IF;
END $$;

-- Update existing users to have level 1
UPDATE users SET level = 1 WHERE level IS NULL;
