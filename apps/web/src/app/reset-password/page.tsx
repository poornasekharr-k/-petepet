"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES, validatePasswordResetInput } from "@petepet/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [updated, setUpdated] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const validation = validatePasswordResetInput(password, confirmPassword);
    setFieldErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase is not configured.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setUpdated(true);
    window.setTimeout(() => {
      router.replace(AUTH_ROUTES.petSetup);
      router.refresh();
    }, 900);
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-petepet-butter px-6 py-10">
      <section className="w-full max-w-lg space-y-5 rounded-[28px] border-2 border-petepet-ink bg-petepet-cream p-7 shadow-[0_8px_0_#202020]">
        <PetSpeechBubble text="Pick a strong one this time!" />

        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-petepet-ink">
            Set a new password
          </h1>
          <p className="text-sm text-petepet-text-muted">
            Choose a new password with at least 8 characters.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/65 p-3.5 text-xs font-semibold text-petepet-ink"
          >
            {errorMsg}
          </div>
        )}

        {updated ? (
          <div className="rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-4 text-sm font-semibold text-petepet-ink">
            Password updated! Redirecting to your account...
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reset-password"
                className="mb-1.5 block text-sm font-semibold text-petepet-ink"
              >
                New password
              </label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="mb-1.5 block text-sm font-semibold text-petepet-ink"
              >
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <InteractiveButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Updating password..." : "Update Password"}
            </InteractiveButton>
          </form>
        )}

        <p className="text-xs font-medium text-petepet-text-muted">
          Remembered it?{" "}
          <Link href={AUTH_ROUTES.login} className="font-bold text-petepet-primary hover:underline">
            Back to Sign In
          </Link>
        </p>
      </section>
    </main>
  );
}
