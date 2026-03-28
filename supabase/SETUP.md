# Supabase Reset + Fresh Setup

This project is now wired to a single bootstrap SQL file:

- `supabase/01_bootstrap.sql`

## 1. Create a New Supabase Project

1. Go to Supabase Dashboard and create a new project.
2. In project settings, copy:
   - `Project URL`
   - `anon public key`
3. Put those values in `.env.local`:

```env
VITE_SUPABASE_URL=YOUR_NEW_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_NEW_ANON_KEY
```

## 2. Run Database Bootstrap

1. Open SQL Editor in Supabase.
2. Paste and run `supabase/01_bootstrap.sql`.
3. Confirm tables exist in Table Editor:
   - `members`
   - `contact_inquiries`
   - `announcements`
   - `repertoire`
   - `events`
   - `rehearsals`
   - `albums`
   - `gallery`
   - `attendance`
   - `site_settings`

## 3. Create First Admin User (Auth Only)

Authentication is handled only by Supabase Auth.

1. In Supabase Auth -> Users, create a user with email/password.
2. Login with that user in the app.

Note: The `members` table is used for choir-member registry content (public/admin data), not for authentication itself.

## 4. Validate Quickly

1. Start app and login with the created admin user.
2. Check:
   - Public pages load news/events/gallery.
   - Join form inserts pending `members` row.
   - Contact form inserts `contact_inquiries` row.

- Admin can create news/events/gallery uploads/library items.

## 5. Important Security Note

Your current `.env.local` in this workspace contains real Supabase credentials from another project.

After moving to a fresh project, replace those keys with new values to avoid cross-project writes.

## 6. Make Deployed Website Use New Database

Changing `.env.local` only affects local development. For the deployed site, update environment variables in your hosting provider.

For Vercel:

1. Open your Vercel project dashboard.
2. Go to Settings -> Environment Variables.
3. Set these variables for `Production` (and optionally `Preview`):

```env
VITE_SUPABASE_URL=YOUR_NEW_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_NEW_ANON_KEY
```

4. Save changes.
5. Redeploy the latest commit (Deployments -> Redeploy, or push a new commit).

Verification:

1. Open deployed site.
2. Sign in and confirm data is read from the new Supabase project.
3. Submit a test item (for example, contact form) and confirm it appears in the new project.
