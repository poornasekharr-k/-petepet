import { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Image, Text, View } from "react-native";
import { APP_INFO } from "@petepet/shared";

interface SplashViewProps {
  onComplete: () => void;
}

export function SplashView({ onComplete }: SplashViewProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!active) {
          return;
        }

        if (reduceMotion) {
          opacity.setValue(1);
          scale.setValue(1);
          timer = setTimeout(() => {
            if (active) {
              onComplete();
            }
          }, 500);
          return;
        }

        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
        ]).start();

        timer = setTimeout(() => {
          Animated.timing(opacity, {
            toValue: 0,
            duration: 240,
            useNativeDriver: true,
          }).start(() => {
            if (active) {
              onComplete();
            }
          });
        }, 950);
      })
      .catch(() => {
        opacity.setValue(1);
        scale.setValue(1);
        timer = setTimeout(() => {
          if (active) {
            onComplete();
          }
        }, 500);
      });

    return () => {
      active = false;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [onComplete, opacity, scale]);

  return (
    <View className="flex-1 items-center justify-center bg-petepet-cream px-6">
      <Animated.View
        style={{ opacity, transform: [{ scale }] }}
        className="items-center gap-5"
      >
        <Image
          source={require("../../assets/icon.png")}
          accessibilityLabel="PetePet app icon"
          className="h-28 w-28 rounded-3xl"
          resizeMode="cover"
        />
        <Text className="font-fredoka-bold text-4xl tracking-tight text-petepet-primary">
          {APP_INFO.name}
        </Text>
      </Animated.View>
    </View>
  );
}
