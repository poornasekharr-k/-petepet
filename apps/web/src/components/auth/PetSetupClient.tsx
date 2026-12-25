"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, PawPrint, Sparkles } from "lucide-react";
import { APP_INFO, AUTH_ROUTES } from "@petepet/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  InteractiveButton,
  PawPrintDoodle,
  PetSpeechBubble,
} from "@/components/pet";

interface PetSetupClientProps {
  fullName: string;
  email: string;
}

export function PetSetupClient({ fullName, email }: PetSetupClientProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace(AUTH_ROUTES.login);
    router.refresh();
  };

  const displayName = fullName.trim() || email.split("@")[0] || "Human";

  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-petepet-cream px-6 py-8 lg:px-12">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="inline-flex items-center gap-2.5">
          <img
            src="/icons/app-icon-1024.png"
            alt="PetePet"
            className="h-9 w-9 rounded-xl border-2 border-petepet-ink object-cover"
          />
          <span className="font-display text-2xl font-bold text-petepet-primary">
            {APP_INFO.name}
          </span>
        </div>

        <InteractiveButton
          type="button"
          variant="secondary"
          size="md"
          disabled={signingOut}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Log Out"}</span>
        </InteractiveButton>
      </header>

      <section className="mx-auto my-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-petepet-mint px-3.5 py-1 text-xs font-bold text-petepet-ink">
            <Sparkles className="h-3.5 w-3.5 text-petepet-primary" aria-hidden="true" />
            <span>Signed in as {email}</span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-tight text-petepet-ink sm:text-5xl">
            Hey {displayName}, ready to register your first pet?
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-petepet-text-muted">
            Your PetePet account and profile are active. Multiple pet profiles
            and species-specific dashboards will be unlocked in the next module.
          </p>

          <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-petepet-ink bg-white px-5 py-4 shadow-[0_4px_0_#202020]">
            <PawPrint className="h-5 w-5 text-petepet-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-petepet-ink">
                Pet Registration Entry
              </p>
              <p className="text-xs text-petepet-text-muted">
                Protected route active &middot; Profile synced
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center lg:col-span-5">
          <div className="mb-4">
            <PetSpeechBubble text="Welcome back, human!" />
          </div>
          <div className="relative h-60 w-60 -rotate-2 overflow-hidden rounded-[44%_56%_50%_50%/48%_44%_56%_52%] border-[5px] border-white bg-white shadow-[0_10px_0_rgba(32,32,32,0.14)] ring-2 ring-petepet-ink">
            <PawPrintDoodle className="absolute right-3 top-3 z-10 h-6 w-6 text-white/80" />
            <img
              src="/images/laughing-dog.webp"
              alt="Happy dog welcoming you"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <footer className="mx-auto w-full max-w-5xl text-xs text-petepet-text-muted">
        {APP_INFO.name} &middot; {APP_INFO.tagline}
      </footer>
    </main>
  );
}
