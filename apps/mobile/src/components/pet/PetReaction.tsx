import { useState } from "react";
import { Text, View } from "react-native";
import type { InteractionContext, PetCharacterId } from "@petepet/types";
import { getDialogueForContext, getNextDialogueIndex } from "@petepet/shared";
import { PawPrintDoodle } from "./PetDoodle";
import { PetSpeechBubble } from "./PetSpeechBubble";
import { PetSticker } from "./PetSticker";

interface PetReactionProps {
  character: PetCharacterId;
  context: InteractionContext;
  initialText?: string;
  imageHeight?: number;
  rotationDeg?: number;
}

export function PetReaction({
  character,
  context,
  initialText,
  imageHeight = 230,
  rotationDeg = 0,
}: PetReactionProps) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [tapCount, setTapCount] = useState(0);

  const currentDialogue =
    dialogueIndex === 0 && initialText
      ? initialText
      : getDialogueForContext(context, dialogueIndex).text;

  const handleTap = () => {
    setDialogueIndex((prev) => getNextDialogueIndex(context, prev));
    setTapCount((prev) => prev + 1);
  };

  return (
    <View className="w-full">
      <View className="z-20 mb-3 self-start">
        <PetSpeechBubble text={currentDialogue} tailPosition="bottom-left" />
      </View>

      <View className="relative">
        <PetSticker
          character={character}
          height={imageHeight}
          rotationDeg={rotationDeg}
          onPress={handleTap}
        />
        {tapCount > 0 && (
          <View className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5">
            <PawPrintDoodle size={18} color="#287A5B" />
          </View>
        )}
      </View>

      <Text className="mt-2.5 text-center font-jakarta-medium text-xs text-petepet-ink/70">
        Tap the pet for another line
      </Text>
    </View>
  );
}
