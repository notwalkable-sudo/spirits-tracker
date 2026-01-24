-- ============================================================================
-- Spirit Tracker Database Schema for Supabase
-- ============================================================================
--
-- INSTRUCTIONS:
-- 1. Go to your Supabase project dashboard
-- 2. Click on "SQL Editor" in the left sidebar
-- 3. Click "New Query"
-- 4. Paste this entire file and click "Run"
--
-- This will create all tables, RLS policies, and storage buckets needed
-- ============================================================================

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 30),
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$')
);

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Bottles table
CREATE TABLE IF NOT EXISTS bottles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  distillery TEXT NOT NULL,
  purchase_date DATE NOT NULL,
  retail_price NUMERIC(10, 2) NOT NULL CHECK (retail_price >= 0),
  proof NUMERIC(5, 2) NOT NULL CHECK (proof >= 0),
  image_url TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 10),
  bottle_size TEXT,
  alcohol_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for bottles
CREATE INDEX IF NOT EXISTS idx_bottles_user_id ON bottles(user_id);
CREATE INDEX IF NOT EXISTS idx_bottles_created_at ON bottles(created_at DESC);

-- Collections table
CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT collection_name_not_empty CHECK (char_length(trim(name)) > 0)
);

-- Create indexes for collections
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collections_public ON collections(is_public) WHERE is_public = TRUE;

-- Collection bottles (many-to-many relationship)
CREATE TABLE IF NOT EXISTS collection_bottles (
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  bottle_id UUID NOT NULL REFERENCES bottles(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),

  PRIMARY KEY (collection_id, bottle_id)
);

-- Create indexes for collection_bottles
CREATE INDEX IF NOT EXISTS idx_collection_bottles_collection ON collection_bottles(collection_id);
CREATE INDEX IF NOT EXISTS idx_collection_bottles_bottle ON collection_bottles(bottle_id);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bottle_id UUID NOT NULL REFERENCES bottles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 10),
  review_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- One review per user per bottle
  CONSTRAINT unique_user_bottle_review UNIQUE (user_id, bottle_id)
);

-- Create indexes for reviews
CREATE INDEX IF NOT EXISTS idx_reviews_bottle_id ON reviews(bottle_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);

-- Follows table (follower/following relationships)
CREATE TABLE IF NOT EXISTS follows (
  follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  PRIMARY KEY (follower_id, following_id),

  -- Can't follow yourself
  CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

-- Create indexes for follows
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bottles_updated_at BEFORE UPDATE ON bottles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when new user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bottles ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_bottles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================

-- Anyone can view profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- BOTTLES POLICIES
-- ============================================================================

-- Users can view their own bottles
CREATE POLICY "Users can view own bottles"
  ON bottles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can view bottles from users they follow (if in public collections)
CREATE POLICY "Users can view bottles in public collections of followed users"
  ON bottles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM follows
      WHERE follows.follower_id = auth.uid()
        AND follows.following_id = bottles.user_id
    )
    AND EXISTS (
      SELECT 1 FROM collection_bottles cb
      JOIN collections c ON c.id = cb.collection_id
      WHERE cb.bottle_id = bottles.id
        AND c.is_public = TRUE
        AND c.user_id = bottles.user_id
    )
  );

-- Users can insert their own bottles
CREATE POLICY "Users can insert own bottles"
  ON bottles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own bottles
CREATE POLICY "Users can update own bottles"
  ON bottles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own bottles
CREATE POLICY "Users can delete own bottles"
  ON bottles FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- COLLECTIONS POLICIES
-- ============================================================================

-- Users can view their own collections
CREATE POLICY "Users can view own collections"
  ON collections FOR SELECT
  USING (auth.uid() = user_id);

-- Users can view public collections of users they follow
CREATE POLICY "Users can view public collections of followed users"
  ON collections FOR SELECT
  USING (
    is_public = TRUE
    AND EXISTS (
      SELECT 1 FROM follows
      WHERE follows.follower_id = auth.uid()
        AND follows.following_id = collections.user_id
    )
  );

