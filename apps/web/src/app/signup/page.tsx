"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, MailCheck } from "lucide-react";
import {
  APP_INFO,
  AUTH_ROUTES,
  validateSignupInput,
} from "@petepet/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import {
  InteractiveButton,
  PawPrintDoodle,
  PetSpeechBubble,
  SparkleStarDoodle,
} from "@/components/pet";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import { SupabaseConfigBanner } from "@/components/auth/SupabaseConfigBanner";

export default function SignupPage() {
  const router = useRouter();
  const { isConfigured } = getSupabasePublicConfig();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    const validation = validateSignupInput({
      fullName,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError(
        "Supabase is not configured yet. Add your project URL and publishable key in apps/web/.env.local."
      );
      return;
    }

    setSubmitting(true);
    const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(AUTH_ROUTES.petSetup)}`;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    setSubmitting(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data.session) {
      router.replace(AUTH_ROUTES.petSetup);
      router.refresh();
      return;
    }

    setVerificationEmailSent(true);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-petepet-mint">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-8 h-96 w-96 rounded-[58%_42%_45%_55%/40%_60%_40%_60%] bg-petepet-butter/75 lg:h-[32rem] lg:w-[32rem]"
      />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-1.5 text-sm font-semibold text-petepet-ink shadow-[0_2px_0_#202020] transition hover:bg-petepet-cream"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </Link>

        <div className="inline-flex items-center gap-2">
          <img
            src="/icons/app-icon-1024.png"
            alt=""
            className="h-8 w-8 rounded-lg border-2 border-petepet-ink object-cover"
          />
          <span className="font-display text-xl font-bold text-petepet-primary">
            {APP_INFO.name}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-6 py-8 lg:grid-cols-12 lg:px-12">
        {/* Main character: Dog wearing sunglasses */}
        <div className="relative flex flex-col items-center justify-center lg:col-span-5">
          <SparkleStarDoodle className="pointer-events-none absolute right-6 top-0 h-8 w-8 text-white" />
          <PawPrintDoodle className="pointer-events-none absolute bottom-0 left-8 h-8 w-8 -rotate-12 text-petepet-ink/20" />

          <div className="mb-4 self-center sm:self-start">
            <PetSpeechBubble
              text={
                verificationEmailSent
                  ? "Check your inbox, VIP human!"
                  : "VIP pet parents only."
              }
              tailPosition="bottom-left"
            />
          </div>

          <div className="relative h-60 w-60 rotate-2 overflow-hidden rounded-[48%_52%_44%_56%/54%_46%_54%_46%] border-[5px] border-white bg-white shadow-[0_10px_0_rgba(32,32,32,0.14)] ring-2 ring-petepet-ink sm:h-72 sm:w-72">
            <img
              src="/images/dog-sunglasses.webp"
              alt="Cool dog wearing sunglasses"
              className="h-full w-full object-cover select-none"
              draggable={false}
            />
          </div>
        </div>

        {/* Signup form */}
        <div className="lg:col-span-7">
          <div className="max-w-lg space-y-5 rounded-[28px] border-2 border-petepet-ink bg-petepet-cream p-6 shadow-[0_8px_0_#202020] sm:p-8">
            <div className="space-y-1.5">
              <h1 className="font-display text-4xl font-bold tracking-tight text-petepet-ink">
                Join the coolest pack.
              </h1>
              <p className="text-base font-medium text-petepet-text-muted">
                Your pets have officially hired you.
              </p>
            </div>

            {!isConfigured && <SupabaseConfigBanner />}

            {authError && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/65 p-4 text-sm text-petepet-ink"
              >
                <p className="font-display text-base font-bold">Well, that was awkward.</p>
                <p className="mt-0.5 text-xs font-medium">{authError}</p>
              </div>
            )}

            {verificationEmailSent ? (
              <div className="space-y-4 rounded-2xl border-2 border-petepet-ink bg-petepet-mint/60 p-5 text-sm text-petepet-ink">
                <div className="flex items-start gap-3">
                  <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-petepet-primary" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-bold">Verify your email address</p>
                    <p className="text-xs leading-relaxed text-petepet-ink/85">
                      We sent a verification link to <strong>{email}</strong>. Click
                      the link in your inbox to activate your account, then sign in.
                    </p>
                  </div>
                </div>
                <Link href={AUTH_ROUTES.login} className="block">
                  <InteractiveButton variant="primary" size="md" className="w-full">
                    Go to Sign In
                  </InteractiveButton>
                </Link>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-1 block text-sm font-semibold text-petepet-ink"
                    >
                      Full name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex & Buddy"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1 block text-sm font-semibold text-petepet-ink"
                    >
                      Email address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="human@petepet.app"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-1 block text-sm font-semibold text-petepet-ink"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        aria-invalid={Boolean(fieldErrors.password)}
                        className="w-full rounded-2xl border-2 border-petepet-ink bg-white py-2.5 pl-4 pr-12 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-petepet-ink hover:bg-petepet-cream"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="mb-1 block text-sm font-semibold text-petepet-ink"
                    >
                      Confirm password
                    </label>
                    <input
                      id="signup-confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 text-sm font-medium text-petepet-ink focus:outline-none focus:ring-2 focus:ring-petepet-primary"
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
                    {submitting ? "Creating your pack pass..." : "Create Account"}
                  </InteractiveButton>
                </form>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t-2 border-petepet-ink/15" />
                  <span className="mx-3 text-xs font-bold uppercase tracking-wider text-petepet-text-muted">
                    or
                  </span>
                  <div className="flex-grow border-t-2 border-petepet-ink/15" />
                </div>

                <GoogleOAuthButton
                  label="Sign up with Google"
                  onError={(msg) => setAuthError(msg)}
                />
              </>
            )}

            <p className="text-sm font-medium text-petepet-text-muted">
              Already have an account?{" "}
              <Link
                href={AUTH_ROUTES.login}
                className="font-bold text-petepet-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
