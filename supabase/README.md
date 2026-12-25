# Supabase

This directory holds database schema migrations and future Supabase configuration for **PetePet**.

## Phase 1 Status

- No Supabase account, project, or API keys are required during Phase 1.
- Migrations will be added under `supabase/migrations/` beginning in Phase 2 using timestamped SQL files (e.g., `YYYYMMDDHHMMSS_create_profiles.sql`).
- All tables must enable Row Level Security (RLS) by default.
- Never store `SUPABASE_SERVICE_ROLE_KEY` in `apps/web` or `apps/mobile`; keep it exclusively in `apps/server`.
