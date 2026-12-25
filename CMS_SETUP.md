# Plan Bē CMS Admin Panel — Setup & Deployment Guide

## 1. Environment Variables (`.env.local`)

Already configured locally (and gitignored via `.env*.local`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://lfksjrnaeqthpflffpgp.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # Server-side only — never expose in client code
```

Add these same variables in **Vercel / Hosting Project Settings → Environment Variables** before deploying.

## 2. Run the SQL Migration in Supabase

1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste the contents of [`supabase/migrations/001_cms_schema.sql`](supabase/migrations/001_cms_schema.sql).
3. Click **Run**.

This creates:
- Tables: `profiles`, `site_settings`, `homepage_content`, `about_content`, `team_members`, `services`, `projects`, `project_images`, `contact_enquiries`, `page_seo`
- Indexes & `updated_at` triggers
- Storage bucket: `cms-media` (public read, admin write)
- Row Level Security (RLS) policies on every table and storage bucket
- Default seed rows for `site_settings`, `homepage_content`, `about_content`, and `page_seo`

## 3. Create Your First Admin User

1. Go to **Supabase Dashboard → Authentication → Users → Add User**.
2. Enter your admin email and password (enable **Auto Confirm User**).
3. Run this SQL in the **SQL Editor** to grant admin access:

```sql
update public.profiles
set role = 'admin'
where email = 'YOUR_ADMIN_EMAIL@example.com';
```

4. Visit `/admin/login` and sign in.

## 4. Admin Routes

| Route | Purpose |
| --- | --- |
| `/admin/login` | Admin sign-in |
| `/admin/forgot-password` | Password reset request |
| `/admin` | Dashboard overview & KPIs |
| `/admin/homepage` | Hero, intro, CTA, featured selections |
| `/admin/about` | Studio intro, philosophy, vision, photo |
| `/admin/team` | Team members CRUD, photo upload, reorder |
| `/admin/services` | Services CRUD, draft/publish, reorder |
| `/admin/projects` | Projects CRUD, multi-image upload, cover selection, SEO |
| `/admin/gallery` | Gallery uploads, project linking, alt text |
| `/admin/enquiries` | Contact enquiries inbox & status workflow |
| `/admin/seo` | Page-level meta title, description, OG image |
| `/admin/settings` | Logo, favicon, contact info, social links, footer |

## 5. Security Notes

- Every `/admin/*` route (except login and forgot-password) is protected by `src/middleware.ts` verifying both Supabase Auth session **and** `profiles.role = 'admin'`.
- Row Level Security (RLS) enforces authorization at the PostgreSQL layer even if a client calls Supabase directly.
- Public users can submit contact enquiries (`POST /api/enquiries` or `INSERT` into `contact_enquiries`) but cannot read, update, or delete enquiries.
- Since a `service_role` key was shared during setup, consider rotating it in **Supabase → Project Settings → API** after setup.
