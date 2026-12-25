const { PETEPET_TOKENS } = require("../tokens");

/**
 * Shared Tailwind CSS v3 preset for PetePet (web + mobile via NativeWind v4).
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        petepet: {
          cream: PETEPET_TOKENS.colors.cream,
          butter: PETEPET_TOKENS.colors.butterYellow,
          peach: PETEPET_TOKENS.colors.softPeach,
          mint: PETEPET_TOKENS.colors.mintGreen,
          lavender: PETEPET_TOKENS.colors.lavender,
          primary: PETEPET_TOKENS.colors.primary,
          "primary-dark": PETEPET_TOKENS.colors.primaryDark,
          ink: PETEPET_TOKENS.colors.nearBlack,
          background: PETEPET_TOKENS.colors.background,
          secondary: PETEPET_TOKENS.colors.secondary,
          accent: PETEPET_TOKENS.colors.accent,
          text: PETEPET_TOKENS.colors.text,
          "text-muted": PETEPET_TOKENS.colors.textMuted,
          surface: PETEPET_TOKENS.colors.surface,
          border: PETEPET_TOKENS.colors.border,
          status: {
            success: "#1F6E4A",
            warning: "#B45309",
            error: "#B91C1C",
            info: "#0369A1",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta-sans)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["var(--font-fredoka)", "Fredoka", "Plus Jakarta Sans", "sans-serif"],
        fredoka: ["var(--font-fredoka)", "Fredoka", "sans-serif"],
        "fredoka-semibold": ["Fredoka_600SemiBold", "Fredoka", "sans-serif"],
        "fredoka-bold": ["Fredoka_700Bold", "Fredoka", "sans-serif"],
        jakarta: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        "jakarta-medium": ["PlusJakartaSans_500Medium", "Plus Jakarta Sans", "sans-serif"],
        "jakarta-semibold": ["PlusJakartaSans_600SemiBold", "Plus Jakarta Sans", "sans-serif"],
        "jakarta-bold": ["PlusJakartaSans_700Bold", "Plus Jakarta Sans", "sans-serif"],
      },
      borderRadius: {
        card: `${PETEPET_TOKENS.radii.card}px`,
        icon: `${PETEPET_TOKENS.radii.icon}px`,
        button: `${PETEPET_TOKENS.radii.button}px`,
        pill: `${PETEPET_TOKENS.radii.pill}px`,
      },
    },
  },
};
