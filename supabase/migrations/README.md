# Database Migrations

## How to Apply Migrations

### Via Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the contents of the migration file (`20260124_create_posts_table.sql`)
5. Paste into the SQL editor
6. Click **Run** to execute the migration

### Migration Files

- `20260124_create_posts_table.sql` - Creates the posts table for user text posts in the activity feed

## Verification

After running the migration, verify it was successful:

```sql
-- Check if posts table exists
SELECT * FROM posts LIMIT 1;

-- Verify RLS policies are enabled
SELECT tablename, policyname FROM pg_policies WHERE tablename = 'posts';
```

## Rollback

If you need to rollback this migration:

```sql
-- Drop policies
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON posts;
DROP POLICY IF EXISTS "Users can insert own posts" ON posts;
DROP POLICY IF EXISTS "Users can update own posts" ON posts;
DROP POLICY IF EXISTS "Users can delete own posts" ON posts;

-- Drop table
DROP TABLE IF EXISTS posts;
```
