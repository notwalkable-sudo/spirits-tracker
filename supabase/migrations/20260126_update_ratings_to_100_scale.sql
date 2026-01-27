-- Migrate existing ratings from 1-10 scale to 0-100 scale
-- This converts old ratings by multiplying by 10
-- Example: 7 becomes 70, 8 becomes 80, etc.

-- Update all existing ratings in the bottles table
UPDATE bottles
SET rating = rating * 10
WHERE rating IS NOT NULL AND rating <= 10;

-- Note: This assumes all existing ratings are on the 1-10 scale
-- If you have already updated some ratings to 0-100, this migration
-- may need to be adjusted or skipped for those records
