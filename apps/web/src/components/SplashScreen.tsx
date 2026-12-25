"use client";

import { useEffect, useState } from "react";
import { APP_INFO } from "@petepet/shared";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fadeStartMs = prefersReducedMotion ? 450 : 900;
    const doneMs = prefersReducedMotion ? 550 : 1200;

    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, fadeStartMs);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, doneMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <main
      aria-label="PetePet loading screen"
      className={`flex min-h-screen flex-col items-center justify-center bg-petepet-cream px-6 transition-opacity duration-300 motion-reduce:transition-none ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="petepet-splash-enter flex flex-col items-center gap-5">
        <img
          src="/icons/app-icon-1024.png"
          alt="PetePet app icon"
          width={112}
          height={112}
          className="h-28 w-28 rounded-icon object-cover shadow-sm"
        />
        <h1 className="font-display text-4xl font-bold tracking-tight text-petepet-primary">
          {APP_INFO.name}
        </h1>
      </div>
    </main>
  );
}
