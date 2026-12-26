# Deployment

GitHub main feeds Vercel Hobby projects petepet-web-psk (apps/web) and petepet-api-psk (apps/server). Both run cd ../.. && npm ci --include=dev --include=optional then build shared packages and their workspace. Express exports the app from src/app.ts.

Use public Supabase values and NEXT_PUBLIC_API_URL=https://petepet-api-psk.vercel.app and CORS_ORIGIN=https://petepet-web-psk.vercel.app. Keep Gemini settings exclusively on the API project.

Verify the Supabase Site URL is https://petepet-web-psk.vercel.app. Check /auth/callback on this origin with both next destinations, petepet://auth/callback, petepet://auth/confirm and petepet://auth/recover. Retain development URLs. Test email links on the requesting device.

EAS preview targets APK. Production targets AAB. Use the public Supabase configuration and EXPO_PUBLIC_API_URL=https://petepet-api-psk.vercel.app in the build environment. Verify free capacity and signing before requesting builds.
The dashboard confirmed the production Site URL update. Saved allowlist entries are https://petepet-web-psk.vercel.app/auth/callback**, http://localhost:3000/auth/callback**, petepet://auth/callback, petepet://auth/confirm and petepet://auth/recover.