-- Users can insert their own collections
CREATE POLICY "Users can insert own collections"
  ON collections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own collections
CREATE POLICY "Users can update own collections"
  ON collections FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own collections
CREATE POLICY "Users can delete own collections"
  ON collections FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- COLLECTION_BOTTLES POLICIES
-- ============================================================================

-- Users can view bottles in their own collections
CREATE POLICY "Users can view own collection bottles"
  ON collection_bottles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_bottles.collection_id
        AND collections.user_id = auth.uid()
    )
  );

-- Users can view bottles in public collections of followed users
CREATE POLICY "Users can view public collection bottles"
  ON collection_bottles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM collections
      JOIN follows ON follows.following_id = collections.user_id
      WHERE collections.id = collection_bottles.collection_id
        AND collections.is_public = TRUE
        AND follows.follower_id = auth.uid()
    )
  );

-- Users can add bottles to their own collections
CREATE POLICY "Users can add to own collections"
  ON collection_bottles FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_bottles.collection_id
        AND collections.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM bottles
      WHERE bottles.id = collection_bottles.bottle_id
        AND bottles.user_id = auth.uid()
    )
  );

-- Users can remove bottles from their own collections
CREATE POLICY "Users can remove from own collections"
  ON collection_bottles FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_bottles.collection_id
        AND collections.user_id = auth.uid()
    )
  );

-- ============================================================================
-- REVIEWS POLICIES
-- ============================================================================

-- Anyone can view reviews
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT
  USING (true);

-- Users can insert their own reviews
CREATE POLICY "Users can insert own reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- FOLLOWS POLICIES
-- ============================================================================

-- Users can view their own follows (who they follow)
CREATE POLICY "Users can view who they follow"
  ON follows FOR SELECT
  USING (auth.uid() = follower_id);

-- Users can view their own followers
CREATE POLICY "Users can view their followers"
  ON follows FOR SELECT
  USING (auth.uid() = following_id);

-- Users can follow others
CREATE POLICY "Users can follow others"
  ON follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

-- Users can unfollow others
CREATE POLICY "Users can unfollow others"
  ON follows FOR DELETE
  USING (auth.uid() = follower_id);

-- ============================================================================
-- STORAGE BUCKET (for bottle images)
-- ============================================================================

-- Create storage bucket for bottle images
INSERT INTO storage.buckets (id, name, public)
VALUES ('bottle-images', 'bottle-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for bottle-images bucket
CREATE POLICY "Users can upload their own bottle images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view all bottle images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'bottle-images');

CREATE POLICY "Users can update their own bottle images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own bottle images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ============================================================================
-- HELPER VIEWS (Optional - for easier querying)
-- ============================================================================

-- View to get bottle statistics per user
CREATE OR REPLACE VIEW user_bottle_stats AS
SELECT
  u.id as user_id,
  p.username,
  COUNT(b.id) as bottle_count,
  COALESCE(SUM(b.retail_price), 0) as total_value,
  COALESCE(AVG(b.rating), 0) as avg_rating
FROM auth.users u
LEFT JOIN profiles p ON p.id = u.id
LEFT JOIN bottles b ON b.user_id = u.id
GROUP BY u.id, p.username;

-- View to get follower counts
CREATE OR REPLACE VIEW user_follow_stats AS
SELECT
  u.id as user_id,
  p.username,
  (SELECT COUNT(*) FROM follows WHERE following_id = u.id) as follower_count,
  (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) as following_count
FROM auth.users u
LEFT JOIN profiles p ON p.id = u.id;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE 'Spirit Tracker database schema created successfully!';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Copy your Project URL and anon key from Settings > API';
  RAISE NOTICE '2. Add them to your .env.local file';
  RAISE NOTICE '3. Start building the frontend!';
END $$;
