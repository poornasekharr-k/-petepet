import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import type { Session, User } from "@supabase/supabase-js";
import type { UserProfile } from "@petepet/types";
import { googleProviderIssue } from "@petepet/shared";
import {
  getMobileSupabaseClient,
  getMobileSupabaseConfig,
} from "@/lib/supabase";

WebBrowser.maybeCompleteAuthSession();

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  refreshProfile: () => Promise<void>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isConfigured } = getMobileSupabaseConfig();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrEnsureProfile = useCallback(async (activeUser: User | null) => {
    const supabase = getMobileSupabaseClient();
    if (!supabase || !activeUser) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url, created_at, updated_at")
      .eq("id", activeUser.id)
      .maybeSingle();

    if(error){
      setProfile(null);
      return;
    }
    if (data) {
      setProfile({
        id: data.id,
        fullName: data.full_name,
        email: data.email,
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      });
      return;
    }

    const fallbackName =
      typeof activeUser.user_metadata?.full_name === "string"
        ? activeUser.user_metadata.full_name
        : typeof activeUser.user_metadata?.name === "string"
          ? activeUser.user_metadata.name
          : "";

    const { data: upserted } = await supabase
      .from("profiles")
      .insert({
        id: activeUser.id,
        full_name: fallbackName,
        email: activeUser.email ?? null,
      })
      .select("id, full_name, email, avatar_url, created_at, updated_at")
      .maybeSingle();

    if (upserted) {
      setProfile({
        id: upserted.id,
        fullName: upserted.full_name,
        email: upserted.email,
        avatarUrl: upserted.avatar_url,
        createdAt: upserted.created_at,
        updatedAt: upserted.updated_at,
      });
    }
  }, []);

  useEffect(() => {
    const supabase = getMobileSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) {
          return;
        }
        setSession(data.session);
        await loadOrEnsureProfile(data.session?.user ?? null);
        if (mounted) {
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void loadOrEnsureProfile(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadOrEnsureProfile]);

  const refreshProfile = useCallback(async () => {
    await loadOrEnsureProfile(session?.user ?? null);
  }, [loadOrEnsureProfile, session?.user]);

  const signInWithGoogle = useCallback(async (): Promise<{ error?: string }> => {
    const supabase = getMobileSupabaseClient();
    if (!supabase) {
      return {
        error:
          "Supabase is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in apps/mobile/.env.",
      };
    }

    const issue=await googleProviderIssue(getMobileSupabaseConfig());
    if(issue)return {error:issue};
    const redirectTo = AuthSession.makeRedirectUri({
      scheme: "petepet",
      path: "auth/callback",
    });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        skipBrowserRedirect: true,
      },
    });

    if (error || !data?.url) {
      return { error: error?.message ?? "Unable to start Google sign-in." };
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== "success" || !result.url) {
      return { error: "Google sign-in was cancelled." };
    }

    const parsed = new URL(result.url);
    const code = parsed.searchParams.get("code");
    if (code) {
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) {
        return { error: exchangeError.message };
      }
      return {};
    }

    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ""));
    const accessToken = hashParams.get("access_token");
    const refreshToken = hashParams.get("refresh_token");
    if (accessToken && refreshToken) {
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (sessionError) {
        return { error: sessionError.message };
      }
      return {};
    }

    return { error: "No authentication code returned from Google." };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getMobileSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        isConfigured,
        refreshProfile,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}
