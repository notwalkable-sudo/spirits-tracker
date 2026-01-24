# Spirit Tracker - Deployment Guide

## Deploying to Vercel

This guide will help you deploy your Spirit Tracker application to production using Vercel.

---

## Prerequisites

Before deploying, ensure:

- [x] All features tested and working locally
- [x] All SQL fixes applied in Supabase
- [x] Supabase project is set up and configured
- [x] Code committed to a Git repository (GitHub, GitLab, or Bitbucket)

---

## Step 1: Prepare Your Repository

### 1.1 Initialize Git (if not already done)

```bash
cd /Users/scottmorris/spirits-tracker
git init
git add .
git commit -m "Initial commit - Spirit Tracker v1.0"
```

### 1.2 Create GitHub Repository

1. Go to https://github.com/new
2. Create a new repository (e.g., "spirit-tracker")
3. Don't initialize with README (you already have code)
4. Copy the remote URL

### 1.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/spirit-tracker.git
git branch -M main
git push -u origin main
```

---

## Step 2: Create Vercel Account

1. Go to https://vercel.com
2. Click "Sign Up"
3. Sign up with GitHub (recommended for easy deployment)
4. Authorize Vercel to access your repositories

---

## Step 3: Deploy to Vercel

### 3.1 Import Your Project

1. On Vercel dashboard, click "Add New..." → "Project"
2. Import your GitHub repository
3. Select "spirit-tracker" repository
4. Click "Import"

### 3.2 Configure Project Settings

**Framework Preset**: Next.js (should auto-detect)

**Root Directory**: `./` (default)

**Build Command**: `npm run build` (default)

**Output Directory**: `.next` (default)

### 3.3 Add Environment Variables

Click "Environment Variables" and add:

| Name | Value | Source |
|------|-------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | Supabase Dashboard → Settings → API |

**Important**: These must be the exact same values from your `.env.local` file.

### 3.4 Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Vercel will provide a URL (e.g., `spirit-tracker.vercel.app`)

---

## Step 4: Verify Production Deployment

### 4.1 Test Core Features

Visit your deployed URL and test:

- [ ] Login/Sign up works
- [ ] Can add a bottle
- [ ] Can create a collection
- [ ] Can follow a user
- [ ] Can write a review
- [ ] Images upload correctly
- [ ] Navigation works

### 4.2 Check for Errors

1. Open browser console (F12)
2. Look for any red errors
3. Check Network tab for failed requests
4. Verify Supabase connection works

---

## Step 5: Configure Custom Domain (Optional)

### 5.1 Add Custom Domain in Vercel

1. Go to your project in Vercel
2. Click "Settings" → "Domains"
3. Add your custom domain (e.g., `spirittracker.com`)
4. Follow Vercel's DNS configuration instructions

### 5.2 Update DNS Records

Add these records at your domain provider:

**For root domain**:
- Type: A
- Name: @
- Value: `76.76.21.21`

**For www subdomain**:
- Type: CNAME
- Name: www
- Value: `cname.vercel-dns.com`

Wait 24-48 hours for DNS propagation.

---

## Step 6: Set Up Continuous Deployment

Vercel automatically sets up continuous deployment:

1. Push changes to GitHub: `git push`
2. Vercel automatically rebuilds and deploys
3. Production URL updates automatically
4. View deployment logs in Vercel dashboard

### Preview Deployments

- Each branch gets a preview URL
- Pull requests get automatic preview deployments
- Test changes before merging to main

---

## Troubleshooting

### Build Fails

**Error**: `Module not found`
- **Fix**: Ensure all dependencies in `package.json`
- Run `npm install` locally to verify

**Error**: `Environment variable not found`
- **Fix**: Add missing variables in Vercel dashboard
- Redeploy after adding variables

### Supabase Connection Issues

**Error**: `Invalid supabaseUrl`
- **Fix**: Verify environment variables are correct
- Ensure they start with `NEXT_PUBLIC_`

**Error**: `Row Level Security policy violation`
- **Fix**: Run all SQL fixes from the project:
  - `FIX_PROFILE_CREATION.sql`
  - `SIMPLE_FIX_COLLECTION_BOTTLES.sql`
  - `FIX_REVIEWS_RLS.sql`
  - `FIX_BOTTLES_VIEW_POLICY.sql`

### Images Not Loading

**Error**: Images work locally but not in production
- **Fix**: Verify Supabase storage bucket is public
- Check CORS settings in Supabase
- Verify storage policies allow public read access

---

## Performance Optimization

### Enable Caching

Vercel automatically caches:
- Static assets (images, CSS, JS)
- API responses (with proper headers)
- Page renders (ISR - Incremental Static Regeneration)

### Image Optimization

Vercel optimizes images automatically:
- Automatic format conversion (WebP)
- Lazy loading
- Responsive images

### Monitor Performance

1. Go to Vercel Dashboard → Analytics
2. View page load times
3. Monitor API response times
4. Track user metrics

---

## Security Best Practices

### Environment Variables

- ✅ Never commit `.env.local` to Git
- ✅ Use Vercel's environment variable system
- ✅ Rotate keys if accidentally exposed
- ✅ Use different keys for development/production

### Supabase Security

- ✅ Enable Row Level Security (RLS) on all tables
- ✅ Use Supabase's built-in auth
- ✅ Never expose service role key
- ✅ Review and test RLS policies

### HTTPS

- ✅ Vercel provides free SSL certificates
- ✅ Automatic HTTPS redirect
- ✅ Secure headers enabled by default

---

## Monitoring & Maintenance

### Vercel Analytics

1. Enable Web Analytics in Vercel dashboard
2. Monitor:
   - Page views
   - User sessions
   - Performance metrics
   - Error rates

### Supabase Monitoring

1. Go to Supabase Dashboard → Database
2. Monitor:
   - Database size
   - API requests
   - Active connections
   - Query performance

### Logs

**Vercel Logs**:
- Vercel Dashboard → Project → Logs
- View runtime logs
- Debug production errors

**Supabase Logs**:
- Supabase Dashboard → Logs
- View database queries
- Monitor authentication events

---

## Backup Strategy

### Database Backups

Supabase automatically backs up your database:
- Daily backups (free tier)
- Point-in-time recovery (paid tier)
- Manual backups available

### Export Data

```sql
-- Export bottles
SELECT * FROM bottles;

