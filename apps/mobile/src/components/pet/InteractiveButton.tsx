import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

interface InteractiveButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: ReactNode;
}

export function InteractiveButton({
  label,
  onPress,
  variant = "primary",
  icon,
}: InteractiveButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center justify-center gap-2 rounded-[18px] border-2 border-petepet-ink px-6 py-4 active:translate-y-0.5 ${
        isPrimary
          ? "bg-petepet-primary active:bg-petepet-primary-dark"
          : "bg-white active:bg-petepet-cream"
      }`}
      style={{
        shadowColor: "#202020",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      }}
    >
      <Text
        className={`font-jakarta-bold text-base ${
          isPrimary ? "text-white" : "text-petepet-ink"
        }`}
      >
        {label}
      </Text>
      {icon ? <View>{icon}</View> : null}
    </Pressable>
  );
}
