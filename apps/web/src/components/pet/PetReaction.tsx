"use client";

import { useState } from "react";
import type { InteractionContext, PetCharacterId } from "@petepet/types";
import { getDialogueForContext, getNextDialogueIndex } from "@petepet/shared";
import { PetSpeechBubble } from "./PetSpeechBubble";
import { PetSticker } from "./PetSticker";
import { PawPrintDoodle } from "./PetDoodle";

interface PetReactionProps {
  character: PetCharacterId;
  context: InteractionContext;
  initialText?: string;
  bubblePosition?: "top-left" | "top-right" | "bottom-left";
  stickerClassName?: string;
  imgClassName?: string;
  rotationClass?: string;
  showTapHint?: boolean;
}

export function PetReaction({
  character,
  context,
  initialText,
  bubblePosition = "top-left",
  stickerClassName = "",
  imgClassName = "",
  rotationClass = "",
  showTapHint = true,
}: PetReactionProps) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [tapBurstKey, setTapBurstKey] = useState(0);

  const currentDialogue =
    dialogueIndex === 0 && initialText
      ? initialText
      : getDialogueForContext(context, dialogueIndex).text;

  const handleTap = () => {
    setDialogueIndex((prev) => getNextDialogueIndex(context, prev));
    setTapBurstKey((prev) => prev + 1);
  };

  const bubblePositionClasses =
    bubblePosition === "top-right"
      ? "-top-5 right-2 sm:right-6"
      : bubblePosition === "bottom-left"
        ? "-bottom-4 left-2 sm:left-4"
        : "-top-5 left-2 sm:left-6";

  return (
    <div className="relative inline-block">
      <PetSticker
        character={character}
        onTap={handleTap}
        className={stickerClassName}
        imgClassName={imgClassName}
        rotationClass={rotationClass}
      />

      <div className={`pointer-events-none absolute z-20 ${bubblePositionClasses}`}>
        <PetSpeechBubble
          text={currentDialogue}
          tailPosition={bubblePosition === "bottom-left" ? "top-left" : "bottom-left"}
        />
      </div>

      {tapBurstKey > 0 && (
        <div
          key={tapBurstKey}
          aria-hidden="true"
          className="petepet-paw-burst pointer-events-none absolute right-6 top-6 z-30 text-petepet-ink"
        >
          <PawPrintDoodle className="h-7 w-7" />
        </div>
      )}

      {showTapHint && (
        <p className="mt-3 text-center text-xs font-semibold tracking-wide text-petepet-ink/70">
          Tap the pet for another line
        </p>
      )}
    </div>
  );
}
