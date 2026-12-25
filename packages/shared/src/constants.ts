import type { AppModuleDescriptor } from "@petepet/types";

export const APP_INFO = {
  name: "PetePet",
  tagline: "One App. Every Pet. A Lifetime of Care.",
  phase: "Phase 1 — Foundation Setup",
  version: "0.1.0",
} as const;

export const AI_SAFETY_NOTICE =
  "AI health insights are informational only and do not provide definitive diagnoses or prescribe medication. Always consult a licensed veterinarian.";

export const DEFAULT_API_PORT = 4000;
export const DEFAULT_WEB_PORT = 3000;
export const HEALTH_ENDPOINT_PATH = "/api/health";

export const PLANNED_MODULES: readonly AppModuleDescriptor[] = [
  { id: 1, slug: "auth-onboarding", name: "Authentication and onboarding", status: "planned" },
  { id: 2, slug: "pet-profiles", name: "Multiple pet profiles", status: "planned" },
  { id: 3, slug: "species-dashboards", name: "Species-specific dashboards", status: "planned" },
  { id: 4, slug: "vaccination-scheduling", name: "Vaccination scheduling", status: "planned" },
  { id: 5, slug: "medicine-management", name: "Medicine management", status: "planned" },
  { id: 6, slug: "nutrition-hydration", name: "Nutrition and hydration", status: "planned" },
  { id: 7, slug: "grooming-hygiene", name: "Grooming and hygiene", status: "planned" },
  { id: 8, slug: "mira-ai-assistant", name: "MIRA AI pet health assistant", status: "planned" },
  { id: 9, slug: "health-growth", name: "Health and growth monitoring", status: "planned" },
  { id: 10, slug: "exercise-activity", name: "Exercise and activity tracking", status: "planned" },
  { id: 11, slug: "behaviour-training", name: "Behaviour and training", status: "planned" },
  { id: 12, slug: "family-caretaker", name: "Family and caretaker management", status: "planned" },
  { id: 13, slug: "emergency-assistance", name: "Emergency assistance", status: "planned" },
  { id: 14, slug: "lost-and-found", name: "Lost and found pets", status: "planned" },
  { id: 15, slug: "adoption-rescue", name: "Adoption and rescue", status: "planned" },
  { id: 16, slug: "pet-community", name: "Pet community", status: "planned" },
  { id: 17, slug: "expense-management", name: "Expense management", status: "planned" },
  { id: 18, slug: "digital-pet-passport", name: "Digital pet passport", status: "planned" },
  { id: 19, slug: "smart-notifications", name: "Smart notifications", status: "planned" },
  { id: 20, slug: "ai-care-planning", name: "AI-powered care planning", status: "planned" },
  { id: 21, slug: "pet-memory-timeline", name: "Pet memory timeline", status: "planned" },
  { id: 22, slug: "vacation-mode", name: "Vacation mode", status: "planned" },
  { id: 23, slug: "home-safety-scanner", name: "Home safety scanner", status: "planned" },
  { id: 24, slug: "multi-pet-safety", name: "Multi-pet safety management", status: "planned" },
] as const;
