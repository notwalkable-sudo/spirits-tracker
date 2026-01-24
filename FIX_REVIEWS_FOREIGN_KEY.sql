-- Add foreign key relationship between reviews and profiles
-- This allows Supabase to join reviews with user profiles

-- Add foreign key constraint from reviews.user_id to profiles.id
ALTER TABLE reviews
ADD CONSTRAINT reviews_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES profiles(id)
ON DELETE CASCADE;

-- Add foreign key constraint from reviews.bottle_id to bottles.id
ALTER TABLE reviews
ADD CONSTRAINT reviews_bottle_id_fkey
FOREIGN KEY (bottle_id)
REFERENCES bottles(id)
ON DELETE CASCADE;
