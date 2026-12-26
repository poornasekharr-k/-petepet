"use client";

import { useState } from "react";
import { AUTH_ROUTES, googleProviderIssue } from "@petepet/shared";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { InteractiveButton } from "@/components/pet";

interface GoogleOAuthButtonProps {
  label?: string;
  onError?: (message: string) => void;
}

export function GoogleOAuthButton({
  label = "Continue with Google",
  onError,
}: GoogleOAuthButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onError?.("Supabase is not configured yet. Add your project URL and publishable key in apps/web/.env.local.");
      return;
    }

    setLoading(true);
    const issue=await googleProviderIssue(getSupabasePublicConfig());
    if(issue){
      setLoading(false);
      onError?.(issue);
      return;
    }
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(AUTH_ROUTES.petSetup)}`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      setLoading(false);
      onError?.(error.message);
    }
  };

  return (
    <InteractiveButton
      type="button"
      variant="secondary"
      size="lg"
      disabled={loading}
      onClick={handleGoogleSignIn}
      className="w-full"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.04 21.14 7.19 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.03 14.01c-.25-.73-.39-1.52-.39-2.33s.14-1.6.39-2.33V6.21H1.03C.37 7.52 0 9.01 0 11.68s.37 4.16 1.03 5.47l4-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.53c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.07 15.3 0 12 0 7.19 0 3.04 2.86 1.03 6.95l4 3.14c.98-2.95 3.73-5.56 6.97-5.56Z"
        />
      </svg>
      <span>{loading ? "Redirecting to Google..." : label}</span>
    </InteractiveButton>
  );
}
