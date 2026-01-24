-- Setup RLS Policies for reviews table
-- Allows users to create, read, update, and delete reviews

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all reviews" ON reviews;
DROP POLICY IF EXISTS "Users can insert their own reviews" ON reviews;
DROP POLICY IF EXISTS "Users can update their own reviews" ON reviews;
DROP POLICY IF EXISTS "Users can delete their own reviews" ON reviews;

-- Enable RLS on reviews table
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view all reviews (public)
CREATE POLICY "Users can view all reviews"
ON reviews
FOR SELECT
TO authenticated
USING (true);

-- Policy: Users can insert their own reviews
CREATE POLICY "Users can insert their own reviews"
ON reviews
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own reviews
CREATE POLICY "Users can update their own reviews"
ON reviews
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
ON reviews
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
