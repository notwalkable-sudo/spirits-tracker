-- ============================================================================
-- FIX: Profile Creation Issue
-- ============================================================================
-- This script adds a trigger to automatically create user profiles
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      'user_' || substr(NEW.id::text, 1, 8)
    )
  );
  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- If profile creation fails, log it but don't block user creation
    RAISE WARNING 'Could not create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to run when new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- Verify the profiles table exists and has correct permissions
-- ============================================================================

-- Check if profiles table exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles') THEN
    RAISE EXCEPTION 'profiles table does not exist! Run QUICK_SCHEMA_SETUP.sql first';
  END IF;
END $$;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON public.profiles TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

-- ============================================================================
-- Test: Try to insert a test profile (will be cleaned up)
-- ============================================================================

-- This will fail if RLS policies are blocking inserts
-- Comment out if you don't want to test
-- INSERT INTO public.profiles (id, username) VALUES (gen_random_uuid(), 'test_user_delete_me');

-- ============================================================================
-- DONE!
-- ============================================================================
-- Now try signing up again in your app
-- ============================================================================
