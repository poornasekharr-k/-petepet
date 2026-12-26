"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import {
  APP_INFO,
  AUTH_ROUTES,
  validateLoginInput,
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

type CatMood = "peeking" | "covering" | "curious" | "shocked" | "laughing";

const MOOD_VISUALS: Record<
  CatMood,
  { src: string; alt: string; bubble: string; rotation: string }
> = {
  peeking: {
    src: "/icons/app-icon-1024.png",
    alt: "PetePet's staring cat",
    bubble: "Typing carefully? I'm watching.",
    rotation: "-rotate-2",
  },
  covering: {
    src: "/images/cat-covering-eyes.webp",
    alt: "Cat covering its eyes with paws",
    bubble: "I'm not peeking. Probably.",
    rotation: "rotate-2",
  },
  curious: {
    src: "/icons/app-icon-1024.png",
    alt: "Curious staring cat",
    bubble: "Oh! Now we're both reading it.",
    rotation: "-rotate-1",
  },
  shocked: {
    src: "/images/shocked-cat.webp",
    alt: "Shocked cat reaction",
    bubble: "Well, that was awkward.",
    rotation: "rotate-2",
  },
  laughing: {
    src: "/images/laughing-dog.webp",
    alt: "Laughing dog welcoming you back",
    bubble: "Welcome back, human!",
    rotation: "-rotate-2",
  },
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isConfigured } = getSupabasePublicConfig();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loginSuccess, setLoginSuccess] = useState(false);

  useEffect(() => {
    const urlError = searchParams.get("error");
    if (urlError) {
      setAuthError(urlError);
    }
  }, [searchParams]);

  const mood: CatMood = loginSuccess
    ? "laughing"
    : authError
      ? "shocked"
      : passwordFocused && !showPassword
        ? "covering"
        : showPassword
          ? "curious"
          : "peeking";

  const visual = MOOD_VISUALS[mood];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    const validation = validateLoginInput(email, password);
    setFieldErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError("Supabase is not configured yet. Add your project URL and publishable key in apps/web/.env.local.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setSubmitting(false);
      setAuthError(error.message);
      return;
    }

    setLoginSuccess(true);
    const nextPath = searchParams.get("next");
    const destination =
      nextPath === AUTH_ROUTES.resetPassword ? AUTH_ROUTES.resetPassword : AUTH_ROUTES.petSetup;

    window.setTimeout(() => {
      router.replace(destination);
      router.refresh();
    }, 900);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-petepet-cream">
      {/* Organic decorative background shape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-20 h-96 w-96 rounded-[46%_54%_62%_38%/48%_40%_60%_52%] bg-petepet-butter/75 lg:h-[34rem] lg:w-[34rem]"
      />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-1.5 text-sm font-semibold text-petepet-ink shadow-[0_2px_0_#202020] transition hover:bg-petepet-butter"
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
        {/* Interactive animal reaction stage */}
        <div className="relative flex flex-col items-center justify-center lg:order-2 lg:col-span-5">
          <SparkleStarDoodle className="pointer-events-none absolute left-4 top-2 h-8 w-8 text-petepet-butter" />
          <PawPrintDoodle className="pointer-events-none absolute bottom-2 right-6 h-8 w-8 rotate-12 text-petepet-ink/15" />

          <div className="mb-4 self-center sm:self-start">
            <PetSpeechBubble text={visual.bubble} tailPosition="bottom-left" />
          </div>

          <div
            className={`relative h-56 w-56 overflow-hidden rounded-[44%_56%_52%_48%/48%_44%_56%_52%] border-[5px] border-white bg-white shadow-[0_10px_0_rgba(32,32,32,0.14)] ring-2 ring-petepet-ink transition-transform duration-200 sm:h-72 sm:w-72 ${visual.rotation}`}
          >
            <img
              src={visual.src}
              alt={visual.alt}
              className="h-full w-full object-cover select-none"
              draggable={false}
            />
          </div>
        </div>

        {/* Form column */}
        <div className="lg:order-1 lg:col-span-7">
          <div className="max-w-lg space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-4xl font-bold tracking-tight text-petepet-ink sm:text-5xl">
                Welcome back!
              </h1>
              <p className="text-base text-petepet-text-muted">
                Your pets have been keeping your spot warm.
              </p>
            </div>

            {!isConfigured && <SupabaseConfigBanner />}

            {authError && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/60 p-4 text-sm text-petepet-ink"
              >
                <p className="font-display text-base font-bold">Well, that was awkward.</p>
                <p className="mt-0.5 text-xs font-medium text-petepet-ink/90">
                  {authError}
                </p>
              </div>
            )}

            {loginSuccess && (
              <div
                role="status"
                className="rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-4 text-sm font-semibold text-petepet-ink"
              >
                Welcome back, human! Taking you to your pet setup...
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-semibold text-petepet-ink"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => setPasswordFocused(false)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="human@petepet.app"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 text-sm font-medium text-petepet-ink placeholder:text-petepet-text-muted/60 focus:outline-none focus:ring-2 focus:ring-petepet-primary"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-semibold text-petepet-status-error">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-semibold text-petepet-ink"
                  >
                    Password
                  </label>
                  <Link
                    href={AUTH_ROUTES.forgotPassword}
                    className="text-xs font-semibold text-petepet-primary underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="w-full rounded-2xl border-2 border-petepet-ink bg-white py-3 pl-4 pr-12 text-sm font-medium text-petepet-ink placeholder:text-petepet-text-muted/60 focus:outline-none focus:ring-2 focus:ring-petepet-primary"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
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

              <InteractiveButton
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting || loginSuccess}
                className="w-full"
              >
                {submitting ? "Checking with the cat..." : "Sign In"}
              </InteractiveButton>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t-2 border-petepet-ink/15" />
              <span className="mx-3 text-xs font-bold uppercase tracking-wider text-petepet-text-muted">
                or
              </span>
              <div className="flex-grow border-t-2 border-petepet-ink/15" />
            </div>

            <GoogleOAuthButton
              onError={(msg) => setAuthError(msg)}
            />

            <p className="text-sm font-medium text-petepet-text-muted">
              New to {APP_INFO.name}?{" "}
              <Link
                href={AUTH_ROUTES.signup}
                className="font-bold text-petepet-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-petepet-cream font-display text-lg text-petepet-primary">
          Loading PetePet...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
