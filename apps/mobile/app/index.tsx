import { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { AUTH_ROUTES, ONBOARDING_STORAGE_KEY } from "@petepet/shared";
import { useAuth } from "@/context/AuthContext";
import { SplashView } from "@/components/SplashView";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { AccountEntryView } from "@/components/AccountEntryView";

type ViewStage = "splash" | "onboarding" | "account-entry";

let inMemoryOnboardingDone = false;

function readOnboardingCompleted(): boolean {
  try {
    if (
      typeof globalThis !== "undefined" &&
      "localStorage" in globalThis &&
      globalThis.localStorage
    ) {
      return globalThis.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
    }
  } catch {
    // Fallback to in-memory flag on native
  }
  return inMemoryOnboardingDone;
}

function writeOnboardingCompleted(completed: boolean): void {
  inMemoryOnboardingDone = completed;
  try {
    if (
      typeof globalThis !== "undefined" &&
      "localStorage" in globalThis &&
      globalThis.localStorage
    ) {
      if (completed) {
        globalThis.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
      } else {
        globalThis.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export default function IndexScreen() {
  const router = useRouter();
  const { session, loading } = useAuth();
  const [stage, setStage] = useState<ViewStage>("splash");

  useEffect(() => {
    if (stage !== "splash" && !loading && session) {
      router.replace(AUTH_ROUTES.petSetup);
    }
  }, [loading, router, session, stage]);

  const handleSplashComplete = useCallback(() => {
    if (!loading && session) {
      router.replace(AUTH_ROUTES.petSetup);
      return;
    }
    setStage(readOnboardingCompleted() ? "account-entry" : "onboarding");
  }, [loading, router, session]);

  const handleOnboardingFinish = useCallback(() => {
    writeOnboardingCompleted(true);
    setStage("account-entry");
  }, []);

  const handleReplayOnboarding = useCallback(() => {
    writeOnboardingCompleted(false);
    setStage("onboarding");
  }, []);

  if (stage === "splash") {
    return <SplashView onComplete={handleSplashComplete} />;
  }

  if (stage === "onboarding") {
    return <OnboardingFlow onFinish={handleOnboardingFinish} />;
  }

  return <AccountEntryView onReplayOnboarding={handleReplayOnboarding} />;
}
