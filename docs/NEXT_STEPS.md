# PetePet — Next Steps

## 1. Complete Live Phase 3 Verification (User Action Required)
1. Follow `docs/SUPABASE_AUTH_SETUP.md`:
   - Preserve the existing local `.env.local` / `.env` configuration.
   - Confirm the Supabase project URL and publishable key remain configured.
   - Confirm `supabase/migrations/20261225135500_create_profiles.sql` was applied.
   - Configure Google OAuth in Google Cloud Console & Supabase Dashboard (add `http://localhost:3000/auth/callback` and `petepet://auth/callback` to Redirect URLs).
2. Restart `npm run dev` and test:
   - Email/password signup, email verification, login, forgot/reset password, protected `/pet-setup` redirect, session persistence, and logout.
   - Google OAuth on web and mobile.

## 2. Phase 4 (Module 2) — Multiple Pet Profiles
Once Phase 3 is verified end-to-end:
- Design & migrate `pets` table with RLS (owner-scoped via `auth.uid()`).
- Build multi-pet registration & profile switcher on `/pet-setup` and mobile.
- Source/integrate remaining species avatars (`bird`, `fish`, `small_mammal`, `reptile`, `amphibian`, `other`) and optional missing funny poses listed in `docs/ASSET_REQUIREMENTS.md`.
