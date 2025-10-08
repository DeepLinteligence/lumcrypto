/*
  # Fix RLS Policies for Public Tables

  1. Changes
    - Drop existing restrictive policies on lessons and narratives
    - Create new policies that allow ALL authenticated users to read published content
    - These tables contain public educational content that any logged-in user should access

  2. Security
    - Still requires authentication (users must be logged in)
    - Read-only access for regular users
    - Only published/active content is visible
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view published lessons" ON lessons;
DROP POLICY IF EXISTS "Anyone can view active narratives" ON narratives;

-- Create new policies for lessons (allow all authenticated users to read)
CREATE POLICY "Authenticated users can view published lessons"
  ON lessons FOR SELECT
  TO authenticated
  USING (is_published = true);

-- Create new policies for narratives (allow all authenticated users to read)
CREATE POLICY "Authenticated users can view active narratives"
  ON narratives FOR SELECT
  TO authenticated
  USING (is_active = true);
