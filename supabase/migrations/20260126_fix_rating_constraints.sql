-- Remove old rating constraints and update to support 0-100 scale

-- Drop any existing check constraints on rating column
DO $$
BEGIN
  -- Drop constraint if it exists (constraint name may vary)
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname LIKE '%rating%'
    AND conrelid = 'bottles'::regclass
  ) THEN
    ALTER TABLE bottles DROP CONSTRAINT IF EXISTS bottles_rating_check;
    ALTER TABLE bottles DROP CONSTRAINT IF EXISTS rating_range;
    ALTER TABLE bottles DROP CONSTRAINT IF EXISTS check_rating_range;
  END IF;
END $$;

-- Add new constraint for 0-100 range
ALTER TABLE bottles
ADD CONSTRAINT bottles_rating_check
CHECK (rating IS NULL OR (rating >= 0 AND rating <= 100));

-- Do the same for reviews table if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reviews') THEN
    -- Drop old constraints
    ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_rating_check;
    ALTER TABLE reviews DROP CONSTRAINT IF EXISTS rating_range;
    ALTER TABLE reviews DROP CONSTRAINT IF EXISTS check_rating_range;

    -- Add new constraint
    ALTER TABLE reviews
    ADD CONSTRAINT reviews_rating_check
    CHECK (rating >= 0 AND rating <= 100);
  END IF;
END $$;
