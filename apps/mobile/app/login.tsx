import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AUTH_ROUTES, validateLoginInput } from "@petepet/shared";
import { getMobileSupabaseClient } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

type CatMood = "peeking" | "covering" | "curious" | "shocked" | "laughing";

const MOOD_ASSETS: Record<
  CatMood,
  { source: ImageSourcePropType; bubble: string }
> = {
  peeking: {
    source: require("../assets/images/cat-peeking-wall.webp"),
    bubble: "Typing carefully? I'm watching.",
  },
  covering: {
    source: require("../assets/images/cat-covering-eyes.webp"),
    bubble: "I'm not peeking. Probably.",
  },
  curious: {
    source: require("../assets/icon.png"),
    bubble: "Oh! Now we're both reading it.",
  },
  shocked: {
    source: require("../assets/images/shocked-cat.webp"),
    bubble: "Well, that was awkward.",
  },
  laughing: {
    source: require("../assets/images/laughing-dog.webp"),
    bubble: "Welcome back, human!",
  },
};

export default function MobileLoginScreen() {
  const router = useRouter();
  const { isConfigured, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loginSuccess, setLoginSuccess] = useState(false);

  const mood: CatMood = loginSuccess
    ? "laughing"
    : authError
      ? "shocked"
      : passwordFocused && !showPassword
        ? "covering"
        : showPassword
          ? "curious"
          : "peeking";

  const visual = MOOD_ASSETS[mood];

  const handleLogin = async () => {
    setAuthError(null);
    const validation = validateLoginInput(email, password);
    setFieldErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    const supabase = getMobileSupabaseClient();
    if (!supabase) {
      setAuthError(
        "Supabase is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in apps/mobile/.env."
      );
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
    setTimeout(() => {
      router.replace(AUTH_ROUTES.petSetup);
    }, 800);
  };

  const handleGoogle = async () => {
    setAuthError(null);
    const res = await signInWithGoogle();
    if (res.error) {
      setAuthError(res.error);
    } else {
      router.replace(AUTH_ROUTES.petSetup);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-petepet-cream">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow px-6 pb-8 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.replace("/")}
              className="rounded-full border-2 border-petepet-ink bg-white px-3.5 py-1.5"
            >
              <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                Back
              </Text>
            </Pressable>
            <Text className="font-fredoka-bold text-xl text-petepet-primary">
              PetePet
            </Text>
          </View>

          {/* Upper interactive animal reaction */}
          <View className="mt-5 items-center gap-3">
            <PetSpeechBubble text={visual.bubble} tailPosition="bottom-left" />
            <View className="h-40 w-40 overflow-hidden rounded-[44px] border-4 border-white bg-white shadow-sm">
              <Image
                source={visual.source}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            </View>
          </View>

          <View className="mt-5 gap-3">
            <Text className="font-fredoka-bold text-3xl text-petepet-ink">
              Welcome back!
            </Text>

            {!isConfigured && (
              <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-butter p-3.5">
                <Text className="font-jakarta-bold text-xs text-petepet-ink">
                  Supabase credentials not configured in apps/mobile/.env
                </Text>
              </View>
            )}

            {authError && (
              <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/70 p-3.5">
                <Text className="font-fredoka-bold text-base text-petepet-ink">
                  Well, that was awkward.
                </Text>
                <Text className="mt-0.5 font-jakarta-medium text-xs text-petepet-ink">
                  {authError}
                </Text>
              </View>
            )}

            {loginSuccess && (
              <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-3.5">
                <Text className="font-jakarta-bold text-xs text-petepet-ink">
                  Welcome back, human! Taking you to your pet setup...
                </Text>
              </View>
            )}

            <View className="gap-1.5">
              <Text className="font-jakarta-semibold text-sm text-petepet-ink">
                Email address
              </Text>
              <TextInput
                value={email}
                onFocus={() => setPasswordFocused(false)}
                onChangeText={(t) => {
                  setEmail(t);
                  if (authError) setAuthError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="human@petepet.app"
                className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 font-jakarta text-sm text-petepet-ink"
              />
              {fieldErrors.email && (
                <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                  {fieldErrors.email}
                </Text>
              )}
            </View>

            <View className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <Text className="font-jakarta-semibold text-sm text-petepet-ink">
                  Password
                </Text>
                <Pressable onPress={() => router.push(AUTH_ROUTES.forgotPassword)}>
                  <Text className="font-jakarta-semibold text-xs text-petepet-primary">
                    Forgot password?
                  </Text>
                </Pressable>
              </View>

              <View className="flex-row items-center rounded-2xl border-2 border-petepet-ink bg-white pr-3">
                <TextInput
                  value={password}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (authError) setAuthError(null);
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  placeholder="Enter your password"
                  className="flex-1 px-4 py-3 font-jakarta text-sm text-petepet-ink"
                />
                <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                  <Text className="font-jakarta-bold text-xs text-petepet-primary">
                    {showPassword ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </View>

              {fieldErrors.password && (
                <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                  {fieldErrors.password}
                </Text>
              )}
            </View>

            <View className="mt-2 gap-3">
              <InteractiveButton
                label={submitting ? "Checking with the cat..." : "Sign In"}
                variant="primary"
                onPress={handleLogin}
              />
              <InteractiveButton
                label="Continue with Google"
                variant="secondary"
                onPress={handleGoogle}
              />
            </View>

            <View className="mt-2 flex-row items-center justify-center gap-1">
              <Text className="font-jakarta text-sm text-petepet-text-muted">
                New to PetePet?
              </Text>
              <Pressable onPress={() => router.replace(AUTH_ROUTES.signup)}>
                <Text className="font-jakarta-bold text-sm text-petepet-primary">
                  Create an account
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
