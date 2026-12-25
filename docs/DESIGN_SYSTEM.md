# PetePet — Design System

> **Status:** Phase 2B — Permanent Visual Identity (`Fredoka` + `Plus Jakarta Sans`, Warm Colourful Palette, Sticker & Doodle System). See `docs/CREATIVE_DIRECTION.md` for full personality and interaction rules.

---

## 1. Shared Token Strategy

Reusable design tokens are defined once in `@petepet/config` and consumed by both `apps/web` (Tailwind CSS v3 + `next/font/local`) and `apps/mobile` (NativeWind v4 + `@expo-google-fonts/fredoka` & `@expo-google-fonts/plus-jakarta-sans`):

- Raw JS + TypeScript tokens: `packages/config/tokens.js` & `packages/config/tokens.d.ts`
- Shared Tailwind preset: `packages/config/tailwind/preset.js`

---

## 2. Core Brand Palette

| Token | Hex | Tailwind Class | Usage |
| --- | --- | --- | --- |
| Cream | `#FFF9EF` | `petepet-cream` | Primary warm canvas & splash background |
| Butter Yellow | `#FFE588` | `petepet-butter` | Welcome Screen 1 (Doge) & playful highlights |
| Soft Peach | `#FFB89A` | `petepet-peach` | Warm accent & organic background shapes |
| Mint Green | `#BDE8C8` | `petepet-mint` | Onboarding Screen 2 (Pet Family) & celebration pills |
| Lavender | `#D9CCFF` | `petepet-lavender` | Onboarding Screen 3 (MIRA) & AI highlights |
| Primary Green | `#287A5B` | `petepet-primary` | Brand title, primary CTAs, key actions |
| Primary Dark | `#1F6148` | `petepet-primary-dark` | Hover / pressed primary CTA state |
| Near Black | `#202020` | `petepet-ink` | High-contrast text, crisp outlines, offset shadows |

---

## 3. Typography

- **Display Headings:** `Fredoka` (`500`, `600`, `700`) — `font-display` / `font-fredoka-bold`
- **Body & Controls:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — `font-sans` / `font-jakarta-*`

---

## 4. Shape, Motion & Accessibility

- **Border radii:** Cards `24px` (`rounded-card`), buttons `18px` (`rounded-button`), pills `9999px` (`rounded-pill`).
- **Tactile Outlines:** `2px` `#202020` borders with crisp solid offset shadows (`0 4px 0 #202020`) on primary interactive elements, avoiding heavy blur or glassmorphism.
- **Motion:** Respects `prefers-reduced-motion` (Web) and `AccessibilityInfo.isReduceMotionEnabled()` (Mobile). Never morph or stretch static animal photographs.
