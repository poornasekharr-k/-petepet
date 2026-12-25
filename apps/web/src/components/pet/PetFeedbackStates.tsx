"use client";

import type { InteractionContext, PetCharacterId } from "@petepet/types";
import { getDialogueForContext } from "@petepet/shared";
import { PetSpeechBubble } from "./PetSpeechBubble";
import { PawPrintDoodle } from "./PetDoodle";

export function ContextualPetMessage({
  context,
  visitCount = 0,
  className = "",
}: {
  context: InteractionContext;
  visitCount?: number;
  className?: string;
}) {
  const dialogue = getDialogueForContext(context, visitCount);
  return <PetSpeechBubble text={dialogue.text} className={className} />;
}

export function PeekingPet({
  character = "cat",
  context = "app_open",
  className = "",
}: {
  character?: PetCharacterId;
  context?: InteractionContext;
  className?: string;
}) {
  const dialogue = getDialogueForContext(context, 0);
  const src =
    character === "mira"
      ? "/images/mira-husky.webp"
      : character === "doge"
        ? "/images/doge-welcome.jpg"
        : "/icons/app-icon-1024.png";

  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <img
        src={src}
        alt={dialogue.character}
        className="h-14 w-14 rounded-t-2xl border-2 border-b-0 border-petepet-ink object-cover"
      />
      <PetSpeechBubble text={dialogue.text} tailPosition="left" className="mb-2" />
    </div>
  );
}

export function FunnyLoading({ label }: { label?: string }) {
  const message = label ?? getDialogueForContext("loading", 0).text;
  return (
    <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-petepet-ink bg-petepet-butter px-4 py-3 text-sm font-semibold text-petepet-ink">
      <PawPrintDoodle className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
      <span>{message}</span>
    </div>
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
    <div className="flex flex-col items-center gap-3 rounded-card border-2 border-petepet-ink bg-white p-6 text-center">
      <PetSpeechBubble text={dialogue.text} />
      <p className="font-display text-lg font-semibold text-petepet-ink">{title}</p>
    </div>
  );
}

export function PetCelebration({ message }: { message?: string }) {
  const text = message ?? getDialogueForContext("task_completed", 0).text;
  return (
    <div className="inline-flex items-center gap-2 rounded-pill border-2 border-petepet-ink bg-petepet-mint px-4 py-2 text-sm font-semibold text-petepet-ink">
      <PawPrintDoodle className="h-4 w-4 text-petepet-primary" />
      <span>{text}</span>
    </div>
  );
}
