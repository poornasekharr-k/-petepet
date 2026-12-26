# Verification

Run npm ci, npm run typecheck, npm run build and node --test scripts/*.test.cjs. Real account tests require isolated fixtures described in supabase/README.md.

With Chrome installed run npx playwright test scripts/production.spec.cjs --output=dist/playwright. The tests check public routes, protected redirects, layout width, visible image decoding and HTTP failures at six widths. They do not submit forms.

In apps/mobile run npx expo config --type public and npx expo export --platform android --platform ios --output-dir dist. Signed builds, installation and physical device testing are separate steps.
While Google is disabled, set CHECK_DISABLED_GOOGLE=1 to exercise its fallback at 390px. Leave it unset once OAuth is enabled.
