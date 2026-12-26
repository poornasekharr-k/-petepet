# PetePet — Asset Requirements

> **Asset Policy:** The user's 4 original brand assets are preserved untouched. Agents have permanent permission to source commercially reusable funny real animal photographs (Unsplash, Pexels, Pixabay, Wikimedia Commons, Openverse CC0/PD/CC-BY/CC-BY-SA), store optimized local copies under `assets/animals/<category>/`, and log attribution & licenses in `docs/ASSET_CREDITS.md`. Never use watermarks, hotlinks, or unauthorized memes. If a specific pose cannot be sourced, continue development with existing suitable assets and list the missing pose here.

---

## 1. Brand Logos & App Icons

| Asset | Folder | Format | Dimensions / Ratio | Background / Notes | Status |
| --- | --- | --- | --- | --- | --- |
| Primary Logo (Horizontal, Light BG) | `assets/logos/` | SVG (preferred) + PNG | Vector / min `1200×400 px` (3:1) | Transparent background | Needed |
| Primary Logo (Horizontal, Dark BG) | `assets/logos/` | SVG (preferred) + PNG | Vector / min `1200×400 px` (3:1) | Transparent background | Needed |
| Logo Mark / Symbol Only | `assets/logos/` | SVG + PNG | Square `1024×1024 px` (1:1) | Transparent, centered with 10% safe margin | Needed |
| Mobile App Icon (iOS & Android) | `assets/icons/` | PNG | `1024×1024 px` (1:1) | Opaque (no alpha for iOS App Store) | Provided (`app-icon.webp` → `app-icon-1024.png` + `apps/mobile/assets/icon.png`) |
| Android Adaptive Icon Foreground | `assets/icons/` | PNG | `1024×1024 px` (1:1) | Transparent, centered inside central 66% safe zone | Provided (`apps/mobile/assets/adaptive-icon.png`) |
| Android Adaptive Icon Background | `apps/mobile/app.json` | Hex color | `#FFFCF5` | Warm white background | Configured |
| Splash Screen Mark | `apps/mobile/assets/` | PNG | `512×512 px` (1:1) | Centered on `#FFFCF5` warm white | Provided (`splash-icon.png`) |
| Web Favicon Set | `apps/web/public/` & `src/app/` | PNG | `32×32`, `180×180` (Apple touch), `192×192`, `512×512` | Clean at small sizes | Provided |
| Web Social Share (Open Graph) | `assets/backgrounds/` | PNG or JPG | `1200×630 px` (1.91:1) | PetePet wordmark + tagline | Optional (Phase 2+) |

---

## 2. Species Artwork & Avatars (`assets/animals/`)

Required before building Module 2 (Multiple pet profiles) & Module 3 (Species-specific dashboards):

| Asset | Format | Dimensions / Ratio | Notes | Status |
| --- | --- | --- | --- | --- |
| Default Dog avatar (Husky mascot — MIRA) | `assets/animals/husky-mascot.webp` | `450×418 px` (clean crop `379×385`) | Pointing Husky for MIRA AI assistant & Onboarding Screen 3 (preserve pointing expression) | Provided |
| Doge welcome photograph | `assets/animals/doge-welcome.jpg` | `640×480 px` | Welcome & entertainment character (Onboarding Screen 1 & reactions) | Provided |
| Multiple pets family photograph | `assets/animals/pet-family.jpg` | `642×350 px` | Represents entire PetePet family (Onboarding Screen 2) | Provided |
| Pet covers-eyes pose | `assets/animals/auth/cat-covering-eyes.webp` | `720×540 px` | Password-entry interaction | Sourced (CC BY 2.0) |
| Shocked cat reaction | `assets/animals/errors/shocked-cat.webp` | `720×450 px` | Incorrect-password / error reaction | Sourced (CC BY 2.0) |
| Cat peeking from behind wall | `assets/animals/auth/cat-peeking-wall.webp` | `720 px` | App-open / peeking interaction | Sourced (CC BY-SA 3.0) |
| Sleeping cat | `assets/animals/loading/sleeping-cat.webp` | `720 px` | Empty notification / idle state | Sourced (CC BY 2.0) |
| Cat using a laptop | `assets/animals/loading/cat-laptop.webp` | `720 px` | Loading / server chase state | Sourced (CC BY 3.0) |
| Dog holding a toothbrush | `assets/animals/health/dog-toothbrush.webp` | `720 px` | Dental / grooming module | Sourced (CC BY-SA 4.0) |
| Sad puppy | `assets/animals/errors/sad-puppy.webp` | `512×512`+ | Error / empty fallback | Pending sourcing (use `shocked-cat.webp` meanwhile) |
| Happy dancing dog | `assets/animals/celebrations/happy-dancing-dog.webp` | `512×512`+ | Celebration state | Pending sourcing (use `laughing-dog.webp` / `excited-golden-retriever.webp` meanwhile) |
| Funny screaming cat | `assets/animals/reactions/screaming-cat.webp` | `512×512`+ | Dramatic reaction | Pending sourcing (use `angry-kitten.webp` meanwhile) |
| Chubby cat on weighing scale | `assets/animals/health/chubby-cat-scale.webp` | `512×512`+ | Weight / health tracking | Pending sourcing |
| Funny animal celebration | `assets/animals/celebrations/pet-celebration.webp` | `512×512`+ | Milestone celebration | Pending sourcing (use `laughing-dog.webp` meanwhile) |
| Default Cat avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Consistent art style with Dog | Needed in Phase 2+ |
| Default Bird avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Consistent art style | Needed in Phase 2+ |
| Default Fish avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Consistent art style | Needed in Phase 2+ |
| Default Small Mammal avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Rabbit/hamster/guinea pig neutral style | Needed in Phase 2+ |
| Default Reptile avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Consistent art style | Needed in Phase 2+ |
| Default Amphibian avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Consistent art style | Needed in Phase 2+ |
| Default Other Pet avatar | PNG or WebP (or SVG) | `512×512 px` (1:1) | Fallback neutral emblem | Needed in Phase 2+ |

---

## 3. Illustrations & Backgrounds

| Asset | Folder | Format | Dimensions / Ratio | Notes | Status |
| --- | --- | --- | --- | --- | --- |
| Welcome / Hero visual (Web) | `assets/illustrations/` | WebP / PNG / SVG | `1600×1200 px` (4:3) | Light & responsive crop safe | Needed before homepage |
| Onboarding illustrations (3–4 slides) | `assets/illustrations/` | WebP / PNG / SVG | `1080×1080 px` (1:1) | Transparent or uniform bg | Needed before onboarding |
| Empty-state illustrations | `assets/illustrations/` | SVG / WebP | `600×600 px` (1:1) | Lightweight, `<150 KB` each | Planned (per module) |
| App backgrounds / subtle textures | `assets/backgrounds/` | WebP / PNG | `1920×1080` (web), `1284×2778` (mobile) | Low visual noise for text legibility | Optional |

---

## 4. Animations (`assets/animations/`)

| Asset | Format | Notes | Status |
| --- | --- | --- | --- |
| Loading / Care pulse animation | Lottie JSON or Rive | Keep under `100 KB`, loopable | Optional |
| Onboarding / Milestone celebration | Lottie JSON or Rive | Triggered once, reduced-motion respectful | Optional |

---

## 5. Naming Convention

Use lowercase kebab-case with optional size suffix:
- `petepet-logo-light.svg`
- `petepet-mark-1024.png`
- `species-dog-avatar.webp`
- `onboarding-health-tracking.svg`
The existing cat-peeking-wall.webp is a litter tray. Use the original brand cat until a licensed peeking cat is available.
