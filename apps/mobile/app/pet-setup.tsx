import { useEffect } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { AUTH_ROUTES } from "@petepet/shared";
import { useAuth } from "@/context/AuthContext";
import { PetSpeechBubble } from "@/components/pet";

export default function MobilePetSetupScreen() {
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(AUTH_ROUTES.login);
    }
  }, [loading, router, user]);

  if (loading || !user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-petepet-cream">
        <Text className="font-fredoka-bold text-xl text-petepet-primary">
          Checking session...
        </Text>
      </SafeAreaView>
    );
  }

  const displayName =
    profile?.fullName?.trim() ||
    user.email?.split("@")[0] ||
    "Human";

  const handleLogout = async () => {
    await signOut();
    router.replace(AUTH_ROUTES.login);
  };

  return (
    <SafeAreaView className="flex-1 justify-between bg-petepet-cream px-6 py-6">
      <View className="flex-row items-center justify-between">
        <Text className="font-fredoka-bold text-2xl text-petepet-primary">
          PetePet
        </Text>
        <Pressable
          onPress={handleLogout}
          className="rounded-full border-2 border-petepet-ink bg-white px-4 py-2 active:bg-petepet-butter"
        >
          <Text className="font-jakarta-bold text-xs text-petepet-ink">Log Out</Text>
        </Pressable>
      </View>

      <View className="items-center gap-4">
        <PetSpeechBubble text="Welcome back, human!" />
        <View className="h-44 w-44 overflow-hidden rounded-[44px] border-4 border-white bg-white shadow-sm">
          <Image
            source={require("../assets/images/laughing-dog.webp")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        </View>
        <Text className="text-center font-fredoka-bold text-3xl text-petepet-ink">
          Hey {displayName}, ready to register your first pet?
        </Text>
        <Text className="text-center font-jakarta text-sm text-petepet-text-muted">
          Signed in as {user.email}. Multiple pet profiles will unlock in Module 2.
        </Text>
      </View>

      <View className="rounded-2xl border-2 border-petepet-ink bg-petepet-mint p-4">
        <Text className="font-jakarta-bold text-sm text-petepet-ink">
          Pet Registration Entry
        </Text>
        <Text className="mt-1 font-jakarta text-xs text-petepet-ink/80">
          Protected route active · Profile synced
        </Text>
      </View>
    </SafeAreaView>
  );
}
