# 🚀 DEPLOYMENT INSTRUCTIONS

## ⚠️ CRITICAL: Your Live Site is NOT Updated

The changes I made are only in this local development environment. The live site at `https://cryptosafe-s1uj.vercel.app` is still showing the old code.

## 📦 What Was Changed

### Files Modified:
1. `/app/auth/signin/page.tsx` - Fixed redirect after sign in
2. `/app/auth/signup/page.tsx` - Fixed redirect after sign up
3. `/app/dashboard/page.tsx` - Added live price updates and real P&L
4. `/app/portfolio/page.tsx` - Fixed CoinGecko price mapping
5. `/app/narratives/page.tsx` - Added live token prices
6. `/app/settings/page.tsx` - Added working upgrade buttons
7. `/components/dashboard-layout.tsx` - Removed duplicate learn link
8. `/lib/coingecko-mapping.ts` - NEW FILE with correct coin ID mapping

### Files Removed:
- `/app/learn/page.tsx` - DELETED (duplicate of academy)

### Database Changes Applied:
- Added demo holdings for all existing users
- Created trigger to auto-add holdings for new users
- Populated narratives table with 6 trending themes

## 🔧 HOW TO DEPLOY

### Option 1: Via Git (Recommended)

1. **Initialize Git** (if not already done):
```bash
cd /path/to/your/project
git init
git add .
git commit -m "Fix: Add live data, accurate prices, and working features"
```

2. **Push to GitHub/GitLab**:
```bash
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main
```

3. **Vercel will auto-deploy** (takes 2-3 minutes)

### Option 2: Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

### Option 3: Manual Upload

1. Go to Vercel Dashboard
2. Import your project
3. Upload all files
4. Deploy

## ✅ AFTER DEPLOYMENT - VERIFY

Visit these URLs to confirm everything works:

1. **Test DB Connection**: `https://your-site.vercel.app/test-db`
   - Should show users, portfolios, holdings, narratives

2. **Sign In**: `https://your-site.vercel.app/auth/signin`
   - Should auto-redirect to dashboard after login

3. **Dashboard**: `https://your-site.vercel.app/dashboard`
   - Should show BTC, ETH, SOL holdings
   - Should display ~$30k portfolio value
   - Prices should match Binance/Coinbase

4. **Portfolio**: `https://your-site.vercel.app/portfolio`
   - Should show 3 assets with live prices
   - Click "Update Prices" button

5. **Narratives**: `https://your-site.vercel.app/narratives`
   - Should show 6 trending narratives
   - Each with live token price changes

6. **Academy**: `https://your-site.vercel.app/academy`
   - Should show 15 lessons

## 🐛 IF STILL NOT WORKING AFTER DEPLOYMENT

### Check 1: Environment Variables on Vercel
Make sure these are set in Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Check 2: Build Logs
Look for errors in Vercel deployment logs

### Check 3: Clear Browser Cache
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Or open in incognito/private window

### Check 4: Verify Database
Run the test page: `/test-db`

## 📊 Expected Data in Database

```sql
-- Users should have holdings
SELECT
  u.email,
  COUNT(h.id) as holdings,
  p.total_value_usd
FROM users u
JOIN portfolios p ON p.user_id = u.id
LEFT JOIN holdings h ON h.portfolio_id = p.id
GROUP BY u.email, p.total_value_usd;

-- Expected result:
-- All users have 3 holdings (BTC, ETH, SOL)
-- Portfolio values around $29,750-$30,000
```

## 🔑 KEY POINTS

1. **Database is already updated** - holdings exist, narratives populated
2. **Code changes are local only** - need to deploy to Vercel
3. **Test page available** - use `/test-db` to verify connection
4. **After deployment** - wait 2-3 minutes, then hard refresh browser

## 🆘 STILL HAVING ISSUES?

If after deploying you still see static/empty data:

1. Check `/test-db` page - does it show data?
   - YES → Frontend code issue
   - NO → Database connection issue (check env vars)

2. Check browser console (F12) for errors

3. Check Vercel function logs for API errors

4. Verify user is logged in (check auth state)
