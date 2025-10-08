/*
  # Add Auto-Create User Profile Trigger

  1. Changes
    - Create a trigger function that automatically creates a public.users record when a new auth.users record is created
    - Create a trigger on auth.users that fires after insert to call the function
  
  2. Purpose
    - Ensures that every authenticated user automatically has a profile in public.users
    - Prevents sign-in failures due to missing user profiles
    - Maintains data consistency between auth and public schemas
  
  3. Security
    - Function runs with SECURITY DEFINER to bypass RLS
    - Only creates profiles for new users, doesn't update existing ones
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, plan, xp, streak_days)
  VALUES (
    NEW.id,
    NEW.email,
    'FREE',
    0,
    0
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
