# Supabase Setup Guide

## Phase 1: Foundation Setup - COMPLETED ✅

The following files have been created and configured:

### Files Created
- `.env.local` - Environment variables (you need to fill in your credentials)
- `supabase-schema.sql` - Complete database schema
- `lib/supabase/client.ts` - Browser client for client components
- `lib/supabase/server.ts` - Server client for server components
- `lib/supabase/database.types.ts` - TypeScript types for database
- `lib/types.ts` - Updated with social feature types

### Packages Installed
- `@supabase/supabase-js` - Core Supabase client
- `@supabase/ssr` - Server-side rendering helpers for Next.js

---

## Next Steps: Create and Configure Your Supabase Project

### Step 1: Create Supabase Account & Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" and sign up (it's free!)
3. Click "New Project"
4. Fill in:
   - **Project name**: `spirit-tracker` (or whatever you like)
   - **Database password**: Choose a strong password (save it somewhere!)
   - **Region**: Choose closest to you (e.g., `us-east-1`)
5. Click "Create new project"
6. Wait 1-2 minutes for your project to be provisioned

### Step 2: Run the Database Schema

1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Open the `supabase-schema.sql` file in this directory
4. Copy the **entire contents** and paste into the SQL Editor
5. Click **"Run"** (or press Cmd/Ctrl + Enter)
6. You should see: `Success. No rows returned`

This creates:
- All tables (profiles, bottles, collections, reviews, follows)
- All Row Level Security (RLS) policies
- Storage bucket for bottle images
- Helpful views and functions

### Step 3: Get Your API Credentials

1. In Supabase dashboard, click **"Settings"** (gear icon) in the left sidebar
2. Click **"API"** under Project Settings
3. You'll see two important values:

   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: Long string starting with `eyJhbG...`

### Step 4: Update Your .env.local File

1. Open `.env.local` in your project
2. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Save the file

⚠️ **IMPORTANT**: Never commit `.env.local` to git! It's already in `.gitignore`.

### Step 5: Verify Setup

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

You should see the app running (it will still use localStorage for now - we'll migrate in Phase 3).

---

## Troubleshooting

### "Invalid API key" error
- Double-check you copied the **anon public** key (not the service role key!)
- Make sure there are no extra spaces or quotes around the values in `.env.local`
- Restart your dev server after changing `.env.local`

### "Table does not exist" error
- Make sure you ran the entire `supabase-schema.sql` file
- Check the SQL Editor for any error messages
- Verify tables exist: Go to "Table Editor" in Supabase dashboard

### "Policy violation" or "Permission denied" errors
- RLS policies might not be set up correctly
- Re-run the schema SQL file (it's safe to run multiple times)
- Check "Authentication" > "Policies" in Supabase dashboard

### Still having issues?
- Check Supabase logs: Dashboard > "Logs" > "Postgres Logs"
- Verify your project is active (not paused due to inactivity)
- Try creating a new query in SQL Editor: `SELECT * FROM profiles LIMIT 1;`

---

## What's Next?

Once your Supabase project is set up and verified:

**Phase 2: Authentication System** - We'll build login/signup forms and auth context

You're ready to proceed when:
- ✅ `.env.local` has your Supabase credentials
- ✅ Database schema is loaded (check Table Editor in dashboard)
- ✅ Dev server runs without errors
- ✅ No console errors about Supabase connection

---

## Useful Supabase Dashboard Links

- **Table Editor**: View and manually edit your data
- **SQL Editor**: Run custom SQL queries
- **Authentication**: View users, configure auth settings
- **Storage**: View uploaded bottle images
- **Logs**: Debug errors and see what's happening
- **API Docs**: Auto-generated API documentation for your schema

---

## Cost Information

**Free Tier** (what you're using):
- 500MB database storage
- 1GB file storage
- 50,000 monthly active users
- Unlimited API requests
- **Cost: $0/month**

This is more than enough to get started and build your entire app!

**Pro Tier** ($25/month):
- 8GB database storage
- 100GB file storage
- 100,000 monthly active users
- All free tier features
- Email support

You won't need Pro tier unless you have hundreds of users or thousands of bottles.

---

Good luck! 🥃
