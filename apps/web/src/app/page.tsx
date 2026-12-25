"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES, ONBOARDING_STORAGE_KEY } from "@petepet/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { SplashScreen } from "@/components/SplashScreen";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { AccountEntryScreen } from "@/components/AccountEntryScreen";

type ViewStage = "splash" | "onboarding" | "account-entry";

export default function HomePage() {
  const router = useRouter();
  const [stage, setStage] = useState<ViewStage>("splash");

  const handleSplashComplete = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          router.replace(AUTH_ROUTES.petSetup);
          return;
        }
      } catch {
        // Fall through to onboarding / account-entry
      }
    }

    try {
      const completed = window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
      setStage(completed ? "account-entry" : "onboarding");
    } catch {
      setStage("onboarding");
    }
  }, [router]);

  const handleOnboardingFinish = useCallback(() => {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    setStage("account-entry");
  }, []);

  const handleReplayOnboarding = useCallback(() => {
    try {
      window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setStage("onboarding");
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [stage]);

  if (stage === "splash") {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (stage === "onboarding") {
    return <OnboardingFlow onFinish={handleOnboardingFinish} />;
  }

  return <AccountEntryScreen onReplayOnboarding={handleReplayOnboarding} />;
}
