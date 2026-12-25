import type {
  FunnyDialogue,
  InteractionContext,
  OnboardingSlide,
  PetCharacterId,
  PetCharacterProfile,
} from "@petepet/types";

export const ONBOARDING_STORAGE_KEY = "petepet:onboarding_completed:v1";

export const PET_CHARACTERS: Record<PetCharacterId, PetCharacterProfile> = {
  cat: {
    id: "cat",
    name: "The Cat",
    role: "Official PetePet identity",
    personality: ["curious", "dramatic", "judgmental", "funny"],
    assetPath: "assets/icons/app-icon.webp",
  },
  doge: {
    id: "doge",
    name: "Doge",
    role: "Welcome and entertainment character",
    personality: ["suspicious", "sarcastic", "unexpectedly funny"],
    assetPath: "assets/animals/doge-welcome.jpg",
  },
  mira: {
    id: "mira",
    name: "MIRA",
    role: "AI pet care assistant",
    personality: ["intelligent", "confident", "helpful", "playful"],
    assetPath: "assets/animals/husky-mascot.webp",
  },
  family: {
    id: "family",
    name: "The Pet Family",
    role: "Represents the entire PetePet family",
    personality: ["chaotic", "warm", "bossy", "lovable"],
    assetPath: "assets/animals/pet-family.jpg",
  },
};

export const FUNNY_DIALOGUES: Record<InteractionContext, readonly FunnyDialogue[]> = {
  app_open: [
    { id: "open-1", character: "cat", context: "app_open", text: "Oh look, a human!" },
    { id: "open-2", character: "cat", context: "app_open", text: "You opened the app. My bowl better be next." },
    { id: "open-3", character: "cat", context: "app_open", text: "Finally. I've been supervising the couch all morning." },
  ],
  login: [
    { id: "login-1", character: "cat", context: "login", text: "Typing carefully? I'm watching." },
    { id: "login-2", character: "doge", context: "login", text: "Such security. Very password." },
  ],
  password_entry: [
    { id: "pw-1", character: "cat", context: "password_entry", text: "I'm not peeking. Probably." },
  ],
  incorrect_password: [
    { id: "err-pw-1", character: "cat", context: "incorrect_password", text: "Well, that was awkward." },
    { id: "err-pw-2", character: "doge", context: "incorrect_password", text: "Wrong key, human. Try paw-sitive thinking." },
  ],
  feeding_reminder: [
    { id: "feed-1", character: "cat", context: "feeding_reminder", text: "Excuse me, human. Where's my dinner?" },
    { id: "feed-2", character: "doge", context: "feeding_reminder", text: "It is 5:01 PM. I am literally starving." },
  ],
  walking_reminder: [
    { id: "walk-1", character: "mira", context: "walking_reminder", text: "Your shoes. My leash. Let's go." },
    { id: "walk-2", character: "doge", context: "walking_reminder", text: "Did someone say W-A-L-K?" },
  ],
  task_completed: [
    { id: "done-1", character: "doge", context: "task_completed", text: "Good human. You deserve a treat." },
    { id: "done-2", character: "mira", context: "task_completed", text: "Gold star! Now about belly rubs..." },
  ],
  loading: [
    { id: "load-1", character: "mira", context: "loading", text: "Hold on, I'm chasing the server." },
    { id: "load-2", character: "cat", context: "loading", text: "Fetching data. Do not rush me." },
  ],
  no_internet: [
    { id: "net-1", character: "doge", context: "no_internet", text: "Did someone chew the Wi-Fi cable?" },
    { id: "net-2", character: "cat", context: "no_internet", text: "No signal. Definitely not my fault." },
  ],
  logout: [
    { id: "out-1", character: "cat", context: "logout", text: "You're leaving me already?" },
    { id: "out-2", character: "doge", context: "logout", text: "Fine. I'll just stare at the door." },
  ],
  ai_assistant: [
    { id: "ai-1", character: "mira", context: "ai_assistant", text: "You. Yes, you. How can I help your pet?" },
    { id: "ai-2", character: "mira", context: "ai_assistant", text: "Ask away! I've got treats and trivia ready." },
  ],
  empty_notifications: [
    { id: "notif-1", character: "cat", context: "empty_notifications", text: "Nothing to report. Back to sleep." },
    { id: "notif-2", character: "doge", context: "empty_notifications", text: "All quiet. Nap time approved." },
  ],
  onboarding_doge: [
    { id: "ob-doge-1", character: "doge", context: "onboarding_doge", text: "Oh look, a human!" },
    { id: "ob-doge-2", character: "doge", context: "onboarding_doge", text: "Wait... you came here without snacks?" },
    { id: "ob-doge-3", character: "doge", context: "onboarding_doge", text: "Such organization. Very responsible." },
    { id: "ob-doge-4", character: "doge", context: "onboarding_doge", text: "Okay, you seem cool. Tap Let's go!" },
  ],
  onboarding_family: [
    { id: "ob-fam-1", character: "family", context: "onboarding_family", text: "Yes, we run this house." },
    { id: "ob-fam-2", character: "family", context: "onboarding_family", text: "We held a meeting. More treats were approved." },
    { id: "ob-fam-3", character: "family", context: "onboarding_family", text: "Who's in charge? Look at our faces." },
    { id: "ob-fam-4", character: "family", context: "onboarding_family", text: "Five bosses, zero regrets." },
  ],
  onboarding_mira: [
    { id: "ob-mira-1", character: "mira", context: "onboarding_mira", text: "You. Yes, YOU!" },
    { id: "ob-mira-2", character: "mira", context: "onboarding_mira", text: "I'm MIRA. Let's keep your pets thriving." },
    { id: "ob-mira-3", character: "mira", context: "onboarding_mira", text: "Routines, reminders, care tips — I got you!" },
    { id: "ob-mira-4", character: "mira", context: "onboarding_mira", text: "Ready? Your pets are waiting!" },
  ],
};

export function getDialogueForContext(
  context: InteractionContext,
  index = 0
): FunnyDialogue {
  const options = FUNNY_DIALOGUES[context];
  const safeIndex = Math.abs(index) % options.length;
  return options[safeIndex];
}

export function getNextDialogueIndex(
  context: InteractionContext,
  currentIndex: number
): number {
  const options = FUNNY_DIALOGUES[context];
  return (currentIndex + 1) % options.length;
}

export const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: "welcome-doge",
    stepNumber: 1,
    character: "doge",
    backgroundColor: "#FFE588",
    accentColor: "#FFB89A",
    heading: "Welcome to\nPetePet.",
    supportingText: "Life with pets just got a little more interesting.",
    speechBubble: "Oh look, a human!",
    dialogueContext: "onboarding_doge",
    ctaLabel: "Let's go!",
  },
  {
    id: "pet-family",
    stepNumber: 2,
    character: "family",
    backgroundColor: "#BDE8C8",
    accentColor: "#FFE588",
    heading: "One app.\nMany tiny bosses.",
    supportingText:
      "Feeding, grooming, vaccinations and everything your little bosses need.",
    speechBubble: "Yes, we run this house.",
    dialogueContext: "onboarding_family",
    ctaLabel: "Meet the brains",
  },
  {
    id: "meet-mira",
    stepNumber: 3,
    character: "mira",
    backgroundColor: "#D9CCFF",
    accentColor: "#FFE588",
    heading: "Hey, I'm MIRA!",
    supportingText:
      "Your AI pet care companion. Ask me about your pet's everyday care, routines and health concerns.",
    speechBubble: "You. Yes, YOU!",
    dialogueContext: "onboarding_mira",
    ctaLabel: "Let's get started",
  },
] as const;
