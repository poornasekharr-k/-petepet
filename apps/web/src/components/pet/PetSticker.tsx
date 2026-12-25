"use client";

import type { PetCharacterId } from "@petepet/types";

const CHARACTER_IMAGE_MAP: Record<PetCharacterId, { src: string; alt: string }> = {
  cat: { src: "/icons/app-icon-1024.png", alt: "PetePet curious tabby cat" },
  doge: { src: "/images/doge-welcome.jpg", alt: "Doge welcoming you to PetePet" },
  mira: { src: "/images/mira-husky.webp", alt: "MIRA the pointing Husky AI assistant" },
  family: { src: "/images/pet-family.jpg", alt: "The PetePet animal family" },
};

interface PetStickerProps {
  character: PetCharacterId;
  className?: string;
  imgClassName?: string;
  rotationClass?: string;
  onTap?: () => void;
  tapLabel?: string;
}

export function PetSticker({
  character,
  className = "",
  imgClassName = "",
  rotationClass = "",
  onTap,
  tapLabel,
}: PetStickerProps) {
  const asset = CHARACTER_IMAGE_MAP[character];

  const content = (
    <div
      className={`petepet-sticker-enter relative overflow-hidden rounded-[28px] border-[5px] border-white bg-white shadow-[0_8px_0_rgba(32,32,32,0.14)] ring-2 ring-petepet-ink ${rotationClass} ${className}`}
    >
      <img
        src={asset.src}
        alt={asset.alt}
        className={`h-full w-full object-cover select-none ${imgClassName}`}
        draggable={false}
      />
    </div>
  );

  if (onTap) {
    return (
      <button
        type="button"
        onClick={onTap}
        aria-label={tapLabel ?? `Tap ${asset.alt} for another reaction`}
        className="group block cursor-pointer text-left transition-transform duration-150 hover:scale-[1.015] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petepet-ink focus-visible:ring-offset-4 rounded-[32px] motion-reduce:transition-none"
      >
        {content}
      </button>
    );
  }

  return content;
}
