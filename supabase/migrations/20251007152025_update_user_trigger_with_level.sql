/*
  # Update User Creation Trigger with Level Field

  1. Changes
    - Update the handle_new_user function to include the level field
    - Ensures new users start with level 1
  
  2. Notes
    - Recreates the trigger function with the updated schema
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, plan, xp, level, streak_days)
  VALUES (
    NEW.id,
    NEW.email,
    'FREE',
    0,
    1,
    0
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
