-- Fix RLS Policies for collection_bottles table
-- This allows users to add/remove bottles from their own collections
-- Fixed: Using SECURITY DEFINER function to avoid infinite recursion

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert into their own collections" ON collection_bottles;
DROP POLICY IF EXISTS "Users can delete from their own collections" ON collection_bottles;
DROP POLICY IF EXISTS "Users can view their own collection bottles" ON collection_bottles;
DROP POLICY IF EXISTS "Users can view public collection bottles" ON collection_bottles;
DROP POLICY IF EXISTS "Authenticated users can manage collection bottles" ON collection_bottles;

-- Drop the helper function if it exists
DROP FUNCTION IF EXISTS user_owns_collection(uuid);

-- Create a helper function with SECURITY DEFINER to bypass RLS
CREATE OR REPLACE FUNCTION user_owns_collection(collection_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM collections
    WHERE id = collection_id
    AND user_id = auth.uid()
  );
END;
$$;

-- Enable RLS on collection_bottles table
ALTER TABLE collection_bottles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert bottles into collections they own
CREATE POLICY "Users can insert into their own collections"
ON collection_bottles
FOR INSERT
TO authenticated
WITH CHECK (user_owns_collection(collection_id));

-- Policy: Users can delete bottles from collections they own
CREATE POLICY "Users can delete from their own collections"
ON collection_bottles
FOR DELETE
TO authenticated
USING (user_owns_collection(collection_id));

-- Policy: Users can view bottles in their own collections
CREATE POLICY "Users can view their own collection bottles"
ON collection_bottles
FOR SELECT
TO authenticated
USING (user_owns_collection(collection_id));

-- Note: Public collections are accessed through the collections table join,
-- not directly through collection_bottles
