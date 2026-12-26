# PetePet Final Release Status

Last updated: 2026-12-26

## Live database

- Supabase project: `eokzmqwaoousmhmgcsrn`
- Core profiles, pets and care tables are live.
- `20261226170000_pet_life.sql` executed successfully in the authenticated SQL Editor.
- Live REST/schema verification resolved:
  - `profiles`
  - `pets`
  - `care_events`
  - `pet_journal`
  - `care_passes`
  - `pet_board`
  - `board_actions`
  - `board_blocks`
  - `care_alerts`
- Anonymous REST access is denied with RLS-related permission errors.
- Private storage buckets exist: `pet-photos` and `pet-journal`.

## Verification

- [x] Full workspace typecheck
- [x] Production build
- [x] Node test suites
- [x] Isolated PGlite RLS/storage test
- [x] Android and iOS Expo exports
- [x] Six-width Playwright production checks
- [x] Production web and API health checks
- [ ] Two-account live Storage/CRUD test
- [ ] Email verification and password reset on dedicated accounts
- [ ] Google OAuth provider test
- [ ] Real Gemini provider test
- [ ] Signed EAS Android/iOS builds
- [ ] Physical Android/iOS installation tests
- [x] EAS preview and production profiles configured for APK/AAB and iOS simulator.
- [ ] EAS login and signing credentials are not available in this environment.

## External blockers

- Gemini provider credentials were not confirmed.
- Two dedicated authenticated test accounts were not available for destructive live CRUD testing.
- EAS credentials/signing were not authenticated.
- Hosting deployment credentials and provider configuration require separate account authorization.

## Recovery rule

Do not rerun previously applied migrations solely to refresh a 401 or permission response.
Use dedicated test accounts and verify RLS from authenticated sessions.
