import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { APP_INFO, AUTH_ROUTES } from "@petepet/shared";
import { InteractiveButton, PeekingPet } from "@/components/pet";

interface AccountEntryViewProps {
  onReplayOnboarding: () => void;
}

export function AccountEntryView({ onReplayOnboarding }: AccountEntryViewProps) {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-petepet-cream">
      <ScrollView
        contentContainerClassName="flex-grow justify-between px-6 py-8"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5">
            <Image
              source={require("../../assets/icon.png")}
              className="h-9 w-9 rounded-xl border-2 border-petepet-ink"
              resizeMode="cover"
            />
            <Text className="font-fredoka-bold text-2xl text-petepet-primary">
              {APP_INFO.name}
            </Text>
          </View>

          <Pressable
            onPress={onReplayOnboarding}
            className="rounded-full border-2 border-petepet-ink bg-white px-3.5 py-1.5 active:bg-petepet-butter"
          >
            <Text className="font-jakarta-semibold text-xs text-petepet-ink">
              Replay Onboarding
            </Text>
          </Pressable>
        </View>

        <View className="my-6 gap-4">
          <View className="self-start rounded-full border-2 border-petepet-ink bg-petepet-mint px-3.5 py-1">
            <Text className="font-jakarta-bold text-xs text-petepet-ink">
              Ready to join the pack
            </Text>
          </View>

          <Text className="font-fredoka-bold text-4xl leading-[42px] text-petepet-ink">
            Your pets are ready when you are.
          </Text>

          <Text className="font-jakarta-medium text-base leading-6 text-petepet-text-muted">
            {APP_INFO.tagline} Create an account or sign in to continue into PetePet.
          </Text>

          <View className="mt-2 gap-3">
            <InteractiveButton
              label="Create Account"
              variant="primary"
              onPress={() => router.push(AUTH_ROUTES.signup)}
            />
            <InteractiveButton
              label="Sign In"
              variant="secondary"
              onPress={() => router.push(AUTH_ROUTES.login)}
            />
          </View>
        </View>

        <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-butter p-4">
          <PeekingPet character="mira" context="ai_assistant" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
