# PetePet — Supabase & Google OAuth Setup Guide (Phase 3)

## 1. Local Environment Variables

Never commit `.env` or `.env.local` files (they are excluded by `.gitignore`).

### Web (`apps/web/.env.local`)
Copy `apps/web/.env.example` → `apps/web/.env.local` and fill in:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-or-anon-key>
```

### Mobile (`apps/mobile/.env`)
Copy `apps/mobile/.env.example` → `apps/mobile/.env` and fill in:
```env
EXPO_PUBLIC_API_URL=http://localhost:4000
EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-or-anon-key>
```

### Backend Server (`apps/server/.env`)
Copy `apps/server/.env.example` → `apps/server/.env` and fill in:
```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000,http://localhost:8081
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-or-anon-key>
```

> **Security rule:** Never place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or `GEMINI_API_KEY` in `apps/web` or `apps/mobile`.

---

## 2. Apply Database Migration (`profiles` + RLS)

Run the SQL in `supabase/migrations/20261225135500_create_profiles.sql` via the **Supabase SQL Editor** (or `supabase db push` if linked with Supabase CLI).

This migration creates:
- `public.profiles` linked to `auth.users(id)` (`ON DELETE CASCADE`)
- Row Level Security (RLS) policies restricting `SELECT`, `INSERT`, and `UPDATE` to `auth.uid() = id`
- `handle_new_user()` trigger to automatically create a profile row on sign-up

---

## 3. Supabase Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `http://localhost:3000`
- **Redirect URLs (add all):**
  - `http://localhost:3000/auth/callback`
  - `http://127.0.0.1:3000/auth/callback`
  - `petepet://auth/callback` (Expo mobile deep link)
  - `exp://*` (optional for Expo Go during local development)

---

## 4. Google OAuth Configuration

1. **Google Cloud Console:**
   - Create/select a project → **APIs & Services → OAuth consent screen**.
   - Create an **OAuth 2.0 Client ID** (Web application).
   - Add **Authorized redirect URI**:
     `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client Secret**.
2. **Supabase Dashboard:**
   - Go to **Authentication → Providers → Google**.
   - Enable Google and paste the **Client ID** and **Client Secret**.
3. **Verify:** Once configured and local `.env` files are populated, test Google Sign-In on `/login` and `/signup` (Web) and via `expo-auth-session` (Mobile).
