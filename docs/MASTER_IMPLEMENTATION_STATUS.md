# PetePet implementation status

Last checked 2026-12-26. See TESTING.md and DEPLOYMENT.md for repeatable checks. The production release remains partial.

## Live evidence

- [x] Verified GitHub main at f06bfeb before preserving the existing Phase 4 work. Published pet management and care in 1683bdb and Express handler and MIRA in ca26eb4. Commit 4169beb adds printable IDs, mobile email callbacks, exports and CI.
- [x] PetePet Supabase dashboard showed authenticated profile grants with owner policies. No CLI migration history relation existed. Applied 20261226120000_care_events.sql through SQL Editor. Anonymous REST reads returned 401 for pets and care_events.
- [x] Used a transaction with synthetic Auth identities and local authenticated role claims. Inserted a pet, active selection, care row and photo metadata as A. B saw 0 pets, 1 profile, 0 care rows and 0 photo objects. Rolled back. This tested row visibility only.
- [x] Vercel Hobby hosted web and API. Initial missing compiler resolved by including build dependencies. Fixed the Express default export. Website returned 200, /pet-setup returned 307 to login, API health returned 200 and /api/me returned 401 without credentials.
- [x] Six Chrome public page checks passed including image decoding, network failures and width checks at 360, 390, 768, 1366, 1440 and 1920. Corrected a mislabeled cat photo found during visual inspection.
- [x] Type checks, production build and both Expo exports passed. Six Node tests passed. The two-account login and Storage test skipped without credentials.
- [ ] Next action is to verify production redirect settings, confirm two dedicated test accounts and exercise the authenticated web and mobile journeys. Check signed images and CRUD after session renewal.

## Scope register

| Brief | Status | Evidence or remaining work |
| --- | --- | --- |
| 03–04 | Partially implemented | Profiles, pets, active selection, private photos, care and RLS. Additional module schemas pending. |
| 05 | Partially implemented | Email, recovery, refresh and OAuth code. Email confirmation enabled, Google disabled. Verify callbacks. Account settings and deletion incomplete. |
| 06–08 | Partially implemented | Original assets, fonts, dialogue and motion preferences. Remaining poses, theme choices and advanced reactions pending. |
| 09–10 | Partially implemented | Multi-pet forms, household list, timeline, pending and daily totals. Additional species, fields, trends and mobile navigation pending. |
| 11–12 | Partially implemented | Manual dated care, due status, completion, calendar download and history. No dose validation, certificate storage, prescription inventory or clinical reports. |
| 13 | Implemented but awaiting external configuration | Consent-gated web text request and authenticated Gemini endpoint only. Provider unavailable. Voice, media, chat history and clinical safety evaluation outstanding. |
| 14–17 | Partially implemented | Manual meals, water, grooming, exercise, training and habitat logs. Inventory, nutrition guidance, GPS, goals and shared habitats pending. |
| 18 | Partially implemented | Date filtering, completion, snooze and static ICS reminders. Recurrence, scheduler and push delivery pending. |
| 19 | Not implemented | Invitations, access levels, assignments and expiry. |
| 20–22 | Partially implemented | Web QR, printable card, lost poster, emergency map link, INR expense total and CSV. No public sharing, saved contacts, budgets, receipts or emergency resource library. |
| 23 | Not implemented | Community, adoption, rescue and moderation. |
| 24 | Partially implemented | Dated memory notes only. AI briefings, autopilot, safety checks, baselines, adoption simulator, vacation planner, household analysis and achievements pending. |
| 25–26 | Partially implemented | Session controls, data export, bearer checks, CORS and RLS. Settings, legal pages, audit history and distributed limits pending. |
| 27–29 | Partially implemented | GitHub, CI, public smoke tests and deployment. Authenticated production and device tests pending. |
| 30 | Blocked | Android and iOS bundles under apps/mobile/dist. EAS CLI reported no login. No local Android SDK detected at default path. No signed builds, installation, device tests or store submissions. |
| 31–34 | Partially implemented | Handoff documents maintained. Full product acceptance pending. |

## External dependencies

Verify Supabase URL settings in the authorized dashboard and complete Google provider configuration. Use isolated email accounts for sign-in checks. Set Gemini credentials only in server configuration after confirming free-tier access. Authenticate Expo and verify free build allowance and signing credentials.
GitHub Actions run 51935149347 passed on 4169beb. Both Vercel projects reached Ready. Repeated all six browser widths and visually verified the original cat on production login.

## Scheduling and account milestone
2840ba2 reached Ready on both services. GitHub Actions 51935540972 succeeded. All six viewport tests passed after a transient network disconnect. Production sent the expected web origin on API responses, health returned 200 and signed-out pets, account and MIRA requests returned 401.

Added finite daily and weekly scheduling, per-entry rescheduling, weekly activity summaries, recent weight comparisons, owner name editing and a provider check. Eight local tests passed, one credential-dependent case skipped. Type checks and production builds passed. The shared Google check returned the expected email fallback against live settings. The Supabase CLI has no login. No persistent notification delivery or authenticated UI verification claimed.
Android and iOS exports passed after excluding unrelated browser reports and web/server files from Metro scanning on OneDrive.

## Production authentication milestone

- [x] Both Vercel projects reached Ready for 7665102. GitHub Actions run 51947897721 passed. Production health returned 200. Missing credentials returned 401 for account, pets and MIRA with the correct web CORS origin.
- [x] Reconnected to Supabase Dashboard. Replaced the localhost Site URL with the verified web origin. Saved and read back the production and local web callback entries and the three native auth paths. Google remains disabled.
- [ ] Verify email and reset links with dedicated inboxes on their requesting devices. Confirm two-account Storage HTTP isolation before treating signed file operations as verified.
Care Autopilot milestone — English rules, preview and explicit confirmation are implemented on web and mobile. Both parser tests passed. Signed-in batch persistence remains unverified. All six production browser checks passed at 7665102 including the disabled Google provider fallback.
Production build, typecheck, 10 local tests and Android/iOS exports passed with Autopilot. Extended opt-in tests for batch rollback, archived pets and concurrent medication completion. This live case is still skipped.

## 2026-12-26 autonomous audit

- [x] Replaced deprecated Next.js middleware convention with `src/proxy.ts`.
- [x] Updated shared library/server TypeScript module resolution to Node16.
- [x] Removed the four reported TypeScript deprecation diagnostics.
- [x] Production web smoke suite passed at 360, 390, 768, 1366, 1440 and 1920 pixels.
- [x] Production API health returned 200; account and pets routes returned 401 without credentials.
- [x] Android and iOS Expo exports completed successfully.
- [x] Core `public.pets` and `public.care_events` migrations resolve live and deny anonymous reads with RLS.
- [ ] The 20261226170000 pet-life migration was not visible live and remains external to CLI verification.
- [x] The 20261226170000 pet-life migration is rerunnable and passed isolated PGlite execution twice, including RLS/storage/assignment checks.
- [x] Executed 20261226170000_pet_life.sql successfully in the authenticated Supabase SQL Editor for project eokzmqwaoousmhmgcsrn.
- [x] Live REST verification resolved pet_journal, care_passes, pet_board, board_actions, board_blocks and care_alerts. Anonymous access remains RLS-denied.
- [ ] Dedicated-account email, Google, Storage, two-account CRUD and mobile device tests remain credential-dependent.
