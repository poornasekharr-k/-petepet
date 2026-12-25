"use client";

import Link from "next/link";
import { RotateCcw, Sparkles } from "lucide-react";
import { APP_INFO, AUTH_ROUTES } from "@petepet/shared";
import {
  InteractiveButton,
  PawPrintDoodle,
  PeekingPet,
} from "@/components/pet";

interface AccountEntryScreenProps {
  onReplayOnboarding: () => void;
}

export function AccountEntryScreen({ onReplayOnboarding }: AccountEntryScreenProps) {
  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-petepet-cream px-6 py-8 lg:px-12">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <div className="inline-flex items-center gap-2.5">
          <img
            src="/icons/app-icon-1024.png"
            alt="PetePet icon"
            className="h-9 w-9 rounded-xl border-2 border-petepet-ink object-cover"
          />
          <span className="font-display text-2xl font-bold text-petepet-primary">
            {APP_INFO.name}
          </span>
        </div>

        <button
          type="button"
          onClick={onReplayOnboarding}
          className="inline-flex items-center gap-1.5 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-2 text-xs font-semibold text-petepet-ink shadow-[0_2px_0_#202020] transition hover:bg-petepet-butter"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replay Onboarding</span>
        </button>
      </header>

      <section className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-petepet-mint px-3.5 py-1 text-xs font-bold text-petepet-ink">
            <Sparkles className="h-3.5 w-3.5 text-petepet-primary" aria-hidden="true" />
            <span>Ready to join the pack</span>
          </div>

          <h1 className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-petepet-ink sm:text-6xl">
            Your pets are ready when you are.
          </h1>

          <p className="max-w-xl text-lg text-petepet-text-muted">
            {APP_INFO.tagline} Create an account or sign in to continue into PetePet.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href={AUTH_ROUTES.signup}>
              <InteractiveButton variant="primary" size="lg">
                Create Account
              </InteractiveButton>
            </Link>

            <Link href={AUTH_ROUTES.login}>
              <InteractiveButton variant="secondary" size="lg">
                Sign In
              </InteractiveButton>
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center lg:col-span-5">
          <div className="relative rounded-[32px] border-2 border-petepet-ink bg-petepet-butter p-6 shadow-[0_6px_0_#202020]">
            <PawPrintDoodle className="absolute -right-3 -top-3 h-8 w-8 rotate-12 text-petepet-primary" />
            <img
              src="/icons/app-icon-1024.png"
              alt="Curious PetePet cat"
              className="h-56 w-56 rounded-2xl border-4 border-white object-cover shadow-sm sm:h-64 sm:w-64"
            />
            <div className="mt-4">
              <PeekingPet character="mira" context="ai_assistant" />
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto w-full max-w-6xl text-xs text-petepet-text-muted">
        {APP_INFO.name} &middot; {APP_INFO.tagline}
      </footer>
    </main>
  );
}
