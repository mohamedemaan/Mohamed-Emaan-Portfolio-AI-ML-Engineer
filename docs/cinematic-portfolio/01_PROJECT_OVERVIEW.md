# 01 — Project Overview

## Purpose
Establish the vision, identity, historical evolution, scope boundaries, and engineering positioning of **Mohamed Emaan A — 3D Cinematic AI/ML Portfolio Website**.

## Scope & Current Status
- **Status:** `CURRENT IMPLEMENTATION` (deployed live on Vercel; latest local About-section action rail + PDF verified in Playwright dev server, pending final local `npm run build` + `git push`).

## 1. Project Identity (`CONFIRMED`)
- **Owner:** Mohamed Emaan A (`Ayyampettai, Thanjavur, Tamil Nadu, India`)
- **Role & Positioning:** Final-year B.Tech AI & Data Science Engineer (`2023–2027`, CARE College of Engineering, Anna University) specializing in Machine Learning pipelines, time-series forecasting, anomaly detection, RAG workflows, and full-stack AI systems.
- **Target Audience:** Technical recruiters, hiring managers, and engineering leads evaluating end-to-end ML + React/TypeScript execution.
- **Recruiter Journey:**
  1. Visitor scrolls through the `1100vh` cosmic-to-developer-desk **33.3 s cinematic intro video** (`ScrollVideoIntro`) ending on `"VITE v6.2.0 ready in 312 ms"`, with an accessible `Skip` anchor (`#hero`).
  2. Dissolves across `CinematicTransitionBridge` into the full-viewport **Zero-Gravity Developer Overview** (`#hero`), where six clean 3D cyan developer icons (`Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `Visual Studio Code`, `GitHub`) float gently around the static developer portrait and `AI/ML ENGINEER` architectural typography.
  3. Scrolling down activates each section (`#about` -> `#projects` -> `#experience` -> `#certifications` -> `#contact`), where **up to 15 color-coded cursors concurrently assemble DOM elements at `0.75x` playback speed** over a lazy-loaded WebGL forecast/neural-core backdrop (`SceneCanvas`).

## 2. Historical Evolution (`HISTORICAL` -> `CURRENT IMPLEMENTATION`)
1. **Stage 1 (`HISTORICAL` — M01–M08 WebGL Cosmos Intro):** `3520vh` single-canvas Three.js journey (`src/scenes/universe/` .. `window-transition/`) traveling from Deep Space -> Spiral Galaxy -> Solar System -> Earth -> India -> Tamil Nadu -> Brihadeeswarar Temple (Thanjavur) -> Sleeping Town -> Lit Window interior handoff. Preserved in `src/scenes/` for rollback.
2. **Stage 2 (`CURRENT IMPLEMENTATION` — Scroll Video Intro):** Replaced live 14-scene WebGL rendering in `App.tsx` with `ScrollVideoIntro.tsx` (`portfolio-intro-desktop.mp4` / `portfolio-intro-mobile.mp4`) so Scene 01 never allocates WebGL buffers and hands off cleanly to `SceneCanvas` (`at most ONE WebGL context`).
3. **Stage 3 (`HISTORICAL` -> `CURRENT IMPLEMENTATION` — Overview Replacement):** Replaced an earlier Blender hand-wave `AnimatedOverview` two-variant (`Classic`/`Living`) selector and floating top `<Navbar />` with the single static-person / six-floating-logo **Zero-Gravity Developer Overview** fit to `height: 100svh`.
4. **Stage 4 (`CURRENT IMPLEMENTATION` — About Quick Actions):** Added a vertical 4-button action rail (`LinkedIn`, `GitHub`, real 1-page `Mohamed_Emaan_Final_HR_Resume.pdf`, `Call +91 95669 73429`) on the left of the shifted portrait inside `AboutSection.tsx`, wired as 4 individual cursor assembly targets.

## 3. Non-Goals (`CONFIRMED`)
- No re-introduction of Blender character rigs or hand-waving in `#hero`.
- No global floating `<Navbar />` covering the Hero Overview artwork.
- No multi-pass `EffectComposer` WebGL post-processing FBOs (unsafe on 8 GB / integrated GPU laptops).
- No fabricated/placeholder resume PDF bytes.

## 4. Related Documents
- [02_REQUIREMENTS.md](02_REQUIREMENTS.md) · [03_STORYBOARD.md](03_STORYBOARD.md) · [references/implementation-decisions.md](references/implementation-decisions.md)
