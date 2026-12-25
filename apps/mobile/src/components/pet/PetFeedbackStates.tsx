import { Image, Text, View } from "react-native";
import type { InteractionContext, PetCharacterId } from "@petepet/types";
import { getDialogueForContext } from "@petepet/shared";
import { PawPrintDoodle } from "./PetDoodle";
import { PetSpeechBubble } from "./PetSpeechBubble";

export function ContextualPetMessage({
  context,
  visitCount = 0,
}: {
  context: InteractionContext;
  visitCount?: number;
}) {
  const dialogue = getDialogueForContext(context, visitCount);
  return <PetSpeechBubble text={dialogue.text} />;
}

export function PeekingPet({
  character = "cat",
  context = "app_open",
}: {
  character?: PetCharacterId;
  context?: InteractionContext;
}) {
  const dialogue = getDialogueForContext(context, 0);
  const source =
    character === "mira"
      ? require("../../../assets/images/mira-husky.webp")
      : character === "doge"
        ? require("../../../assets/images/doge-welcome.jpg")
        : require("../../../assets/icon.png");

  return (
    <View className="flex-row items-end gap-3">
      <Image
        source={source}
        className="h-14 w-14 rounded-t-2xl border-2 border-b-0 border-petepet-ink"
        resizeMode="cover"
      />
      <View className="flex-1 pb-1">
        <PetSpeechBubble text={dialogue.text} tailPosition="bottom-left" />
      </View>
    </View>
  );
}

export function FunnyLoading({ label }: { label?: string }) {
  const text = label ?? getDialogueForContext("loading", 0).text;
  return (
    <View className="flex-row items-center gap-2.5 self-start rounded-2xl border-2 border-petepet-ink bg-petepet-butter px-4 py-3">
      <PawPrintDoodle size={18} color="#202020" />
      <Text className="font-jakarta-semibold text-sm text-petepet-ink">{text}</Text>
    </View>
  );
}

export function PetEmptyState({
  title,
  context = "empty_notifications",
}: {
  title: string;
  context?: InteractionContext;
}) {
  const dialogue = getDialogueForContext(context, 0);
  return (
    <View className="items-center gap-3 rounded-2xl border-2 border-petepet-ink bg-white p-5">
      <PetSpeechBubble text={dialogue.text} />
      <Text className="font-fredoka-semibold text-lg text-petepet-ink">{title}</Text>
    </View>
  );
}

export function PetCelebration({ message }: { message?: string }) {
  const text = message ?? getDialogueForContext("task_completed", 0).text;
  return (
    <View className="flex-row items-center gap-2 self-start rounded-full border-2 border-petepet-ink bg-petepet-mint px-4 py-2">
      <PawPrintDoodle size={16} color="#287A5B" />
      <Text className="font-jakarta-semibold text-sm text-petepet-ink">{text}</Text>
    </View>
  );
}
