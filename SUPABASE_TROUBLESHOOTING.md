# Supabase Schema Setup - Troubleshooting Guide

## Common Issues & Solutions

### Issue 1: "permission denied for schema auth"
**Problem:** You're trying to create a trigger on `auth.users` but don't have permission.

**Solution:** The trigger creation might fail. This is OK! The trigger automatically creates user profiles on signup. If it fails, profiles will need to be created manually on first login (the app handles this).

To skip the trigger:
1. Remove lines 164-171 from `supabase-schema.sql` (the `on_auth_user_created` trigger)
2. Run the rest of the schema

---

### Issue 2: Storage bucket already exists
**Problem:** Error like "duplicate key value violates unique constraint"

**Solution:** The storage bucket might already exist. Either:
- Remove lines 370-373 (the INSERT INTO storage.buckets)
- Or change line 373 to include `ON CONFLICT (id) DO NOTHING`

---

### Issue 3: "relation already exists"
**Problem:** You ran the schema before and tables already exist.

**Solution:**
- **Option A:** Delete existing tables in Table Editor first
- **Option B:** Add `IF NOT EXISTS` is already in the schema, so this shouldn't happen

---

### Issue 4: Syntax error near specific line
**Problem:** SQL Editor shows an error at a specific line.

**Solution:** Tell me the exact error message and line number, and I'll fix it for you.

---

### Issue 5: Nothing happens / No success message
**Problem:** Click "Run" but nothing appears to happen.

**Solution:**
- Check bottom of SQL Editor for results panel
- Look for green success message or red error message
- If timeout, the script might be too large - use the Step-by-Step approach below

---

## Alternative: Step-by-Step Schema Setup

If the full schema isn't working, run these smaller chunks one at a time:

### Step 1: Create Tables (Run this first)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 30),
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$')
);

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
  CONSTRAINT collection_name_not_empty CHECK (char_length(trim(name)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collections_public ON collections(is_public) WHERE is_public = TRUE;

-- Collection bottles (many-to-many)
CREATE TABLE IF NOT EXISTS collection_bottles (
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  bottle_id UUID NOT NULL REFERENCES bottles(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (collection_id, bottle_id)
);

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
  CONSTRAINT unique_user_bottle_review UNIQUE (user_id, bottle_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_bottle_id ON reviews(bottle_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);

-- Follows table
CREATE TABLE IF NOT EXISTS follows (
  follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id),
  CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
```

**Expected Result:** `Success. No rows returned` or a message showing tables created.

**Verify:** Go to "Table Editor" in sidebar - you should see all 6 tables.

---

### Step 2: Create Functions and Triggers (Run this second)

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_bottles_updated_at ON bottles;
CREATE TRIGGER update_bottles_updated_at BEFORE UPDATE ON bottles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_collections_updated_at ON collections;
CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

**Expected Result:** `Success. No rows returned`

---

### Step 3: Enable Row Level Security (Run this third)

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bottles ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_bottles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
```

**Expected Result:** `Success. No rows returned`

---

### Step 4: Create RLS Policies - Profiles (Run this fourth)

```sql
-- Profiles policies
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON profiles;
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

**Expected Result:** `Success. No rows returned`

---

### Step 5: Create RLS Policies - Bottles (Run this fifth)

```sql
-- Bottles policies
DROP POLICY IF EXISTS "Users can view own bottles" ON bottles;
CREATE POLICY "Users can view own bottles"
  ON bottles FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own bottles" ON bottles;
CREATE POLICY "Users can insert own bottles"
  ON bottles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own bottles" ON bottles;
CREATE POLICY "Users can update own bottles"
  ON bottles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own bottles" ON bottles;
CREATE POLICY "Users can delete own bottles"
  ON bottles FOR DELETE
  USING (auth.uid() = user_id);
```

**Expected Result:** `Success. No rows returned`

---

### Step 6: Create RLS Policies - Collections, Reviews, Follows (Run this sixth)

```sql
-- Collections policies
DROP POLICY IF EXISTS "Users can view own collections" ON collections;
CREATE POLICY "Users can view own collections"
  ON collections FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own collections" ON collections;
CREATE POLICY "Users can insert own collections"
  ON collections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own collections" ON collections;
CREATE POLICY "Users can update own collections"
  ON collections FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own collections" ON collections;
CREATE POLICY "Users can delete own collections"
  ON collections FOR DELETE
  USING (auth.uid() = user_id);

-- Reviews policies
DROP POLICY IF EXISTS "Reviews are viewable by everyone" ON reviews;
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert own reviews" ON reviews;
CREATE POLICY "Users can insert own reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own reviews" ON reviews;
CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own reviews" ON reviews;
CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  USING (auth.uid() = user_id);

-- Follows policies
DROP POLICY IF EXISTS "Users can view who they follow" ON follows;
CREATE POLICY "Users can view who they follow"
  ON follows FOR SELECT
  USING (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Users can view their followers" ON follows;
CREATE POLICY "Users can view their followers"
  ON follows FOR SELECT
  USING (auth.uid() = following_id);

DROP POLICY IF EXISTS "Users can follow others" ON follows;
CREATE POLICY "Users can follow others"
  ON follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Users can unfollow others" ON follows;
CREATE POLICY "Users can unfollow others"
  ON follows FOR DELETE
  USING (auth.uid() = follower_id);
```

**Expected Result:** `Success. No rows returned`

---

### Step 7: Create Storage Bucket (Run this last)

**Important:** This step must be done in the Supabase Dashboard UI, not SQL Editor!

1. Go to **Storage** in the left sidebar
2. Click **"New bucket"**
3. Name: `bottle-images`
4. **Make it Public:** Toggle "Public bucket" to ON
5. Click **"Create bucket"**

Then run this SQL to set up storage policies:

```sql
-- Storage policies for bottle-images bucket
DROP POLICY IF EXISTS "Users can upload their own bottle images" ON storage.objects;
CREATE POLICY "Users can upload their own bottle images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can view all bottle images" ON storage.objects;
CREATE POLICY "Users can view all bottle images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'bottle-images');

DROP POLICY IF EXISTS "Users can update their own bottle images" ON storage.objects;
CREATE POLICY "Users can update their own bottle images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete their own bottle images" ON storage.objects;
CREATE POLICY "Users can delete their own bottle images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'bottle-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

**Expected Result:** `Success. No rows returned`

---

## Verification Checklist

After running all steps, verify your setup:

- [ ] Go to "Table Editor" - you should see 6 tables:
  - profiles
  - bottles
  - collections
  - collection_bottles
  - reviews
  - follows

- [ ] Go to "Storage" - you should see 1 bucket:
  - bottle-images (Public)

- [ ] Go to "Authentication" > "Policies" - you should see RLS policies for all tables

- [ ] Try signing up in your app - it should create a profile automatically

---

## Still Having Issues?

Tell me:
1. **Which step failed?** (Step 1, 2, 3, etc.)
2. **Exact error message** (copy/paste the full error)
3. **Screenshot of the error** (if possible)

I'll help you fix it!
