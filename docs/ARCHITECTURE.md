# PetePet — Architecture

## 1. Monorepo Architecture

Web and Express deploy independently from main. The Next and Expo clients use Supabase Auth, PostgREST and private Storage with user sessions. The shared useCare hook loads the selected pet's events and checks row versions when completing or snoozing tasks. The Express service verifies bearer tokens before provider calls. See DATABASE.md and DEPLOYMENT.md for the deployed boundaries.

PetePet uses **npm workspaces** to coordinate three runtime applications and three shared packages in a single repository:

```mermaid
flowchart TD
  subgraph Clients
    WEB["apps/web (Next.js App Router)"]
    MOB["apps/mobile (Expo + React Native + NativeWind)"]
  end

  subgraph SharedPackages["Shared Workspace Packages"]
    CFG["packages/config (tsconfig + Tailwind preset)"]
    TYP["packages/types (API contracts & domain types)"]
    SHD["packages/shared (constants, helpers, module registry)"]
  end

  subgraph Backend
    SRV["apps/server (Node.js + Express 5 + TS)"]
  end

  subgraph ExternalServices["Planned Services (Phase 2+)"]
    SUPA["Supabase (PostgreSQL + Auth + Storage)"]
    GEM["Gemini API (MIRA AI / Care Planning / Safety)"]
  end

  WEB --> SHD
  WEB --> TYP
  WEB --> CFG
  MOB --> SHD
  MOB --> TYP
  MOB --> CFG
  SRV --> SHD
  SRV --> TYP
  SRV --> CFG
  SHD --> TYP

  WEB -. "HTTPS REST (JSON)" .-> SRV
  MOB -. "HTTPS REST (JSON)" .-> SRV
  SRV -. "Service Role / Admin" .-> SUPA
  SRV -. "Server-only API Key" .-> GEM
  WEB -. "Public Anon Key (RLS)" .-> SUPA
  MOB -. "Public Anon Key (RLS)" .-> SUPA
```

---

## 2. Package Dependency Graph

| Workspace | Depends On | Output |
| --- | --- | --- |
| `@petepet/config` | None | Raw JSON tsconfigs & CommonJS Tailwind preset |
| `@petepet/types` | `@petepet/config` (dev) | Compiled CommonJS + `.d.ts` in `dist/` |
| `@petepet/shared` | `@petepet/types`, `@petepet/config` (dev) | Compiled CommonJS + `.d.ts` in `dist/` |
| `@petepet/server` | `@petepet/shared`, `@petepet/types`, `@petepet/config` (dev) | Compiled CommonJS in `dist/` |
| `@petepet/web` | `@petepet/shared`, `@petepet/types`, `@petepet/config` (dev) | Next.js build in `.next/` |
| `@petepet/mobile` | `@petepet/shared`, `@petepet/types`, `@petepet/config` (dev) | Expo / Metro bundle |

### Why compiled `dist/` for `packages/types` and `packages/shared`?

Compiling `@petepet/types` and `@petepet/shared` to CommonJS + `.d.ts` ensures uniform resolution across:
- Node.js runtime (`apps/server/dist/index.js`)
- `tsx` dev server (`apps/server`)
- Next.js bundler with `transpilePackages` (`apps/web`)
- Metro bundler for React Native / Expo (`apps/mobile`)

### Why `tailwindcss@3.4.17` in both web and mobile?

`nativewind@4.2.7` depends on `react-native-css-interop@0.2.7`, whose peer dependency requires `tailwindcss ~3`. Aligning **both** `apps/web` and `apps/mobile` on `tailwindcss@3.4.17` prevents npm workspace hoisting conflicts and allows both apps to share `@petepet/config/tailwind/preset` directly.

---

## 3. Application Details

### `apps/web` — Web Application
- Framework: Next.js 16 (App Router) with React 19
- Styling: Tailwind CSS v3 + `@petepet/config/tailwind/preset`
- Icons: Lucide React
- Env prefix: `NEXT_PUBLIC_*` only for non-secret browser-exposed config
- Phase 1 route: `/` (temporary setup verification page + `HealthStatusCard`)

### `apps/mobile` — Mobile Application
- Framework: Expo SDK 58 + Expo Router + React Native 0.88.2
- Styling: NativeWind v4 + `@petepet/config/tailwind/preset`
- Metro config: configured for npm workspaces (`watchFolders` + `nodeModulesPaths`) and `withNativeWind`
- Env prefix: `EXPO_PUBLIC_*` only for non-secret client-exposed config
- Phase 1 route: `app/index.tsx` (temporary setup verification screen)

### `apps/server` — Backend API
- Framework: Node.js + Express 5 + TypeScript
- Structure:
  - `src/config/env.ts` — typed environment loader (with safe local defaults in Phase 1)
  - `src/routes/health.ts` — health router returning typed `HealthCheckResponse`
  - `src/app.ts` — Express app factory (CORS, JSON body parsing, routes, 404, global error handler)
  - `src/index.ts` — HTTP server entrypoint with graceful `SIGINT`/`SIGTERM` shutdown
- Phase 1 endpoints:
  - `GET /` — basic service info JSON
  - `GET /health` — health check (`200 OK`)
  - `GET /api/health` — canonical health check (`200 OK`)

---

## 4. Environment Variable & Secret Boundaries

| Variable | Web | Mobile | Server | Notes |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | No | No | Public URL of Express API |
| `EXPO_PUBLIC_API_URL` | No | Yes | No | Public URL of Express API (`10.0.2.2` on Android emulator) |
| `NEXT_PUBLIC_SUPABASE_URL` / `ANON_KEY` | Phase 2+ | No | No | Safe under RLS |
| `EXPO_PUBLIC_SUPABASE_URL` / `ANON_KEY` | No | Phase 2+ | No | Safe under RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | **NEVER** | **NEVER** | Phase 2+ | Admin privileges, server-only |
| `GEMINI_API_KEY` | **NEVER** | **NEVER** | Phase 2+ | Server-only proxy for AI features |
| `PORT`, `NODE_ENV`, `CORS_ORIGIN` | No | No | Yes | Server runtime config |

---

## 5. Planned Layering (Phase 2+)

When feature modules are added, maintain clean separation:
- **Server:** `routes/` → `controllers/` → `services/` → `repositories/` (Supabase / Gemini clients)
- **Web & Mobile:** `app/` (routing/screens) → `components/` (presentational UI) → `hooks/` / `features/` (state & orchestration) → `services/` (API calls, using `@petepet/shared` + `@petepet/types`)
- **Shared:** `packages/types` (contracts), `packages/shared` (pure domain logic, validators, constants)
