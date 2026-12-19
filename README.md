# Prodexa

Prodexa is a privacy-first project and productivity tracking web app built with React and Vite. Its workspace includes a dashboard, project tracking, tasks, calendar, team, reports, profile, and settings pages. An Admin Panel lets workspace administrators view users and manage their roles.

## Features

- Email/password registration and sign-in, OAuth sign-in, and password reset through Supabase Auth.
- Workspace profiles with role-based access for Admin, Project Manager, Member, and Client/Viewer.
- Project list and detail views with project data saved in the browser's local storage.
- Dashboard, tasks, calendar, team, reports, profile, and settings views.
- Protected routes, with the Admin Panel restricted to users whose profile role is `Admin`.

### Data and backend status

Supabase provides authentication, workspace profiles, user/role management, project member assignments, and task comments. Assignment records and comments use IDs from browser-local project/task data; project and task details themselves remain local/in-memory. Assigned project members can view and add task comments, while only comment authors can delete their own comments through `src/services/taskComments.js`. Tasks, calendar events, and the workspace Team page continue to use sample data.

## Tech stack

- React 19 and React Router
- Vite
- Tailwind CSS
- Supabase Auth and Postgres profiles
- Recharts and Lucide icons

## Run locally

1. Install [Node.js](https://nodejs.org/) and clone this repository.
2. Install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env.local` and set your Supabase project URL and anon/publishable key:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

   In PowerShell, you can copy the template with `Copy-Item .env.example .env.local`.

4. Apply [`supabase/migrations/20261216000000_auth_profiles.sql`](./supabase/migrations/20261216000000_auth_profiles.sql), [`supabase/migrations/20261218000000_project_member_assignments.sql`](./supabase/migrations/20261218000000_project_member_assignments.sql), [`supabase/migrations/20261218000100_project_member_candidates.sql`](./supabase/migrations/20261218000100_project_member_candidates.sql), [`supabase/migrations/20261218000200_repair_project_team_rpcs.sql`](./supabase/migrations/20261218000200_repair_project_team_rpcs.sql), and [`supabase/migrations/20261218000300_task_comments.sql`](./supabase/migrations/20261218000300_task_comments.sql) in the Supabase SQL Editor or with the Supabase CLI.
5. In Supabase Auth settings, configure the local site URL and redirect allowlist (for example, `http://127.0.0.1:5173/**`). Enable Google or GitHub providers if you want to use those sign-in options.
6. Start the development server:

   ```sh
   npm run dev
   ```

   Vite prints the local URL when the server starts.

Never put a Supabase `service_role` key in this frontend or commit real credentials. `.env.local` is excluded by `.gitignore`; share configuration through a secure channel.

## Set up the first administrator

New users receive the `Member` role by default. After signing up with the account that should administer the workspace, promote it once in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'Admin'
where email = 'admin@example.com';
```

Confirm the role is `Admin`, then refresh or sign in again. The database row-level security policies and triggers protect profile access and role changes; the UI route check is not the security boundary.

## Project structure

```text
.
├── public/                 Static files served as-is
├── src/
│   ├── assets/             Images and other imported assets
│   ├── contexts/           Shared React contexts, including authentication
│   ├── data/               Sample project data
│   ├── layouts/            Shared page layout and navigation
│   ├── lib/                Supabase client setup
│   ├── pages/              Dashboard, projects, tasks, calendar, team, reports,
│   │                       admin, profile, settings, and auth screens
│   ├── routes/             Protected-route and role checks
│   ├── services/           Browser-local project data helpers
│   ├── App.jsx             Application routes
│   ├── main.jsx            React entry point
│   └── index.css           Global styles
├── supabase/
│   └── migrations/         Database schema and auth/profile setup
├── .env.example            Safe environment-variable template
├── package.json            Dependencies and npm scripts
└── vite.config.js          Vite configuration
```

## Useful commands

```sh
npm run dev      # Start the development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```
