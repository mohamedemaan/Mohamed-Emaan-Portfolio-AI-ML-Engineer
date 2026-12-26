# 05 — Technical Architecture

## Purpose
Authoritative specification of the React + TypeScript + Vite + Three.js frontend architecture, module ownership, WebGL resource boundaries, and state stores.

## 1. High-Level System Architecture

```mermaid
flowchart TD
    Visitor[Visitor Browser] --> IndexHTML[index.html + Google Fonts]
    IndexHTML --> MainTSX[src/main.tsx]
    MainTSX --> AppTSX[src/App.tsx · MotionConfig reducedMotion='user']

    AppTSX --> Intro[ScrollVideoIntro · 1100vh Video Scrubber]
    AppTSX --> Bridge[CinematicTransitionBridge]
    AppTSX --> CursorLayer[CursorLayer · 15-Cursor 0.75x Overlay]
    AppTSX --> WebGL{portfolioActive & WebGL?}
    WebGL -- Yes --> SceneCanvas[Lazy SceneCanvas · CameraRig + NeuralCore + ForecastField]
    WebGL -- No --> Fallback[FallbackBackdrop · CSS Grid & Radial Glow]

    AppTSX --> MainSections[<main> Sections]
    MainSections --> Hero[HeroSection -> Overview / OverviewStage + 6 FloatingLogos]
    MainSections --> About[AboutSection -> 4 Action Links + Portrait + 4 Skill Cards]
    MainSections --> Projects[ProjectsSection -> Filter + TiltCard + SVG Previews]
    MainSections --> Experience[ExperienceSection -> Scroll Timeline + Education]
    MainSections --> Certs[CertificationsSection -> Modal Spotlight]
    MainSections --> Contact[ContactSection -> Form + Clipboard + tel:+919566973429]

    CursorLayer <--> AssemblyStore[sectionAssemblyStore · useSyncExternalStore]
    About --> PortfolioData[src/data/portfolioData.ts · Centralized Truth]
    SceneCanvas --> ScrollStore[scrollStore · Zero-React-Render R3F Read]
```

## 2. Entry & Lifecycle Ownership (`src/App.tsx`)
- **Single-Context WebGL Ownership:** On initial load (`portfolioActive === false`), only `FallbackBackdrop` renders behind `<ScrollVideoIntro />`. Once `#hero.getBoundingClientRect().top <= window.innerHeight * 0.88`, `portfolioActive` toggles `true`, un-gating lazy `SceneCanvas` (`React.lazy` -> separate `three` chunk) and triggering `soundEngine.play('intro-transition')`.
- **Global Navbar Removed (`CURRENT IMPLEMENTATION`):** Navbar HTML and props (`Navbar.tsx` -> `export {}`) are completely removed from `App.tsx` so full-screen Overview composition renders unobstructed.
- **Responsive Quality Detection (`src/lib/scrollStore.ts`):** `detectQualityTier()` returns `'lite'` if `(prefers-reduced-motion: reduce)`, `< 640px`, `<= 2` CPU cores, or `<= 2 GB` memory, disabling 3D pointer parallax & TiltCard tilt.

## 3. Section & Module Responsibilities
- **Overview (`src/components/sections/Overview/`):** Self-contained `Overview.tsx` (visibility via `IntersectionObserver` + `visibilitychange`, reduced-motion listener), `OverviewStage.tsx` (ambient blur layer `.overview__ambient-bg` + crisp 16:9 `.overview__stage`), `logoExtractor.ts` (SDF tile extraction), `logoAnchors.ts`, `FloatingLogo.tsx`, `motionConfig.ts`.
- **Cursor Engine (`src/cursor/`):** `sectionAssemblyStore.ts` runs a shared `requestAnimationFrame` clock at `playbackRate = 0.75`, driving concurrent `CursorJob` objects evaluated by `cursorStateMachine.ts` and rendered in portal overlay `CursorLayer.tsx` (`z-[45]`, `pointer-events-none`). DOM components wrap targets in `<AssemblyTarget sectionId targetId>` and call `useTargetPlaced` where interactive state needs gating (`AboutSection` action links, section headings).
- **WebGL Scene (`src/components/canvas/`):** `CanvasErrorBoundary` wraps R3F `<Canvas dpr={...} gl={{ powerPreference: 'high-performance' }}>`. Pauses frameloop when tab hidden (`frameloop={isVisible ? 'always' : 'never'}`), listens for `webglcontextlost`, and lerps camera position/target toward `SECTION_WAYPOINTS[scrollStore.activeSection]`.
- **Historical Rollback Module (`src/scenes/`):** Full M01–M08 procedural universe modules (`UNIVERSE_SCROLL_RUNWAY_VH = 3520`) remain isolated and unimported in production runtime (`vite` tree-shakes them out completely while keeping them buildable under `tsconfig.json` `"include": ["src"]`).

## 4. Deployment & Routing (`vercel.json` + `vite.config.ts`)
- **Vite Manual Chunks:** Splits `three` (`three`, `@react-three/fiber`) and `motion` (`framer-motion`) from app shell (`dist/assets/`).
- **Vercel Config:** Static Vite output (`dist/`), SPA catch-all rewrite (`/(.*) -> /index.html`), and hardened response headers.
