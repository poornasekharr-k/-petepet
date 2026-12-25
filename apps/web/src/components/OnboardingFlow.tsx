"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
  const touchStartX = useRef<number | null>(null);

  const slide = ONBOARDING_SLIDES[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_SLIDES.length - 1;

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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        handleNext();
      } else if (event.key === "ArrowLeft") {
        handleBack();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleBack, handleNext]);

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) {
      return;
    }
    const deltaX = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;

    if (deltaX < -50) {
      handleNext();
    } else if (deltaX > 50) {
      handleBack();
    }
  };

  const isVisualLeftOnDesktop = slide.stepNumber === 2;

  return (
    <div
      style={{ backgroundColor: slide.backgroundColor }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-screen w-full flex-col overflow-x-hidden transition-colors duration-300 motion-reduce:transition-none"
    >
      {/* Organic decorative background shape */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: slide.accentColor }}
        className={`pointer-events-none absolute -z-0 opacity-65 transition-all duration-500 motion-reduce:transition-none ${
          slide.stepNumber === 1
            ? "-right-24 top-16 h-80 w-80 rounded-[44%_56%_62%_38%/48%_42%_58%_52%] lg:h-[28rem] lg:w-[28rem]"
            : slide.stepNumber === 2
              ? "-left-20 bottom-12 h-80 w-80 rounded-[58%_42%_45%_55%/40%_60%_40%_60%] lg:h-[28rem] lg:w-[28rem]"
              : "right-10 -bottom-24 h-80 w-80 rounded-[52%_48%_38%_62%/55%_45%_55%_45%] lg:h-[28rem] lg:w-[28rem]"
        }`}
      />

      {/* Consistent top navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6 lg:px-12 lg:pt-8">
        <div className="flex items-center gap-3">
          {!isFirst ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Previous onboarding screen"
              className="inline-flex h-10 items-center gap-1.5 rounded-pill border-2 border-petepet-ink bg-white px-3.5 text-sm font-semibold text-petepet-ink shadow-[0_2px_0_#202020] transition hover:bg-petepet-cream active:translate-y-0.5"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-1.5 text-sm font-bold text-petepet-primary shadow-[0_2px_0_#202020]">
              <img
                src="/icons/app-icon-1024.png"
                alt=""
                className="h-5 w-5 rounded-md object-cover"
              />
              <span className="font-display">PetePet</span>
            </div>
          )}
        </div>

        {/* Interactive progress indicators */}
        <nav aria-label="Onboarding progress" className="flex items-center gap-2">
          {ONBOARDING_SLIDES.map((item, idx) => {
            const active = idx === stepIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Go to step ${item.stepNumber}`}
                aria-current={active ? "step" : undefined}
                className={`h-3 rounded-pill border-2 border-petepet-ink transition-all duration-200 ${
                  active ? "w-9 bg-petepet-primary" : "w-3 bg-white hover:bg-white/80"
                }`}
              />
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onFinish}
          className="inline-flex h-10 items-center rounded-pill px-4 text-sm font-semibold text-petepet-ink underline-offset-4 hover:underline"
        >
          Skip
        </button>
      </header>

      {/* Main editorial layout: mobile top-image, desktop full-viewport asymmetric split */}
      <main
        key={slide.id}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-8 lg:px-12 lg:py-10"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Visual column */}
          <div
            className={`relative flex flex-col items-center justify-center lg:col-span-6 ${
              isVisualLeftOnDesktop ? "lg:order-1" : "lg:order-2"
            }`}
          >
            {/* Playful doodles */}
            <SparkleStarDoodle
              className="pointer-events-none absolute -left-2 top-6 z-10 h-8 w-8 text-white lg:left-2"
            />
            <PawPrintDoodle
              className="pointer-events-none absolute -bottom-2 right-6 z-10 h-8 w-8 rotate-12 text-petepet-ink/20"
            />
            {slide.stepNumber === 2 && (
              <MotionLinesDoodle className="pointer-events-none absolute -right-2 top-4 z-10 h-10 w-10 text-petepet-ink" />
            )}

            <PetReaction
              character={slide.character}
              context={slide.dialogueContext}
              initialText={slide.speechBubble}
              bubblePosition={slide.stepNumber === 3 ? "top-right" : "top-left"}
              rotationClass={
                slide.stepNumber === 1
                  ? "rotate-2"
                  : slide.stepNumber === 2
                    ? "-rotate-1"
                    : "rotate-1"
              }
              stickerClassName={
                slide.stepNumber === 2
                  ? "w-full max-w-[360px] aspect-[16/10] sm:max-w-[460px] lg:max-w-[540px]"
                  : "w-full max-w-[310px] aspect-[4/3.6] sm:max-w-[380px] lg:max-w-[440px]"
              }
            />
          </div>

          {/* Copy + CTA column */}
          <div
            className={`flex flex-col items-start lg:col-span-6 ${
              isVisualLeftOnDesktop ? "lg:order-2 lg:pl-6" : "lg:order-1 lg:pr-6"
            }`}
          >
            <span className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-petepet-ink shadow-[0_2px_0_#202020]">
              0{slide.stepNumber} / 0{ONBOARDING_SLIDES.length}
            </span>

            <h1 className="mt-5 whitespace-pre-line font-display text-5xl font-bold leading-[1.03] tracking-tight text-petepet-ink sm:text-6xl lg:text-7xl">
              {slide.heading}
            </h1>

            <p className="mt-5 max-w-lg text-lg font-medium leading-relaxed text-petepet-ink/85 sm:text-xl">
              {slide.supportingText}
            </p>

            <div className="relative mt-8 flex flex-wrap items-center gap-4">
              {slide.stepNumber === 1 && (
                <HandDrawnArrow className="hidden h-12 w-16 -rotate-6 text-petepet-ink sm:block" />
              )}

              <InteractiveButton onClick={handleNext} variant="primary" size="lg">
                <span>{slide.ctaLabel}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </InteractiveButton>
            </div>

            <p className="mt-5 hidden text-xs font-medium text-petepet-ink/60 lg:block">
              Tip: Use Left / Right arrow keys or click the dots above to navigate.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
