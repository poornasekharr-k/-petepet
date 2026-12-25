export type PetCharacterId = "cat" | "doge" | "mira" | "family";

export interface PetCharacterProfile {
  id: PetCharacterId;
  name: string;
  role: string;
  personality: readonly string[];
  assetPath: string;
}

export type InteractionContext =
  | "app_open"
  | "login"
  | "password_entry"
  | "incorrect_password"
  | "feeding_reminder"
  | "walking_reminder"
  | "task_completed"
  | "loading"
  | "no_internet"
  | "logout"
  | "ai_assistant"
  | "empty_notifications"
  | "onboarding_doge"
  | "onboarding_family"
  | "onboarding_mira";

export interface FunnyDialogue {
  id: string;
  character: PetCharacterId;
  context: InteractionContext;
  text: string;
}

export interface OnboardingSlide {
  id: "welcome-doge" | "pet-family" | "meet-mira";
  stepNumber: 1 | 2 | 3;
  character: PetCharacterId;
  backgroundColor: string;
  accentColor: string;
  heading: string;
  supportingText: string;
  speechBubble: string;
  dialogueContext: InteractionContext;
  ctaLabel: string;
}
