# Prodexa
A privacy-first project and productivity tracking system.

## Supabase authentication

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project. Use the anon/publishable key only; never put a `service_role` key in this frontend.
2. Apply [`supabase/migrations/20261216000000_auth_profiles.sql`](./supabase/migrations/20261216000000_auth_profiles.sql) in the Supabase SQL Editor or with the Supabase CLI.
3. Configure the Supabase Auth site URL and redirect allowlist for your local app (for example, `http://127.0.0.1:5173/**`). Enable Google or GitHub providers in Supabase if you want to use those sign-in buttons.
4. Sign up with the account that should administer the workspace. Promote that account once from the Supabase SQL Editor:

   ```sql
   update public.profiles
   set role = 'Admin'
   where email = 'admin@example.com';
   ```

5. Restart the Vite dev server after changing `.env.local`.

New users receive the `Member` role from the database. The migration also creates profiles for accounts that already existed before it was applied. The profile table's row-level security policies restrict profile access, and database triggers prevent users from changing their own role or email. The Admin route is also role-gated in the UI; the database policies remain the authorization boundary.
