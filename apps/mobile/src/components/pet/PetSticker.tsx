import { Image, Pressable, View, type ImageSourcePropType } from "react-native";
import type { PetCharacterId } from "@petepet/types";

const CHARACTER_SOURCES: Record<PetCharacterId, ImageSourcePropType> = {
  cat: require("../../../assets/icon.png"),
  doge: require("../../../assets/images/doge-welcome.jpg"),
  mira: require("../../../assets/images/mira-husky.webp"),
  family: require("../../../assets/images/pet-family.jpg"),
};

interface PetStickerProps {
  character: PetCharacterId;
  height?: number;
  width?: number | "100%";
  rotationDeg?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function PetSticker({
  character,
  height = 240,
  width = "100%",
  rotationDeg = 0,
  onPress,
  accessibilityLabel,
}: PetStickerProps) {
  const frame = (
    <View
      className="overflow-hidden rounded-[26px] border-4 border-white bg-white"
      style={{
        width,
        height,
        transform: [{ rotate: `${rotationDeg}deg` }],
        shadowColor: "#202020",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.18,
        shadowRadius: 0,
        elevation: 5,
      }}
    >
      <Image
        source={CHARACTER_SOURCES[character]}
        accessibilityLabel={accessibilityLabel ?? `${character} photo`}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? "Tap pet for another reaction"}
        className="active:scale-[0.98]"
      >
        {frame}
      </Pressable>
    );
  }

  return frame;
}
