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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AUTH_ROUTES, validateSignupInput } from "@petepet/shared";
import { getMobileSupabaseClient } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

export default function MobileSignupScreen() {
  const router = useRouter();
  const { isConfigured, signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleSignup = async () => {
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

    const supabase = getMobileSupabaseClient();
    if (!supabase) {
      setAuthError(
        "Supabase is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in apps/mobile/.env."
      );
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: "petepet://auth/confirm",
      },
    });
    setSubmitting(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data.session) {
      router.replace(AUTH_ROUTES.petSetup);
      return;
    }

    setVerificationSent(true);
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
    <SafeAreaView className="flex-1 bg-petepet-mint">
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

          <View className="mt-4 items-center gap-2.5">
            <PetSpeechBubble
              text={verificationSent ? "Check your inbox, VIP human!" : "VIP pet parents only."}
            />
            <View className="h-36 w-36 overflow-hidden rounded-[40px] border-4 border-white bg-white shadow-sm">
              <Image
                source={require("../assets/images/dog-sunglasses.webp")}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            </View>
          </View>

          <View className="mt-4 gap-3 rounded-[26px] border-2 border-petepet-ink bg-petepet-cream p-5">
            <Text className="font-fredoka-bold text-3xl text-petepet-ink">
              Join the coolest pack.
            </Text>
            <Text className="font-jakarta-medium text-sm text-petepet-text-muted">
              Your pets have officially hired you.
            </Text>

            {!isConfigured && (
              <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-butter p-3">
                <Text className="font-jakarta-bold text-xs text-petepet-ink">
                  Supabase credentials not configured in apps/mobile/.env
                </Text>
              </View>
            )}

            {authError && (
              <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-peach/70 p-3">
                <Text className="font-fredoka-bold text-base text-petepet-ink">
                  Well, that was awkward.
                </Text>
                <Text className="mt-0.5 font-jakarta-medium text-xs text-petepet-ink">
                  {authError}
                </Text>
              </View>
            )}

            {verificationSent ? (
              <View className="gap-3 rounded-2xl border-2 border-petepet-ink bg-petepet-mint/70 p-4">
                <Text className="font-jakarta-bold text-sm text-petepet-ink">
                  Verify your email address
                </Text>
                <Text className="font-jakarta text-xs leading-5 text-petepet-ink">
                  We sent a verification link to {email}. Confirm your email, then
                  sign in.
                </Text>
                <InteractiveButton
                  label="Go to Sign In"
                  variant="primary"
                  onPress={() => router.replace(AUTH_ROUTES.login)}
                />
              </View>
            ) : (
              <>
                <View className="gap-1">
                  <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                    Full name
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Alex & Buddy"
                    className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 font-jakarta text-sm text-petepet-ink"
                  />
                  {fieldErrors.fullName && (
                    <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                      {fieldErrors.fullName}
                    </Text>
                  )}
                </View>

                <View className="gap-1">
                  <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                    Email address
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="human@petepet.app"
                    className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 font-jakarta text-sm text-petepet-ink"
                  />
                  {fieldErrors.email && (
                    <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                      {fieldErrors.email}
                    </Text>
                  )}
                </View>

                <View className="gap-1">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                      Password
                    </Text>
                    <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                      <Text className="font-jakarta-bold text-xs text-petepet-primary">
                        {showPassword ? "Hide" : "Show"}
                      </Text>
                    </Pressable>
                  </View>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    placeholder="At least 8 characters"
                    className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 font-jakarta text-sm text-petepet-ink"
                  />
                  {fieldErrors.password && (
                    <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                      {fieldErrors.password}
                    </Text>
                  )}
                </View>

                <View className="gap-1">
                  <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                    Confirm password
                  </Text>
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    placeholder="Re-enter your password"
                    className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 font-jakarta text-sm text-petepet-ink"
                  />
                  {fieldErrors.confirmPassword && (
                    <Text className="font-jakarta-semibold text-xs text-petepet-status-error">
                      {fieldErrors.confirmPassword}
                    </Text>
                  )}
                </View>

                <InteractiveButton
                  label={submitting ? "Creating your pack pass..." : "Create Account"}
                  variant="primary"
                  onPress={handleSignup}
                />
                <InteractiveButton
                  label="Sign up with Google"
                  variant="secondary"
                  onPress={handleGoogle}
                />
              </>
            )}

            <View className="mt-1 flex-row items-center justify-center gap-1">
              <Text className="font-jakarta text-xs text-petepet-text-muted">
                Already have an account?
              </Text>
              <Pressable onPress={() => router.replace(AUTH_ROUTES.login)}>
                <Text className="font-jakarta-bold text-xs text-petepet-primary">
                  Sign in
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
