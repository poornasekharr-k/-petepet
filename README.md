# PetePet

**One App. Every Pet. A Lifetime of Care.**

[Open PetePet](https://petepet-web-psk.vercel.app) · [API health](https://petepet-api-psk.vercel.app/health) · [Verification and outstanding work](docs/MASTER_IMPLEMENTATION_STATUS.md)

![PetePet production login](docs/login.png)

PetePet is a cross-platform pet care application designed for **Android**, **iOS**, and **desktop/mobile web**, powered by a shared TypeScript backend, Supabase (PostgreSQL, Auth, Storage), and future Gemini AI integration.

> PetePet strictly focuses on pet health, care, safety, records, and community — **no food delivery or e-commerce**.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Web** (`apps/web`) | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v3, Lucide React |
| **Mobile** (`apps/mobile`) | Expo SDK 58, Expo Router, React Native 0.88, NativeWind v4, TypeScript |
| **Backend** (`apps/server`) | Node.js, Express 5, TypeScript |
| **Shared** (`packages/*`) | `@petepet/shared`, `@petepet/types`, `@petepet/config` |
| **Database & AI** (Phase 2+) | Supabase PostgreSQL, Supabase Auth, Supabase Storage, Gemini API |

---

## Repository Structure

```text
PetePet/
  apps/
    web/            # Next.js web application
    mobile/         # Expo React Native mobile application
    server/         # Express backend API
  packages/
    shared/         # Shared constants, module list, helpers
    types/          # Shared TypeScript types & API contracts
    config/         # Shared tsconfig & Tailwind preset
  assets/
    logos/
    icons/
    animals/
    backgrounds/
    illustrations/
    animations/
  supabase/
    migrations/
  docs/
    PROJECT_OVERVIEW.md
    ARCHITECTURE.md
    DEVELOPMENT_PROGRESS.md
    DESIGN_SYSTEM.md
    ASSET_REQUIREMENTS.md
    NEXT_STEPS.md
  AGENTS.md
  README.md
```

---

## Prerequisites

- **Node.js** `>= 20.0.0` (verified locally on `v26.15.1`)
- **npm** `>= 10.0.0` (verified locally on `11.21.3`)
- **Git** (verified locally on `2.56.1`)
- Optional for mobile testing: **Expo Go** on Android/iOS, Android Studio Emulator, or Xcode Simulator

> **Windows PowerShell tip:** If `npm` fails with a PowerShell script execution policy error (`npm.ps1 cannot be loaded`), use `npm.cmd` / `npx.cmd` instead.

---

## Getting Started (Phase 1)

The Phase 1 shell requires no Supabase account or API keys. Phase 3 authentication
uses local environment configuration, a Supabase project, and optional Google OAuth.

### 1. Install dependencies

```bash
npm install
```

### 2. Build shared workspace packages

```bash
npm run build:packages
```

### 3. (Optional) Copy environment examples

```bash
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

For the real authentication configuration, follow
[docs/SUPABASE_AUTH_SETUP.md](./docs/SUPABASE_AUTH_SETUP.md). Never commit local
environment files or place a Supabase service-role key or Gemini API key in a web
or mobile environment.

### 4. Start each application

- **Backend API + Web App together** (`http://localhost:4000` & `http://localhost:3000`):
  ```bash
  npm run dev
  ```

Or run each service in its own terminal from the repository root:

- **Backend API** (`http://localhost:4000`, health check at `/api/health` and `/health`):
  ```bash
  npm run dev:server
  ```
- **Web App** (`http://localhost:3000`):
  ```bash
  npm run dev:web
  ```
- **Mobile App** (Expo Dev Server):
  ```bash
  npm run dev:mobile
  ```
  - On **Android emulator**, set `EXPO_PUBLIC_API_URL=http://10.0.2.2:4000` in `apps/mobile/.env`.
  - On a **physical device**, set `EXPO_PUBLIC_API_URL=http://<your-computer-lan-ip>:4000` in `apps/mobile/.env`.

---

## Useful Root Commands

```bash
npm run build:packages   # Compile @petepet/types and @petepet/shared
npm run build:server     # Build shared packages + Express server
npm run build:web        # Build shared packages + Next.js web app
npm run build            # Build packages + server + web
npm run typecheck        # Typecheck packages, server, web, and mobile
npm run clean            # Remove dist/.next/.expo build folders
```

---

## Documentation

- [AGENTS.md](./AGENTS.md) — Rules & conventions for AI coding agents (Antigravity & Codex)
- [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) — Vision, platforms, 24 planned modules, safety policies
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Monorepo architecture, data flow, security boundaries
- [docs/DEVELOPMENT_PROGRESS.md](./docs/DEVELOPMENT_PROGRESS.md) — Completed work, versions, verification results
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — Shared styling & UI foundation
- [docs/ASSET_REQUIREMENTS.md](./docs/ASSET_REQUIREMENTS.md) — Required user-provided visual assets & specs
- [docs/NEXT_STEPS.md](./docs/NEXT_STEPS.md) — Phase 2 roadmap & decisions needed

---

## Current Development Status

**Phase 3 — Real Supabase authentication and user profiles is implemented.**

- Email/password signup and login
- Email verification and password recovery
- Web and mobile protected routes
- Google OAuth integration points
- Supabase `profiles` table with RLS
- Shared cross-platform auth types and validation
- Backend bearer-token verification

Google sign-in requires provider setup. Email links require approved callback URLs.

## Phase 4 — Multiple Pet Profiles

The repository includes the implementation foundation for multiple pet profiles:

- Owner-scoped Supabase `pets` table and RLS migration
- Private `pet-photos` storage bucket policies
- Nine-step web and mobile registration flows
- Species, breed, age, sex, weight, photo, adoption, allergy, condition,
  neutering and vaccination-history fields
- Pet switching, archiving, editing and deletion
- Server-side pet CRUD validation

See [Supabase setup](supabase/README.md) for the database prerequisites and tests.
The pets and care migrations are live. Database policy checks passed. Full two-account sign-in and file transfer verification remains pending.

## Care timeline

Select a pet to schedule or record a meal, vaccination, appointment, activity or expense. Web supports local history downloads, calendar imports, printable pet IDs and missing pet posters. Imported reminders do not sync with later changes. MIRA text requires server-side provider configuration.

See [testing](docs/TESTING.md), [deployment](docs/DEPLOYMENT.md), [security](docs/SECURITY.md) and [asset attribution](docs/ASSET_CREDITS.md).
