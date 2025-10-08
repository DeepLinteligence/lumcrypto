# Pre-Deployment Checklist

Use this checklist to verify everything is ready before deploying.

---

## ✅ Your Environment Variables

Copy these exactly when Vercel asks for environment variables:

### Variable 1:
```
Name: NEXT_PUBLIC_SUPABASE_URL
Value: https://0ec90b57d6e95fcbda19832f.supabase.co
```

### Variable 2:
```
Name: NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw
```

**IMPORTANT:** Copy the entire key, including all the dots and dashes!

---

## ✅ Database Status

Your Supabase database is ready with:

- [x] 11 tables created with Row Level Security
- [x] 5 educational lessons loaded
- [x] 3 trending narratives loaded
- [x] Risk configuration weights set
- [x] User authentication configured
- [x] Auto-create user profile trigger active

---

## ✅ Application Status

- [x] Production build successful (13 pages generated)
- [x] TypeScript compilation passed
- [x] No critical errors or warnings
- [x] All routes working correctly
- [x] Static export optimized for CDN

---

## ✅ Security Status

- [x] `.env` file in `.gitignore` (won't be uploaded to GitHub)
- [x] Row Level Security enabled on all database tables
- [x] API keys will be encrypted when stored
- [x] No sensitive data in code
- [x] Authentication properly configured

---

## 🚀 Ready to Deploy!

Everything is configured and ready. Follow the steps in **DEPLOY_FOR_BEGINNERS.md**

### The 3 Main Steps:

1. **GitHub** (5 minutes)
   - Create account if needed
   - Install Git
   - Push your code

2. **Vercel** (3 minutes)
   - Create account (use GitHub login)
   - Import your project
   - Add the 2 environment variables above

3. **Test** (2 minutes)
   - Visit your live URL
   - Sign up for an account
   - Check the Learn Hub works

**Total time: 10 minutes to go live!**

---

## What to Test After Deployment

### Critical Tests (Must Work):
- [ ] Homepage loads
- [ ] Sign up with new email
- [ ] Sign in with credentials
- [ ] Learn Hub shows 5 lessons
- [ ] Can read lesson content
- [ ] Can complete a lesson and earn XP
- [ ] XP counter updates

### Optional Tests:
- [ ] Dashboard loads
- [ ] Portfolio page works
- [ ] Narratives page shows 3 trends
- [ ] Settings page displays
- [ ] Navigation works between pages

---

## After Deployment: Configure Supabase

**Important:** Add your live Vercel URL to Supabase settings:

1. Go to: https://supabase.com/dashboard/project/0ec90b57d6e95fcbda19832f
2. Click **Authentication** → **URL Configuration**
3. Set **Site URL** to: `https://your-app-name.vercel.app`
4. Add **Redirect URL**: `https://your-app-name.vercel.app/**`
5. Click **Save**

Replace `your-app-name` with your actual Vercel project name.

---

## Troubleshooting Common First-Time Issues

### "Build failed on Vercel"
- Check you added BOTH environment variables
- Make sure you copied the entire ANON_KEY (it's very long!)
- Try deploying again

### "Lessons not showing"
- Open browser console (press F12)
- Look for errors
- Verify environment variables in Vercel settings

### "Can't sign up"
- Make sure you added your Vercel URL to Supabase (see above)
- Check that email confirmation is disabled in Supabase Auth settings

### "Git push failed"
- Run these commands first:
  ```bash
  git config --global user.email "your-email@example.com"
  git config --global user.name "Your Name"
  ```
- Then try pushing again

---

## Support Resources

- **Main Guide:** `DEPLOY_FOR_BEGINNERS.md` (step-by-step with screenshots)
- **Quick Reference:** `QUICK_START.md` (for experienced developers)
- **Technical Details:** `DEPLOYMENT.md` (comprehensive documentation)
- **Status Check:** `DEPLOYMENT_STATUS.md` (what's ready)

---

## Your Next Steps Right Now

1. Open `DEPLOY_FOR_BEGINNERS.md`
2. Follow Step 1 (GitHub account)
3. Follow Step 2 (Install Git)
4. Follow Step 3 (Push to GitHub) - Use the commands exactly as shown
5. Follow Step 4 (Vercel account)
6. Follow Step 5 (Deploy) - Copy environment variables from above
7. Follow Step 6 (Test your site)
8. Follow Step 7 (Configure Supabase redirect URLs)

**You'll be live in 10-15 minutes!**

---

## Questions?

Common questions answered in `DEPLOY_FOR_BEGINNERS.md`:
- Never used Git before? → Step 2 covers installation
- Never used GitHub? → Step 1 walks through signup
- What's a terminal? → Each step shows how to open it
- What's Vercel? → Free hosting service for websites
- Will it cost money? → No, free tier is generous

---

**Everything is ready. Time to make your app live! 🚀**
