# PetePet database

Apply timestamped migrations in order on a new project. The pets migration depends on Phase 3 profiles. Keep RLS enabled on profiles, pets and storage objects. The application uses a publishable key and a signed-in user. The authenticated role needs profile read, insert and update privileges subject to owner policies.

The private pet-photos bucket accepts JPEG, PNG, WebP, HEIC and HEIF up to 5 MiB. Object names follow owner UUID/pet UUID. The database stores the path. Clients request short-lived signed links.

## Verification

Build shared packages, then run `node --test scripts/pets.test.cjs` for validation and unit conversion tests. The live case is opt-in and restricted to the PetePet project. Use two distinct confirmed test accounts with no personal data. Supply PET_TEST_EMAIL_A, PET_TEST_PASSWORD_A, PET_TEST_EMAIL_B and PET_TEST_PASSWORD_B through the process environment. Never commit them. With PETEPET_LIVE set to 1, run `node --env-file=apps/server/.env --test scripts/pets.test.cjs`. The test creates temporary pets, changes the active selection, exercises private Storage and attempts cleanup in a finally block.
