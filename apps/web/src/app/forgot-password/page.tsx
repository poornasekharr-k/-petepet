"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AUTH_ROUTES, isValidEmail } from "@petepet/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";
import { SupabaseConfigBanner } from "@/components/auth/SupabaseConfigBanner";

export default function ForgotPasswordPage() {
  const { isConfigured } = getSupabasePublicConfig();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!isValidEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase is not configured yet. Add your project URL and publishable key in apps/web/.env.local."
      );
      return;
    }

    setSubmitting(true);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(AUTH_ROUTES.resetPassword)}`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSent(true);
  };

  return (
    <main className="flex min-h-screen w-full flex-col justify-between bg-petepet-lavender px-6 py-8 lg:px-12">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <Link
          href={AUTH_ROUTES.login}
          className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-1.5 text-sm font-semibold text-petepet-ink shadow-[0_2px_0_#202020]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      </header>

      <section className="mx-auto my-auto w-full max-w-lg space-y-6 rounded-[28px] border-2 border-petepet-ink bg-petepet-cream p-7 shadow-[0_8px_0_#202020]">
        <div className="flex items-center gap-4">
          <img
            src="/icons/app-icon-1024.png"
            alt="PetePet's staring cat"
            className="h-16 w-16 rounded-2xl border-2 border-petepet-ink object-cover"
          />
          <PetSpeechBubble text="Forgot the secret treat word?" tailPosition="left" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-petepet-ink">
            Reset your password
          </h1>
          <p className="text-sm text-petepet-text-muted">
            Enter your email and we&apos;ll send a password reset link.
          </p>
        </div>

        {!isConfigured && <SupabaseConfigBanner />}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/65 p-3.5 text-xs font-semibold text-petepet-ink"
          >
            {errorMsg}
          </div>
        )}

        {sent ? (
          <div className="flex items-start gap-3 rounded-2xl border-2 border-petepet-ink bg-petepet-mint/70 p-4 text-sm text-petepet-ink">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-petepet-primary" aria-hidden="true" />
            <p className="text-xs leading-relaxed">
              If an account exists for <strong>{email}</strong>, a reset link is on
              its way. Check your inbox and spam folder.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="mb-1.5 block text-sm font-semibold text-petepet-ink"
              >
                Email address
              </label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="human@petepet.app"
                className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
              />
            </div>

            <InteractiveButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Sending reset link..." : "Send Reset Link"}
            </InteractiveButton>
          </form>
        )}
      </section>

      <div />
    </main>
  );
}
