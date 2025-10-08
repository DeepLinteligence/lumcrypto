/*
  # Add Missing Users Insert Policy

  1. Changes
    - Add INSERT policy for users table to allow the trigger function to create new users
    - The trigger function runs with SECURITY DEFINER so it bypasses RLS, but we need this for completeness
  
  2. Security
    - Policy allows inserts only for authenticated users
    - Ensures users can only insert their own profile (matching auth.uid())
*/

-- Add INSERT policy for users table
CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
