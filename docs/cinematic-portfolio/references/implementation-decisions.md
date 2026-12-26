# Implementation & Architecture Decision Records (ADRs)

Decisions strictly grounded in verified repository evidence and explicit project changes.

## ADR-001 — Replace 14-Scene Live WebGL Intro with Scroll-Scrubbed Intro Video
- **Status:** `CURRENT IMPLEMENTATION` (replaces `HISTORICAL` `src/scenes/`)
- **Context:** `src/scenes/universe..window-transition` rendered 8 milestones / 14 acts across a `3520vh` WebGL canvas, which risked GPU/RAM overload alongside portfolio `SceneCanvas`.
- **Decision:** Switch Scene 01 to `ScrollVideoIntro.tsx` (`portfolio-intro-desktop.mp4` / `-mobile.mp4`, `1100vh`) and mount `SceneCanvas` lazily only when `#hero` reaches `<= 88%` viewport height, keeping at most **one** active WebGL context for AMD Athlon / 8 GB RAM compatibility (`App.tsx` comment).
- **Consequences:** Immediate WebGL reliability and crisp pre-rendered visuals; raw video assets occupy ~126 MB repo push size.

## ADR-002 — Avoid EffectComposer Post-Processing Bloom FBOs
- **Status:** `CURRENT IMPLEMENTATION`
- **Context:** Hardware baseline targets low-memory iGPUs (`qualityPresets.ts` comment).
- **Decision:** Rely on analytical GLSL radial halos, additive point sprites, and custom shaders (`HeroNeuralCore`, `ShaderForecastField`, legacy `universe/shaders/*`) rather than multi-pass bloom FBOs.
- **Consequences:** Predictable `10–17` draw calls and `lite`/`balanced`/`high` auto-scaling via `detectQualityTier()`.

## ADR-003 — Upgrade Assembly Engine from 10-Cursor/0.25x Concept to 15-Cursor/0.75x Concurrent Scheduler
- **Status:** `CURRENT IMPLEMENTATION` (`tokens.css` & `AssemblyTarget.tsx` still retain legacy header notes)
- **Context:** Sequential slow reveal felt sluggish; rich cards (`About`, `Projects`) needed parallel element arrival.
- **Decision:** Dispatch up to 15 colored cursors concurrently on desktop (6 tablet, 4 mobile) at `playbackRate = 0.75` via `sectionAssemblyStore.ts` + `useSyncExternalStore`.
- **Consequences:** Faster cinematic assembly with unique target ownership and built-in `Reveal Section` skip.

## ADR-004 — Replace Blender Hand-Wave Two-Variant Hero with Single Zero-Gravity SDF Overview + Remove Top Navbar
- **Status:** `CURRENT IMPLEMENTATION`
- **Context:** User rejected Blender arm-wave, `Classic`/`Living` toggles, `Wave Again`/`SCROLL` pills, dark corner halos, and the floating Navbar overlapping the top of Hero artwork, plus laptop viewport overflow cropping bottom logos.
- **Decision:** Render static person/background (`AI_ML Engineer in a Futuristic Grid.png`), extract 6 logos via calibrated single-readback Canvas2D SDF masking (`logoExtractor.ts`), float via CSS `@keyframes zeroGravity`, remove `<Navbar />` from `App.tsx`, and contain `.overview__stage` inside `min(100%, calc(100svh * 16 / 9))` with blurred ambient backdrop.
- **Consequences:** Zero Blender runtime dependency, zero console warnings, 100% visible logos on `1536×700` laptop screens.

## ADR-005 — Add About Profile Quick-Action Rail Wired Individually to Cursor Assembly + Original 1-Page PDF
- **Status:** `CURRENT IMPLEMENTATION` (verified on localhost; pending Vercel redeploy commit)
- **Context:** Recruiters viewing `Engineering Scalable Intelligence` needed immediate 1-click access to LinkedIn, GitHub, official resume PDF, and direct phone link alongside the portrait.
- **Decision:** Shift portrait right cleanly (`sm:justify-end`), add centralized `PROFILE_ACTIONS` (`portfolioData.ts`) and 4 dark-glassmorphic icon anchors (`38×38` desktop vertical, `44×44` mobile horizontal) targeting real 1-page `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf`, and register `about-linkedin-button`..`about-phone-button` individually in `SECTION_CHOREOGRAPHY.about`.
- **Consequences:** Preserves original portrait aspect ratio, surrounding skill cards, accessibility, and multi-cursor visual choreography.
