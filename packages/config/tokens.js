/**
 * PetePet Design System Tokens (Shared across Web and Mobile).
 * Palette: Warm, colourful, playful, editorial pet-first identity.
 */
const PETEPET_TOKENS = {
  colors: {
    cream: "#FFF9EF",
    butterYellow: "#FFE588",
    softPeach: "#FFB89A",
    mintGreen: "#BDE8C8",
    lavender: "#D9CCFF",
    primary: "#287A5B",
    primaryDark: "#1F6148",
    nearBlack: "#202020",
    // Semantic aliases
    background: "#FFF9EF",
    secondary: "#BDE8C8",
    accent: "#FFB89A",
    text: "#202020",
    textMuted: "#4B524F",
    surface: "#FFFFFF",
    border: "#202020",
  },
  typography: {
    displayFont: "Fredoka",
    bodyFont: "Plus Jakarta Sans",
    weights: {
      regular: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
  },
  radii: {
    card: 24,
    icon: 24,
    button: 18,
    pill: 9999,
  },
};

module.exports = { PETEPET_TOKENS };
