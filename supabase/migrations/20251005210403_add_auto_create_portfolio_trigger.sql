/*
  # Auto-Create Portfolio for New Users

  1. Changes
    - Enhance the user creation trigger to also create an empty portfolio
    - Portfolio is created with initial safety_score of 100 (no holdings yet)
    - Portfolio is linked to the new user via user_id foreign key
  
  2. Purpose
    - Every user automatically gets a portfolio when they sign up
    - Dashboard and Portfolio pages will show empty state instead of mock data
    - Ready for users to connect exchanges and import holdings
  
  3. Security
    - Function runs with SECURITY DEFINER to create portfolio
    - RLS policies ensure users can only see their own portfolio
*/

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_portfolio_id UUID;
BEGIN
  -- Create user profile
  INSERT INTO public.users (id, email, plan, xp, streak_days)
  VALUES (
    NEW.id,
    NEW.email,
    'FREE',
    0,
    0
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create empty portfolio for the user
  INSERT INTO public.portfolios (user_id, total_value_usd, safety_score)
  VALUES (
    NEW.id,
    0,
    100
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
