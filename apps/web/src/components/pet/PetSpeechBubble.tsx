"use client";

import type { ReactNode } from "react";

interface PetSpeechBubbleProps {
  text: string;
  tailPosition?: "bottom-left" | "bottom-right" | "top-left" | "left";
  className?: string;
  badge?: ReactNode;
}

export function PetSpeechBubble({
  text,
  tailPosition = "bottom-left",
  className = "",
  badge,
}: PetSpeechBubbleProps) {
  return (
    <div
      key={text}
      className={`petepet-bubble-pop relative inline-block max-w-xs rounded-2xl border-2 border-petepet-ink bg-white px-4 py-2.5 text-sm font-semibold text-petepet-ink shadow-[0_3px_0_#202020] ${className}`}
    >
      <div className="flex items-center gap-2">
        {badge}
        <span>{text}</span>
      </div>
      {tailPosition === "bottom-left" && (
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-6 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 border-petepet-ink bg-white"
        />
      )}
      {tailPosition === "bottom-right" && (
        <span
          aria-hidden="true"
          className="absolute -bottom-2 right-6 h-3.5 w-3.5 rotate-45 border-b-2 border-r-2 border-petepet-ink bg-white"
        />
      )}
      {tailPosition === "top-left" && (
        <span
          aria-hidden="true"
          className="absolute -top-2 left-6 h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-petepet-ink bg-white"
        />
      )}
      {tailPosition === "left" && (
        <span
          aria-hidden="true"
          className="absolute -left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-petepet-ink bg-white"
        />
      )}
    </div>
  );
}
