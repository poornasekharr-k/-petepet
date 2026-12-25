import { Text, View } from "react-native";

interface PetSpeechBubbleProps {
  text: string;
  tailPosition?: "bottom-left" | "bottom-right" | "top-left";
}

export function PetSpeechBubble({
  text,
  tailPosition = "bottom-left",
}: PetSpeechBubbleProps) {
  return (
    <View className="relative self-start rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 shadow-sm">
      <Text className="font-jakarta-semibold text-sm text-petepet-ink">{text}</Text>
      {tailPosition === "bottom-left" && (
        <View className="absolute -bottom-2 left-5 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 border-petepet-ink bg-white" />
      )}
      {tailPosition === "bottom-right" && (
        <View className="absolute -bottom-2 right-5 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 border-petepet-ink bg-white" />
      )}
      {tailPosition === "top-left" && (
        <View className="absolute -top-2 left-5 h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-petepet-ink bg-white" />
      )}
    </View>
  );
}
