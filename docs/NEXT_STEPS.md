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

- The December 25 pets migration has been applied via SQL Editor. Do not rerun it for a 401 from an anonymous request.
- Profile grants are present. Verify production and native redirects in DEPLOYMENT.md before email testing.
- Run the live tests described in supabase/README.md with two dedicated accounts, then verify photo rendering, editing, active switching after restart, archive restoration and deletion on web and a mobile device.

Verify repeat schedules against two confirmed accounts. Check single occurrence rescheduling, conflicting completion and a duplicate batch. Confirm edited display names after a new session. Continue with scheduler delivery and shared-care permissions.
Run a signed-in household note across two pets and verify both timelines after switching. Test conflicting entries and stale household data before expanding the command vocabulary.

## 2026-12-26 autonomous audit

- Completed full local typecheck, production build, Node test suite and Android/iOS exports.
- Completed public production browser checks at all six documented widths.
- Migrated the Next 16 proxy convention and modernized TypeScript module resolution.
- Recheck `supabase/migrations/20261226170000_pet_life.sql` against the live project only after verifying that it is not already applied.
- Complete two-dedicated-account email/Storage CRUD and Google callbacks.
- Authenticate EAS separately for signed APK/AAB or IPA builds.
