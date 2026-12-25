# PetePet — Project Overview

- **Name:** PetePet
- **Tagline:** One App. Every Pet. A Lifetime of Care.
- **Platforms:** Android, iOS, Desktop & Mobile Responsive Web
- **Backend:** Shared Node.js + Express + TypeScript API
- **Data & AI (Phase 2+):** Supabase (PostgreSQL, Auth, Storage) & Gemini API

---

## Vision

PetePet unifies everyday pet care, preventive health tracking, emergency readiness, family coordination, and community support into one calm, reliable cross-platform application supporting multiple species across every life stage.

---

## Explicit Exclusions

- **No food delivery**
- **No e-commerce / storefront / shopping cart / checkout**

---

## AI Safety & Clinical Disclaimer Policy

Future AI-powered features (MIRA AI pet health assistant, AI-powered care planning, home safety scanner):

- Must **never** provide definitive veterinary diagnoses.
- Must **never** prescribe medications or dosages.
- Must provide informational guidance, triage awareness, and care reminders only, with a clear disclaimer advising consultation with a licensed veterinarian (see `AI_SAFETY_NOTICE` in `@petepet/shared`).

---

## Visual Asset Policy

- No randomly generated logos or animal images.
- No external placeholder animal images.
- All brand, species, background, illustration, and animation assets are provided by the user and placed under `assets/`.
- Specifications (dimensions, aspect ratio, format) are documented in `docs/ASSET_REQUIREMENTS.md`.

---

## Planned Application Modules (24 Total)

All 24 modules are registered in `packages/shared/src/constants.ts` (`PLANNED_MODULES`) with initial status `"planned"`:

1. Authentication and onboarding
2. Multiple pet profiles
3. Species-specific dashboards
4. Vaccination scheduling
5. Medicine management
6. Nutrition and hydration
7. Grooming and hygiene
8. MIRA AI pet health assistant
9. Health and growth monitoring
10. Exercise and activity tracking
11. Behaviour and training
12. Family and caretaker management
13. Emergency assistance
14. Lost and found pets
15. Adoption and rescue
16. Pet community
17. Expense management
18. Digital pet passport
19. Smart notifications
20. AI-powered care planning
21. Pet memory timeline
22. Vacation mode
23. Home safety scanner
24. Multi-pet safety management

---

## Guiding Engineering Principles

- Progressive delivery: one phase / module at a time.
- Shared types and platform-agnostic business logic across web, mobile, and server.
- Clean separation between UI components and domain/service logic.
- Full continuity across AI coding tools (Google Antigravity & OpenAI Codex) via `AGENTS.md`, `DEVELOPMENT_PROGRESS.md`, and `NEXT_STEPS.md`.
- Security by default: no hardcoded secrets, strict environment boundaries, RLS on all Supabase tables (Phase 2+).
