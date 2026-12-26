# PetePet — Creative Direction & Interaction Personality

> **Permanent Visual Identity & Interaction Standard**  
> Applies to every current and future screen across Web (desktop & mobile), Android, and iOS.

---

## 1. Core Product Personality

**PetePet should feel like an application designed by funny pets for their humans.**

- Entertaining, expressive, unexpected, playful, and emotionally engaging — while remaining polished, useful, and effortless to navigate.
- Users should smile while using the app. Every screen has personality.
- Blend **internet animal meme humour**, **expressive real pet photography**, **premium editorial layouts**, **sticker-based visual design**, **tactile micro-animations**, and **clean, readable hierarchy**.
- **Avoid:** generic AI-generated templates, repetitive corporate dashboards, excessive gradients, glassmorphism, heavy blur shadows, or childish clutter.

---

## 2. Visual Language & Palette

| Token | Hex | Role |
| --- | --- | --- |
| Cream | `#FFF9EF` | Primary warm canvas |
| Butter Yellow | `#FFE588` | Playful highlight / Doge welcome canvas |
| Soft Peach | `#FFB89A` | Warm accent & organic shapes |
| Mint Green | `#BDE8C8` | Fresh care & Pet Family canvas |
| Lavender | `#D9CCFF` | MIRA AI & smart guidance canvas |
| Primary Green | `#287A5B` | Brand identity, primary CTAs, key actions |
| Near Black | `#202020` | High-contrast ink, crisp sticker/card outlines, tactile shadows |

### Typography
- **Display Headings:** `Fredoka` (`500`, `600`, `700`) — oversized, bold, rounded, expressive, paired with intentional asymmetry and generous whitespace.
- **Body & UI Controls:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — crisp, readable hierarchy.

### Visual Elements
- Large expressive real pet photographs inside crisp white-bordered sticker frames (`PetSticker`) with subtle rotation.
- Organic irregular background shapes, hand-drawn SVG arrows, paw-print decorations, sparkle stars, and motion lines (`PetDoodle`).
- Cartoon-style speech bubbles (`PetSpeechBubble`) with crisp `#202020` borders and solid offset shadows.
- Playful rounded buttons with tactile press-down physics (`InteractiveButton`).
- Animals peeking from screen edges (`PeekingPet`) without covering important content.

---

## 3. Pet Character System & Visual Asset Sourcing

Core brand characters use **user-supplied original photographs** and must **never** be replaced:

| Character | Asset | Role | Personality |
| --- | --- | --- | --- |
| **The Cat** | `assets/icons/app-icon.webp` | Official PetePet identity | Curious, dramatic, judgmental, funny |
| **Doge** | `assets/animals/doge-welcome.jpg` | Welcome & entertainment character | Suspicious, sarcastic, unexpectedly funny |
| **MIRA (The Husky)** | `assets/animals/husky-mascot.webp` | AI pet care assistant | Intelligent, confident, helpful, playful |
| **Multiple Pets** | `assets/animals/pet-family.jpg` | Represents the entire PetePet family | Chaotic, warm, bossy, lovable |

### Autonomous Funny Animal Asset Policy
- Agents are permanently authorized to source **funny, expressive, meme-style real animal photographs** (no ordinary stock photos, no watermarks, no hotlinking, no unauthorized copyrighted memes) from Unsplash, Pexels, Pixabay, and verified Wikimedia Commons collections.
- Organize downloaded & optimized assets locally under `assets/animals/` (`reactions/`, `auth/`, `health/`, `dashboard/`, `celebrations/`, `loading/`, `errors/`).
- Prefer sticker-style or background-removed cutouts where appropriate, avoid visible rectangular photo boxes when cutouts work better, preserve natural expressions, and document every asset's license and attribution in `docs/ASSET_CREDITS.md`.
- Throughout the app, animals should appear to interact directly with users via contextual speech bubbles, playful animations, stickers, and hand-drawn elements — while keeping every module visually unique, readable, and calm/professional for medical emergencies and serious health alerts.
- If a specific pose cannot be sourced, continue development with existing suitable assets and report the missing asset rather than blocking progress.

---

## 4. Global Funny Interaction System

Reusable components live in `apps/web/src/components/pet/` and `apps/mobile/src/components/pet/`, backed by centralized types and dialogues in `@petepet/types` and `@petepet/shared`:

- `PetReaction` — tappable pet sticker + speech bubble + paw-print burst feedback
- `PetSpeechBubble` — animated cartoon speech bubble
- `PeekingPet` — edge-peeking character with contextual line
- `PetSticker` — white-outlined real pet photo sticker
- `InteractiveButton` — tactile spring/press-down button
- `PetDoodle` — hand-drawn arrows, paws, stars, motion lines
- `ContextualPetMessage`, `FunnyLoading`, `PetEmptyState`, `PetCelebration`

### Dialogue & Frequency Rules
- All funny dialogues are centralized in `FUNNY_DIALOGUES` (`packages/shared/src/personality.ts`) organized by `InteractionContext`.
- Rotate messages across visits or taps (`getDialogueForContext` / `getNextDialogueIndex`) so the same joke is not repeated back-to-back.
- Keep reactions lightweight and non-blocking; never interrupt the user's primary task.

---

## 5. Animation & Accessibility Principles

- **Motion:** Subtle sticker entrances, speech-bubble pops, gentle spring-like button presses, and slide transitions.
- **Reduced Motion:** Always respect `prefers-reduced-motion` (Web) and `AccessibilityInfo.isReduceMotionEnabled()` (Mobile).
- **No Fake Facial Animations:** Never warp, morph, or stretch static animal photographs.
- **Desktop vs Mobile:**
  - **Desktop:** Full-viewport editorial compositions with asymmetric split layouts, varying composition per screen, and keyboard navigation (`ArrowLeft` / `ArrowRight`).
  - **Mobile:** Native full-screen layouts, upper pet photography, thumb-friendly CTAs, swipe navigation, safe-area respect, and zero horizontal overflow.

---

## 6. Critical Health & Safety Rule (Non-Negotiable)

- **Medical emergencies, serious symptoms, medication dosages, vaccination alerts, and critical health information must ALWAYS use calm, clear, and professional language.**
- **Never** use jokes that minimize an animal's suffering.
- **Never** hide important medical or safety information behind animations or playful overlays.
Check the rendered animal and crop at delivery. The original staring cat is the default login reaction. Password entry uses the paw-over-eyes photograph.
