# 08 — Cinematic Animation System

## Purpose
Document every synchronized animation layer across the site: scroll-scrubbed intro video, Overview zero-gravity floating logos, 15-cursor `0.75x` assembly choreography, Framer Motion micro-interactions, WebGL camera rig, and reduced-motion fallbacks.

## 1. Scroll-Driven Intro Scrubber (`ScrollVideoIntro.tsx`)
- **Runway:** `INTRO_SCROLL_RUNWAY_VH = 1100` sticky `<video>` (`INTRO_VIDEO_DURATION_SEC = 33.3`).
- **Deterministic Seek Loop:** Maps normalized scroll progress `[0..1]` to `video.currentTime` inside `requestAnimationFrame` with `SEEK_EPSILON_SEC = 0.016` and `SEEK_STALL_TIMEOUT_MS = 450`.
- **Poster Veil:** Hides decode flicker beneath `/media/intro/intro-poster.webp` until `requestVideoFrameCallback` / `loadeddata` / `seeked` sets `frameReady = true`.
- **Reduced Motion:** Collapses runway to `100vh`, locks frame to `32.8 s`, and displays direct `Enter Portfolio` CTA.

## 2. Overview Zero-Gravity Logo System (`src/components/sections/Overview/`)
- **Protected Static Layer:** Developer portrait, `AI/ML ENGINEER`, quotes, cyan grid, lighting, and camera are 100% locked (`personStatic: true`, `backgroundStatic: true`, `cameraLocked: true`).
- **Moving Elements Only:** Six extracted logos float in staggered CSS `@keyframes zeroGravity` loops (`translate3d` + `rotate` + `scale(0.985..1.018)`):
  - `python` (`5.4 s`, `-16°`, `0s` delay) · `power` (`6.4 s`, `+18°`, `-1.7s`) · `jupyter` (`4.9 s`, `-5°`, `-2.9s`) · `tensorflow` (`6.1 s`, `-3°`, `-1.1s`) · `vscode` (`5.2 s`, `+8°`, `-3.4s`) · `github` (`6.9 s`, `-12°`, `-4.2s`).
- **Lifecycle:** Pauses automatically (`.is-paused` -> `animation-play-state: paused`) when `IntersectionObserver` drops below `15%` or `document.hidden` is true; switches cleanly to static `1000467017-ezremove.png` (`static-fallback`) under `prefers-reduced-motion: reduce`.

## 3. 15-Cursor `0.75x` Assembly System (`src/cursor/`)

> **Historical Clarification:** Earlier code comments (`AssemblyTarget.tsx`, `tokens.css`) mentioned 10 cursors and `0.25x` playback. The current authoritative engine (`assemblyTiming.ts`, `cursorConfig.ts`, `sectionAssemblyStore.ts`) runs **15 concurrent color-coded cursors (`cursor-01`..`cursor-15`) at `playbackRate = 0.75`** (`90 ms` stagger base, desktop cap `15`, tablet `6`, mobile `4`).

```mermaid
stateDiagram-v2
    [*] --> Hidden: Section Idle / Pending
    Hidden --> Picked: Cursor Enter -> Approach -> Pickup
    Picked --> Carrying: Attach & Carry Ghost Along Cubic Bezier
    Carrying --> Placing: Target Bounding Box Alignment + Snap Ripple
    Placing --> Settled: Release & Interactive Pointer/Focus Restored
    Settled --> [*]: Section Completed (Once Per Session)
```

- **State Machine & Placement (`cursorStateMachine.ts`):** Evaluates normalized job progress `u` against `STEP_PHASE_RATIOS` (`cursorEnter: 0.18s`, `cursorApproach: 0.24s`, `pickup: 0.22s`, `attach: 0.12s`, `carry: 0.85s`, `placement: 0.35s`, `settle: 0.25s`, `release: 0.12s`, `observationPause: 0.15s`, `betweenTargets: 0.06s`, scaled by `1 / 0.75`).
- **About Quick Action Cursors (`cursorChoreography.ts`):** `about-linkedin-button` (`cursor-04`), `about-github-button` (`cursor-08`), `about-resume-button` (`cursor-12`), `about-phone-button` (`cursor-13`).
- **Safety:** Decorative cursor overlay (`CursorLayer.tsx`) has `pointer-events: none` and `aria-hidden="true"`. Unplaced DOM nodes stay non-interactive until `'placing'`/`'settled'`; a bottom-right `Reveal Section` skip button immediately calls `sectionAssemblyStore.completeSection(activeId)`.

## 4. Safely Tuning or Adding Targets
- **Speed Change:** Edit `CINEMATIC_ASSEMBLY_CONFIG.playbackRate` in `src/cursor/assemblyTiming.ts` (never hardcode durations inside components).
- **New Animated Element:** Wrap JSX in `<AssemblyTarget sectionId="..." targetId="unique-id" />` and register a matching step in `SECTION_CHOREOGRAPHY[sectionId]` (`src/cursor/cursorChoreography.ts`) avoiding duplicate `targetId` ownership (note: `ProjectsSection.tsx` already guards project filter re-renders with `bypass={userFiltered}`).
