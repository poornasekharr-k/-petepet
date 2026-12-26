# API

GET /health and /api/health return service status. Supabase bearer tokens protect /api/me, /api/pets and POST /api/mira. See packages/types/src/pets.ts for pet payloads. Clients access care records via Supabase under owner RLS.

MIRA accepts question (1–1200 characters), species and consent set to true. Returns answer and notice or a 400, 401, 429 or 503 error.
