# PetePet implementation status

- [x] Verified GitHub main base f06bfeb. Preserved existing Phase 4 working tree.
- [x] Supabase dashboard results show RLS and authenticated profile grants. No account isolation claim.
- [ ] In progress — apply care events after catalog check, connect clients and verify.
- [ ] External setup — Google OAuth, Gemini, hosting, EAS signing and dedicated test logins.

## Care milestone
Applied 20261226120000 through the SQL editor. No Supabase CLI migration history table was present. In a rolled back transaction two synthetic authenticated identities were used. The second saw 0 pets, 1 profile, 0 care rows and 0 photo objects. Anonymous care SELECT was false. Real login and Storage API tests remain pending.
Local checks passed for typecheck, build and Expo exports on both platforms. Node tests passed four and skipped one.
Vercel projects created. Next action is to verify deployments after GitHub sync.
Web production returned 200 with 307 protected redirect. API entry fixed after HTTP 500. MIRA text integration awaiting provider. Five local tests passed, one live login test skipped. Recheck production after push.
Production verified at ca26eb4 with web 200, protected page 307, health 200 and anonymous account 401. All six public Chrome widths passed. Added ID printing, optional contact QR, missing posters, calendar files and expense CSV. Six local tests passed. EAS whoami reported no login.
