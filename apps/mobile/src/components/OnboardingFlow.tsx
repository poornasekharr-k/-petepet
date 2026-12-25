import { useCallback, useRef, useState } from "react";
import {
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ONBOARDING_SLIDES } from "@petepet/shared";
import {
  HandDrawnArrow,
  InteractiveButton,
  MotionLinesDoodle,
  PawPrintDoodle,
  PetReaction,
  SparkleStarDoodle,
} from "@/components/pet";

interface OnboardingFlowProps {
  onFinish: () => void;
}

export function OnboardingFlow({ onFinish }: OnboardingFlowProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const { height } = useWindowDimensions();

  const slide = ONBOARDING_SLIDES[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_SLIDES.length - 1;
  const isCompactScreen = height < 720;

  const handleNext = useCallback(() => {
    if (isLast) {
      onFinish();
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, ONBOARDING_SLIDES.length - 1));
  }, [isLast, onFinish]);

  const handleBack = useCallback(() => {
    if (isFirst) {
      return;
    }
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, [isFirst]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) =>
        Math.abs(gestureState.dx) > 24 && Math.abs(gestureState.dy) < 28,
      onPanResponderRelease: (_evt, gestureState) => {
        if (gestureState.dx < -45) {
          setStepIndex((prev) => {
            if (prev >= ONBOARDING_SLIDES.length - 1) {
              onFinish();
              return prev;
            }
            return prev + 1;
          });
        } else if (gestureState.dx > 45) {
          setStepIndex((prev) => Math.max(prev - 1, 0));
        }
      },
    })
  ).current;

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: slide.backgroundColor }}
      {...panResponder.panHandlers}
    >
      {/* Top navigation bar */}
      <View className="flex-row items-center justify-between px-5 pb-2 pt-2">
        <View className="min-w-[68px]">
          {!isFirst ? (
            <Pressable
              onPress={handleBack}
              className="self-start rounded-full border-2 border-petepet-ink bg-white px-3.5 py-1.5 active:bg-petepet-cream"
            >
              <Text className="font-jakarta-semibold text-xs text-petepet-ink">
                Back
              </Text>
            </Pressable>
          ) : (
            <View className="self-start rounded-full border-2 border-petepet-ink bg-white px-3 py-1">
              <Text className="font-fredoka-bold text-xs text-petepet-primary">
                PetePet
              </Text>
            </View>
          )}
        </View>

        {/* Interactive progress indicators */}
        <View className="flex-row items-center gap-2">
          {ONBOARDING_SLIDES.map((item, idx) => {
            const active = idx === stepIndex;
            return (
              <Pressable
                key={item.id}
                onPress={() => setStepIndex(idx)}
                accessibilityLabel={`Step ${item.stepNumber}`}
                className={`h-3 rounded-full border-2 border-petepet-ink ${
                  active ? "w-8 bg-petepet-primary" : "w-3 bg-white"
                }`}
              />
            );
          })}
        </View>

        <Pressable onPress={onFinish} className="min-w-[68px] items-end py-1.5">
          <Text className="font-jakarta-semibold text-sm text-petepet-ink">Skip</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerClassName="flex-grow justify-between px-6 pb-8 pt-3"
        showsVerticalScrollIndicator={false}
      >
        {/* Upper expressive animal photography */}
        <View className="relative pt-2">
          <View className="absolute -right-1 top-2 z-10">
            {slide.stepNumber === 2 ? (
              <MotionLinesDoodle size={30} color="#202020" />
            ) : (
              <SparkleStarDoodle size={24} color="#FFFFFF" />
            )}
          </View>

          <PetReaction
            character={slide.character}
            context={slide.dialogueContext}
            initialText={slide.speechBubble}
            imageHeight={isCompactScreen ? 195 : slide.stepNumber === 2 ? 220 : 250}
            rotationDeg={slide.stepNumber === 1 ? 1.5 : slide.stepNumber === 2 ? -1 : 1}
          />
        </View>

        {/* Lower expressive typography & thumb-friendly CTA */}
        <View className="mt-5 gap-3">
          <View className="flex-row items-center justify-between">
            <View className="rounded-full border-2 border-petepet-ink bg-white px-3 py-1">
              <Text className="font-jakarta-bold text-xs text-petepet-ink">
                0{slide.stepNumber} / 0{ONBOARDING_SLIDES.length}
              </Text>
            </View>
            <PawPrintDoodle size={22} color="rgba(32,32,32,0.22)" />
          </View>

          <Text className="font-fredoka-bold text-4xl leading-[42px] text-petepet-ink">
            {slide.heading}
          </Text>

          <Text className="font-jakarta-medium text-base leading-6 text-petepet-ink/85">
            {slide.supportingText}
          </Text>

          <View className="mt-3 gap-2">
            {slide.stepNumber === 1 && (
              <View className="ml-2">
                <HandDrawnArrow width={48} height={32} color="#202020" />
              </View>
            )}
            <InteractiveButton
              label={slide.ctaLabel}
              onPress={handleNext}
              variant="primary"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
