"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface InteractiveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  children: ReactNode;
}

export function InteractiveButton({
  variant = "primary",
  size = "lg",
  className = "",
  children,
  ...props
}: InteractiveButtonProps) {
  const variantClasses =
    variant === "primary"
      ? "bg-petepet-primary text-white border-2 border-petepet-ink shadow-[0_4px_0_#202020] hover:bg-petepet-primary-dark active:translate-y-0.5 active:shadow-[0_2px_0_#202020]"
      : variant === "secondary"
        ? "bg-white text-petepet-ink border-2 border-petepet-ink shadow-[0_4px_0_#202020] hover:bg-petepet-cream active:translate-y-0.5 active:shadow-[0_2px_0_#202020]"
        : "bg-transparent text-petepet-ink hover:bg-black/5 active:scale-[0.98]";

  const sizeClasses =
    size === "lg" ? "px-6 py-3.5 text-base rounded-button" : "px-4 py-2 text-sm rounded-xl";

  return (
    <button
      className={`inline-flex items-center justify-center gap-2.5 font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petepet-ink focus-visible:ring-offset-2 disabled:opacity-60 motion-reduce:transition-none ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
