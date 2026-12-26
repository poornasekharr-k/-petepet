import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AUTH_ROUTES, isValidEmail } from "@petepet/shared";
import { getMobileSupabaseClient } from "@/lib/supabase";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

export default function MobileForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!isValidEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const supabase = getMobileSupabaseClient();
    if (!supabase) {
      setErrorMsg("Supabase is not configured in apps/mobile/.env.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: "petepet://auth/recover",
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSent(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-petepet-lavender px-6 py-4">
      <Pressable
        onPress={() => router.back()}
        className="self-start rounded-full border-2 border-petepet-ink bg-white px-3.5 py-1.5"
      >
        <Text className="font-jakarta-semibold text-xs text-petepet-ink">Back</Text>
      </Pressable>

      <View className="my-auto gap-4 rounded-[26px] border-2 border-petepet-ink bg-petepet-cream p-6">
        <PetSpeechBubble text="Forgot the secret treat word?" />
        <Text className="font-fredoka-bold text-3xl text-petepet-ink">
          Reset your password
        </Text>
        <Text className="font-jakarta text-sm text-petepet-text-muted">
          Enter your email and we&apos;ll send a reset link.
        </Text>

        {errorMsg && (
          <View className="rounded-xl border-2 border-petepet-ink bg-petepet-peach/70 p-3">
            <Text className="font-jakarta-semibold text-xs text-petepet-ink">
              {errorMsg}
            </Text>
          </View>
        )}

        {sent ? (
          <View className="gap-3 rounded-xl border-2 border-petepet-ink bg-petepet-mint/70 p-4">
            <Text className="font-jakarta text-xs leading-5 text-petepet-ink">
              If an account exists for {email}, a reset link has been sent.
            </Text>
            <InteractiveButton
              label="Back to Sign In"
              onPress={() => router.replace(AUTH_ROUTES.login)}
            />
          </View>
        ) : (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="human@petepet.app"
              className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 font-jakarta text-sm text-petepet-ink"
            />
            <InteractiveButton
              label={submitting ? "Sending..." : "Send Reset Link"}
              onPress={handleSubmit}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
