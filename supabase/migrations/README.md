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
- `20260126_create_bottle_templates_table.sql` - Creates the bottle_templates table for searchable spirits database
- `20260126_seed_bottle_templates.sql` - Seeds 50+ popular bottles into the templates database
- `20260126_seed_additional_bottle_templates.sql` - Adds 95+ more bottles across all categories (150+ total)
- `20260126_add_admin_rls_policies.sql` - Adds RLS policies to allow authenticated users to manage bottle templates via admin interface

## Verification

After running the migrations, verify they were successful:

### Posts Table
```sql
-- Check if posts table exists
SELECT * FROM posts LIMIT 1;

-- Verify RLS policies are enabled
SELECT tablename, policyname FROM pg_policies WHERE tablename = 'posts';
```

### Bottle Templates
```sql
-- Check if bottle_templates table exists and has data
SELECT COUNT(*) FROM bottle_templates;

-- Test full-text search
SELECT name, distillery, alcohol_type, proof
FROM bottle_templates
WHERE search_vector @@ to_tsquery('english', 'buffalo');

-- Verify RLS policies are enabled
SELECT tablename, policyname FROM pg_policies WHERE tablename = 'bottle_templates';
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