-- Export collections
SELECT * FROM collections;

-- Export reviews
SELECT * FROM reviews;
```

Save exports periodically for safety.

---

## Scaling Considerations

### Free Tier Limits

**Vercel Free**:
- 100 GB bandwidth/month
- Unlimited deployments
- Automatic SSL

**Supabase Free**:
- 500 MB database
- 1 GB storage
- 50K monthly active users

### When to Upgrade

Upgrade when you hit:
- 500 MB database size → Supabase Pro ($25/month)
- 100 GB bandwidth → Vercel Pro ($20/month)
- Need analytics → Enable paid features

---

## Post-Deployment Checklist

- [ ] Production URL works
- [ ] All features tested in production
- [ ] No console errors
- [ ] Images load correctly
- [ ] Supabase connection works
- [ ] Authentication works
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active
- [ ] Analytics enabled
- [ ] Monitoring set up
- [ ] Team notified of launch

---

## Support Resources

**Vercel**:
- Documentation: https://vercel.com/docs
- Support: https://vercel.com/support
- Discord: https://vercel.com/discord

**Supabase**:
- Documentation: https://supabase.com/docs
- Support: https://supabase.com/support
- Discord: https://discord.supabase.com

**Next.js**:
- Documentation: https://nextjs.org/docs
- GitHub: https://github.com/vercel/next.js

---

## Congratulations! 🎉

Your Spirit Tracker application is now live and accessible to the world!

**Next Steps**:
- Share your URL with friends
- Gather user feedback
- Plan future enhancements
- Monitor usage and performance

---

## Future Enhancements (Ideas)

- Email notifications for new followers
- Export collection to PDF
- Wishlist feature
- Price tracking over time
- Tasting notes with flavor profiles
- Barcode scanner for quick adds
- Social sharing (Twitter, Facebook)
- Recommendations based on ratings
- Mobile app (React Native)
