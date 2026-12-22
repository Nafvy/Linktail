# GROWTail Member Profile

Next.js + Supabase member profile platform.

## Setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel environment variables.
4. Deploy the repository to Vercel.

## Routes
- `/` — landing page
- `/login` — member login
- `/dashboard` — member profile and link editor
- `/profile/[username]` — public profile

Create member accounts in Supabase Authentication, then insert a matching row in `public.profiles` using the auth user's UUID. The admin management interface is the next build phase. Never expose the Supabase service-role key in browser code.
