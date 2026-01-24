-- Add policy to allow authenticated users to view all bottles
-- This is needed for the social feed and user profiles to work properly
-- Users can only modify their own bottles, but can view everyone's bottles

-- Drop the existing view policy if it exists
DROP POLICY IF EXISTS "Users can view all bottles" ON bottles;

-- Add new policy: Authenticated users can view all bottles
CREATE POLICY "Users can view all bottles"
ON bottles
FOR SELECT
TO authenticated
USING (true);

-- Note: The existing policies for INSERT, UPDATE, DELETE remain unchanged
-- Users can still only modify their own bottles (user_id = auth.uid())
