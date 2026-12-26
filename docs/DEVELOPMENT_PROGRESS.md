# PetePet — Development Progress

## Current Status

Web and Express are deployed on Vercel Hobby. Shared care records, mobile email callbacks and printable web IDs have been added. See MASTER_IMPLEMENTATION_STATUS.md for test boundaries.

---

## Phase 3 Completed Tasks

- [x] Created version-controlled SQL migration `supabase/migrations/20261225135500_create_profiles.sql` (`public.profiles` linked to `auth.users`, RLS enabled with own-row `SELECT`/`INSERT`/`UPDATE` policies, `handle_new_user()` trigger)
- [x] Added shared auth types (`UserProfile`, `AuthValidationResult`) in `@petepet/types` and shared route constants & form validators (`validateLoginInput`, `validateSignupInput`, `validatePasswordResetInput`, `isValidEmail`) in `@petepet/shared`
- [x] Added Supabase JWT auth verification middleware (`apps/server/src/middleware/auth.ts`) and protected `GET /api/me` endpoint (`apps/server/src/routes/me.ts`)
- [x] Implemented Web Supabase Auth (`@supabase/ssr` + `@supabase/supabase-js`):
  - Browser & server clients (`apps/web/src/lib/supabase/`), route-protection middleware (`apps/web/src/middleware.ts`), and OAuth/verification callback (`apps/web/src/app/auth/callback/route.ts`)
  - Funny interactive Login (`/login`), Signup (`/signup`), Forgot Password (`/forgot-password`), Reset Password (`/reset-password`), and Protected Pet-Registration Entry (`/pet-setup`)
  - Updated Account Entry (`AccountEntryScreen.tsx`) to link to `/signup` and `/login`, removing dev placeholder notices
- [x] Implemented Mobile Supabase Auth (`@supabase/supabase-js`, `expo-secure-store`, `expo-auth-session`, `expo-web-browser`, `expo-crypto`):
  - Persistent chunked SecureStore client (`apps/mobile/src/lib/supabase.ts`) and `AuthContext` (`apps/mobile/src/context/AuthContext.tsx`) with Google OAuth deep-link flow (`petepet://auth/callback`)
  - Native mobile screens: `app/login.tsx`, `app/signup.tsx`, `app/forgot-password.tsx`, `app/reset-password.tsx`, and protected `app/pet-setup.tsx`
- [x] Created `docs/SUPABASE_AUTH_SETUP.md` and updated `.env.example` files across `apps/web`, `apps/mobile`, and `apps/server`

---

## Verification Results

All checks executed on 2026-12-25:

| Check | Command | Result |
| --- | --- | --- |
| Full typecheck | `npm.cmd run typecheck` | PASS (`@petepet/types`, `@petepet/shared`, `@petepet/server`, `@petepet/web`, `@petepet/mobile`) |
| Production build | `npm.cmd run build` | PASS (packages + server + web: `/`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/pet-setup`) |
| Expo public config | `EXPO_NO_TELEMETRY=1 npx.cmd expo config --type public` | PASS (exit code `0`) |
| Live Supabase connectivity & RLS | `apps/web/.env.local`, `apps/mobile/.env`, `apps/server/.env` + `profiles` anon query | PASS (`401 permission denied for table profiles` confirms table exists & RLS blocks unauthenticated access) |
| Live protected route & API | `GET /pet-setup` (unauth) & `GET /api/me` (unauth) | PASS (`307 -> /login?next=%2Fpet-setup` & `401 UNAUTHORIZED`) |
| Live Supabase signup & error handling | `signUp` + invalid `signInWithPassword` | PASS (real user created with `confirmationSent: true`; bad login returned `Invalid login credentials`) |

---

## Remaining Live Checks (Interactive)

- Confirm a real email address via the Supabase verification link in your inbox, then test login, `/pet-setup` profile display, refresh persistence, and logout at `http://localhost:3000/login`.
- Configure Google Cloud OAuth Client ID/Secret in Supabase **Authentication → Providers → Google** and verify Google Sign-In (see `docs/SUPABASE_AUTH_SETUP.md`).

---

## 2026-12-25 Repository Takeover Verification

- Confirmed the repository is a complete monorepo with no existing commit history.
- Confirmed local environment files exist for web, mobile, and server; each real `.env` file is ignored by Git and only variable names were inspected.
- Confirmed `npm.cmd run typecheck` passes across packages, server, web, and mobile.
- Confirmed `npm.cmd run build` passes for packages, Express server, and Next.js web.
- Confirmed existing local web and server listeners return the health, unauthorized, and protected-route responses expected for Phase 3.
- Confirmed no hardcoded service-role, private-key, or API-key patterns were found in tracked-source scan results.
- Publication remains pending only on remote destination and the user's GitHub authentication.

---

## Phase 4 — Multiple Pet Profiles

- [ ] Live email verification and separate-user authorization test (interactive user action)
- [x] Applied the pets migration through the PetePet dashboard and notified PostgREST. The catalog confirmed the table, active column, four pet policies, four storage policies and private bucket. Anonymous REST reads now return 401 instead of PGRST205.
- [x] Dashboard results showed authenticated profile SELECT, INSERT and UPDATE. A rollback-only SQL test exercised active selection and cross-user isolation.
- [x] Workspace type checks, production build, Android export and local pet validation tests passed. Two-account tests still need dedicated credentials.
- [x] Added shared pet species, breed, weight, health and identity contracts
- [x] Added owner-scoped `public.pets` table migration with RLS
- [x] Added private `pet-photos` storage bucket and owner-folder storage policies
- [x] Added server CRUD routes for `/api/pets`
- [x] Added creative nine-step web pet registration and pet management
- [x] Added mobile pet registration, photo selection and pet management
- [x] Prepared vaccination-history JSON storage for future reminder modules
- [x] Hardened the migration with an independent pet updated-at trigger and PostgREST schema reload
- [x] Ran isolated PostgreSQL/RLS/storage authorization test successfully
- [x] Confirmed exact configured Supabase project ref: `eokzmqwaoousmhmgcsrn`
- [x] Live `public.pets` is resolved: anonymous REST reads are denied with `42501`, confirming RLS prevents unauthenticated access
- [ ] Live two-user registration, editing, photo upload and deletion testing requires dedicated verified accounts

## Scheduling and account milestone
Web and Expo support one-time, seven daily or four weekly entries in one database request, single-event rescheduling and weekly activity totals. Weight history is available on web. Both clients edit profile names, link to password management and check Google provider availability before redirect. Profile read failures no longer trigger fallback writes.

## Care Autopilot
Added a deterministic English note parser on both clients. It resolves active pets by unique name, previews proposed entries and inserts the reviewed batch only after confirmation. It handles fresh water as a task rather than measured consumption. Unsupported actions fail the entire preview. This feature does not call Gemini.
