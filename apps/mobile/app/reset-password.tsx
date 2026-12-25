import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AUTH_ROUTES, validatePasswordResetInput } from "@petepet/shared";
import { getMobileSupabaseClient } from "@/lib/supabase";
import { InteractiveButton, PetSpeechBubble } from "@/components/pet";

export default function MobileResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMsg(null);
    const validation = validatePasswordResetInput(password, confirmPassword);
    if (!validation.valid) {
      setErrorMsg(
        validation.errors.password ??
          validation.errors.confirmPassword ??
          "Invalid password."
      );
      return;
    }

    const supabase = getMobileSupabaseClient();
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

    router.replace(AUTH_ROUTES.petSetup);
  };

  return (
    <SafeAreaView className="flex-1 justify-center bg-petepet-butter px-6">
      <View className="gap-4 rounded-[26px] border-2 border-petepet-ink bg-petepet-cream p-6">
        <PetSpeechBubble text="Pick a strong one this time!" />
        <Text className="font-fredoka-bold text-3xl text-petepet-ink">
          Set a new password
        </Text>

        {errorMsg && (
          <View className="rounded-xl border-2 border-petepet-ink bg-petepet-peach/70 p-3">
            <Text className="font-jakarta-semibold text-xs text-petepet-ink">
              {errorMsg}
            </Text>
          </View>
        )}

        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="New password (min 8 chars)"
          className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 font-jakarta text-sm text-petepet-ink"
        />
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          placeholder="Confirm new password"
          className="rounded-2xl border-2 border-petepet-ink bg-white px-4 py-3 font-jakarta text-sm text-petepet-ink"
        />
        <InteractiveButton
          label={submitting ? "Updating..." : "Update Password"}
          onPress={handleSubmit}
        />
      </View>
    </SafeAreaView>
  );
}
