# Deploying Bugloom to Vercel & Supabase

## 1. Supabase Setup (Database, Auth & Storage)

1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** and run the migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_source_maps_and_audit.sql`
3. In **Authentication → URL Configuration**:
   - Set **Site URL** to your Vercel domain (e.g. `https://bugloom.vercel.app`).
   - Add Redirect URL: `https://bugloom.vercel.app/api/auth/callback`.
4. Copy your project keys from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose in `NEXT_PUBLIC_*`)

## 2. Vercel Deployment

1. Import `abdulwahabXD/Bugloom` in the [Vercel Dashboard](https://vercel.com/new).
2. Configure the project build settings:
   - **Root Directory:** `apps/web` (or run from repo root with `npm run build` and output `apps/web/.next`).
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
3. Add Environment Variables in Vercel:
   - `NEXT_PUBLIC_APP_URL` = `https://your-app.vercel.app`
   - `BUGLOOM_STORAGE_MODE` = `supabase`
   - `BUGLOOM_SESSION_SECRET` = `<32+ char random secret>`
   - `NEXT_PUBLIC_SUPABASE_URL` = `<your-supabase-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `<your-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your-service-role-key>`
4. Deploy and verify `/api/health` returns `{"ok": true}`.
