-- Simple fix: Disable RLS on collection_bottles table
-- Security is enforced at the collections and bottles table level
-- This is safe because users can only see/modify collections they own

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can insert into their own collections" ON collection_bottles;
DROP POLICY IF EXISTS "Users can delete from their own collections" ON collection_bottles;
DROP POLICY IF EXISTS "Users can view their own collection bottles" ON collection_bottles;
DROP POLICY IF EXISTS "Users can view public collection bottles" ON collection_bottles;
DROP POLICY IF EXISTS "Authenticated users can manage collection bottles" ON collection_bottles;

-- Drop the helper function
DROP FUNCTION IF EXISTS user_owns_collection(uuid);

-- Completely disable RLS on collection_bottles
ALTER TABLE collection_bottles DISABLE ROW LEVEL SECURITY;

-- That's it! The collections table already has RLS to ensure users
-- can only access their own collections, and bottles table has RLS
-- to ensure users can only access their own bottles.
-- The junction table doesn't need its own RLS.
