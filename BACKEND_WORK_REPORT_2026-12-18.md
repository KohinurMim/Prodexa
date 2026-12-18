# Prodexa Backend Work Report

**Date:** December 18, 2026  
**Scope:** Supabase-backed project management and project-specific Kanban tasks

## Summary

Project data was moved from browser-only storage to Supabase Postgres. Project boards no longer begin with sample task cards. Users with editing access can create tasks under To Do, In Progress, or Review, and move tasks between those columns. Supabase Row Level Security (RLS) controls access.

## Libraries and services used

- **React 19** (`react`, `react-dom`): page components, state, and effects.
- **React Router 7** (`react-router-dom`): project detail route and `projectId` parameter.
- **Supabase JavaScript client** (`@supabase/supabase-js`): authenticated Postgres queries through Supabase PostgREST.
- **Lucide React** (`lucide-react`): UI icons.
- **Supabase Postgres and RLS**: tables, constraints, triggers, grants, and row access policies.

There is no separate API server for these features. The browser uses the Supabase client, and the database enforces authorization. The frontend uses the public/publishable key with the signed-in user's session; it does not use a `service_role` key.

## Files and responsibilities

| File | Responsibility |
| --- | --- |
| `src/lib/supabase.js` | Creates the Supabase client from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; `requireSupabase()` gives callers the configured client or an explicit configuration error. |
| `src/services/prodexaApi.js` | Supabase data-access functions, project/task field mapping, and role helper. |
| `src/pages/Projects.jsx` | Loads projects and handles project create, edit, delete, loading, confirmation, and errors. |
| `src/pages/ProjectDetails.jsx` | Loads a selected project and its tasks; provides task creation and Kanban movement. |
| `supabase/migrations/20261218000000_projects.sql` | Creates `public.projects`, update trigger, role helper, RLS policies, and table grants. |
| `supabase/migrations/20261219000000_project_tasks.sql` | Creates `public.project_tasks`, index, update trigger, RLS policies, and table grants. |
| `README.md` | Setup instructions and the documented backend status. |

### Data-access functions

In `src/services/prodexaApi.js`:

- `getProjects()` — fetches projects ordered by creation time.
- `getProject(projectId)` — fetches one project for its detail page.
- `createProject(project)` — inserts a project and returns the inserted row.
- `updateProject(projectId, project)` — updates a project and returns the saved row.
- `deleteProject(projectId)` — deletes the project; related tasks are set to cascade-delete by the foreign key.
- `getProjectTasks(projectId)` — fetches tasks for one project in creation order.
- `createProjectTask(projectId, task)` — inserts a task with its project, title, priority, and initial board column.
- `updateProjectTask(taskId, updates)` — saves a Kanban column move.
- `canEditWorkspace(role)` — allows Admin, Project Manager, and Member roles to edit.
- `mapProject()` / `toDatabaseProject()` — translate between database snake_case fields and the UI's camelCase fields.
- `mapProjectTask()` — translates the database task `status` into the UI's `column`.

## How project CRUD works

1. The Projects page calls `getProjects()` in a React effect.
2. The service calls Supabase `.from('projects').select(...)`; returned rows are mapped into the UI format.
3. Creating or editing submits the form to `createProject()` or `updateProject()`.
4. The service awaits the database response. The UI updates only after success and shows an error if the request fails.
5. Deleting asks for confirmation, calls `deleteProject()`, and removes the project from the visible list after success.
6. Opening a project uses the route's `projectId` and calls `getProject(projectId)`.

## How project tasks work

1. `ProjectDetails.jsx` requests the project and its task rows separately when `projectId` changes.
2. Task state starts as an empty array; the project detail board no longer imports or seeds `defaultKanbanTasks`.
3. **Add Task** sends the title, priority, and selected column to `createProjectTask()`.
4. The service inserts a row into `public.project_tasks`; the returned row appears in the relevant board column.
5. Moving a task calls `updateProjectTask()` and stores the destination column in the database.
6. On a later visit or refresh, `getProjectTasks()` reloads the same saved rows.
7. Task loading and database errors are displayed on the project detail page.

## Database and authorization

`public.projects` stores project metadata. `public.project_tasks` stores task title, priority, board status, project ID, creator, and timestamps. Its `project_id` foreign key uses `ON DELETE CASCADE`.

Both tables enable RLS. Signed-in users can read projects and their tasks. Admins, Project Managers, and Members can create/update projects and tasks; project deletion is controlled by its delete policy. Anonymous access is revoked. The task migration relies on helper functions installed by the projects migration, so apply migrations in order:

1. `supabase/migrations/20261216000000_auth_profiles.sql`
2. `supabase/migrations/20261218000000_projects.sql`
3. `supabase/migrations/20261219000000_project_tasks.sql`

The project table was confirmed present in Supabase. The task migration is available as a local SQL file and must also be run in the Supabase SQL Editor (or through the Supabase CLI) before project task loading/creation will work against the hosted database.

## Validation and remaining scope

- `npm.cmd run build` passed after the project-task changes.
- `npm.cmd run lint` passed with pre-existing warnings in `src/layouts/AppShell.jsx` and `src/contexts/AuthContext.jsx`.
- The standalone Tasks page, dashboard analytics, calendar events, and team members still use sample/in-memory data; those were not connected as part of this work.
