# AGENTS.md — PetePet Developer & AI Agent Guide

This file is the single source of truth for AI coding agents (**Google Antigravity**, **OpenAI Codex**, and others) and human contributors working on **PetePet**.

> **Tagline:** One App. Every Pet. A Lifetime of Care.

Read `docs/CREATIVE_DIRECTION.md`, `docs/DEVELOPMENT_PROGRESS.md`, and `docs/NEXT_STEPS.md` before starting any task.

---

## 1. Repository Map

```text
PetePet/
  apps/
    web/        # @petepet/web — Next.js App Router, TypeScript, Tailwind CSS v3, Lucide React
    mobile/     # @petepet/mobile — Expo SDK 58, Expo Router, React Native, NativeWind v4, TypeScript
    server/     # @petepet/server — Node.js, Express 5, TypeScript
  packages/
    shared/     # @petepet/shared — Constants, module registry, API helpers
    types/      # @petepet/types — Shared TypeScript types & API contracts
    config/     # @petepet/config — Shared tsconfig bases & Tailwind preset
  assets/
    logos/      # User-provided logos
    icons/      # User-provided app icons, favicons, custom icons
    animals/    # Original brand mascots + sourced CC/PD funny animal assets
      reactions/
      auth/
      health/
      dashboard/
      celebrations/
      loading/
      errors/
    backgrounds/
    illustrations/
    animations/
  supabase/
    migrations/ # Timestamped SQL migrations (Phase 2+)
  docs/
    PROJECT_OVERVIEW.md
    ARCHITECTURE.md
    CREATIVE_DIRECTION.md
    DEVELOPMENT_PROGRESS.md
    DESIGN_SYSTEM.md
    ASSET_REQUIREMENTS.md
    ASSET_CREDITS.md
    NEXT_STEPS.md
```

---

## 2. Non-Negotiable Project Rules

1. **No food delivery or e-commerce.** Do not build shopping carts, storefronts, checkout flows, pet food ordering, or marketplace payments.
2. **Progressive, module-by-module development.** Build only the phase/module requested. Do not pre-build future screens or speculative features.
3. **Cross-agent continuity.** After every completed phase or module, update:
   - `docs/DEVELOPMENT_PROGRESS.md`
   - `docs/NEXT_STEPS.md`
4. **Separation of concerns.** Keep business logic, validation, API clients, and domain rules separate from UI components. Put platform-agnostic logic and types in `packages/shared` and `packages/types`.
5. **Reusable components & modular architecture.** Prefer small, well-typed, composable modules over monolithic files.
6. **Secrets & environment safety.**
   - Never hardcode API keys, tokens, or credentials.
   - Never commit `.env` or `.env.local` files; maintain `.env.example` files instead.
   - Only public, non-secret variables may use `NEXT_PUBLIC_` (web) or `EXPO_PUBLIC_` (mobile).
   - `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` must live **only** in `apps/server`.
7. **Visual assets policy.**
   - **Preserve user's original brand assets** (`assets/icons/app-icon.webp`, `assets/animals/husky-mascot.webp`, `assets/animals/doge-welcome.jpg`, `assets/animals/pet-family.jpg`) — never replace them.
   - **Autonomous funny animal sourcing permitted:** Agents have permanent permission to search and download commercially reusable, genuinely funny real animal photographs from Unsplash, Pexels, Pixabay, and appropriately licensed Wikimedia Commons collections (CC0, Public Domain, Unsplash/Pexels/Pixabay licenses, CC-BY, CC-BY-SA).
   - **Never** use watermarked images, hotlink external URLs, use unauthorized copyrighted memes, or generate random/AI replacement animals.
   - **Verify & credit:** Verify every asset's license, store optimized local copies (WebP/PNG) under `assets/animals/<category>/`, and log source URL, creator, and license in `docs/ASSET_CREDITS.md`.
   - **Do not block development:** If a specific decorative pose cannot be sourced, continue with existing suitable local assets and report the missing asset in `docs/ASSET_REQUIREMENTS.md`.
8. **AI & health safety policy.**
   - Future AI features (MIRA AI assistant, AI care planning, home safety scanner) must **never** provide definitive diagnoses or prescribe medication.
   - Always surface veterinary consultation disclaimers (`AI_SAFETY_NOTICE` in `@petepet/shared`).
   - Medical emergencies, serious symptoms, medication, vaccination alerts, and critical health information must always use calm, clear, professional language — never minimize animal suffering with humour or hide critical info behind animations.
9. **Creative direction & personality.**
   - Follow `docs/CREATIVE_DIRECTION.md` across all web and mobile screens: warm colourful palette (`#FFF9EF`, `#FFE588`, `#FFB89A`, `#BDE8C8`, `#D9CCFF`, `#287A5B`, `#202020`), `Fredoka` display headings + `Plus Jakarta Sans` body, real pet photography stickers, and the centralized `FUNNY_DIALOGUES` system in `@petepet/shared`.
   - Never apply fake facial animations or distort pet photos; always respect reduced-motion preferences.
9. **Database security (Phase 2+).** Enable Row Level Security (RLS) on every Supabase table and manage schema changes via timestamped SQL files in `supabase/migrations/`.
10. **Dependency stability.** Use compatible, stable versions. Keep `react` (`19.3.0`), `tailwindcss` (`3.4.17`), and `typescript` (`5.9.3`) aligned across the monorepo unless upgrading deliberately across all affected workspaces.

---

## 3. Commands

> **Windows PowerShell note:** If PowerShell execution policy blocks `npm.ps1`, run `npm.cmd` / `npx.cmd` instead of `npm` / `npx` (or use Command Prompt / Git Bash).

From the repository root:

- Install dependencies: `npm install` (or `npm.cmd install`)
- Build shared packages: `npm run build:packages`
- Run backend API + web app together (`http://localhost:4000` & `http://localhost:3000`): `npm run dev`
- Run backend API (`http://localhost:4000`): `npm run dev:server`
- Run web app (`http://localhost:3000`): `npm run dev:web`
- Run mobile app (Expo): `npm run dev:mobile`
- Typecheck all workspaces: `npm run typecheck`
- Build server + web + packages: `npm run build`
- Clean generated build caches: `npm run clean`

Note: Because `@petepet/types` and `@petepet/shared` export compiled output from `dist/`, run `npm run build:packages` after changing code inside `packages/types` or `packages/shared`.

---

## 4. Coding Conventions

- **TypeScript strict mode** is enabled across all workspaces. Avoid `any`; prefer `unknown` with type guards.
- **API contracts** live in `@petepet/types` and must be shared between `apps/server`, `apps/web`, and `apps/mobile`.
- **Naming:**
  - React components & types: `PascalCase`
  - Functions, variables, hooks: `camelCase`
  - Workspace packages: `@petepet/<name>`
  - Docs: `UPPER_SNAKE_CASE.md`
- **No silent errors.** Handle failures with typed error responses on the server and user-friendly fallback states on web and mobile.

---

## 5. Current Phase & Handoff

- **Current status:** Phase 3 (Real Supabase Authentication & User Profiles — awaiting user's local Supabase credentials & Google OAuth provider configuration for live end-to-end verification).
- Do not build future application modules (pet profiles, dashboards, etc.) until instructed.
- Always leave the repository passing `npm run typecheck` and `npm run build` (where applicable) before ending a phase.
