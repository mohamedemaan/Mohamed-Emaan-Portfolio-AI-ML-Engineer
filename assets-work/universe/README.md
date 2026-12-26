# Scene 01 — THE UNIVERSE

Complete procedural WebGL / React Three Fiber opening scene for Mohamed Emaan A's 3D portfolio.
Built **100% through code** (TypeScript, React 19, Three.js, React Three Fiber, custom GLSL shaders) with zero Blender assets, zero external 3D models, and zero pre-rendered video.

## Module Location

Because `tsconfig.json` includes `["src"]`, all TypeScript/GLSL scene modules live under `src/scenes/universe/` and are lazy-loaded by `src/App.tsx`:

```text
src/scenes/universe/
├── index.ts                              # Public barrel exports
├── types.ts                              # Shared strict TypeScript interfaces
├── prng.ts                               # Seeded mulberry32 PRNG + Gaussian helper
├── qualityPresets.ts                     # Adaptive presets (high/balanced/lite) + mutable store + Scene 02 anchor
├── UniverseScene.tsx                     # Composable R3F scene graph
├── cinematics/
│   └── timeline.ts                       # Zero-dependency GSAP-style easing & storyboard timeline
├── shaders/
│   ├── deepSpaceBackdropShader.ts        # Abyssal sky-dome gradient shader
│   ├── starfieldShaders.ts               # Multi-layer star scintillation + diffraction glint shader
│   ├── galaxyShaders.ts                  # Spiral galaxy differential rotation + dust + analytical core halo
│   └── nebulaShaders.ts                  # Lightweight 2–3 octave fBM nebula veil shader
├── geometry/
│   ├── starfieldGeometry.ts              # 3-layer BufferGeometry (far, mid, hero) with spectral colors
│   ├── galaxyGeometry.ts                 # 4-arm barred logarithmic spiral galaxy + dust + H-II knots
│   └── distantDetailsGeometry.ts         # Tilted distant background galaxies
└── components/
    ├── DeepSpaceBackdrop.tsx
    ├── StarField.tsx
    ├── SpiralGalaxy.tsx
    ├── NebulaClouds.tsx
    ├── DistantCelestialDetails.tsx
    ├── UniverseCameraRig.tsx
    ├── UniverseHUD.tsx
    ├── UniverseFallback.tsx              # Zero-WebGL CSS fallback
    └── UniverseCanvas.tsx                # Standalone lazy stage + IntersectionObserver lifecycle
```

## Creative & Technical Highlights

- **Opening Reveal**: Begins from pitch darkness (`#010207`) and staggers starlight → nebula & cosmic dust → spiral arms → glowing core halo over `5.2s`.
- **Scroll-Driven Storyboard (`#universe` runway, `240vh`)**:
  1. `0.00–0.20` — In the Void / First Light
  2. `0.20–0.44` — Cosmic Dust & Nebula push-in
  3. `0.44–0.74` — High orbital arc revealing the complete 4-arm spiral galaxy
  4. `0.74–1.00` — Approach toward the outer-arm anchor star preparing **Scene 02: Solar System**
- **Scene 02 Handoff Anchor**:
  - Local galaxy coordinates: `SOLAR_SYSTEM_ANCHOR = [5.8, 0.22, 4.9]`
  - Exact tilted world-space coordinates: exported as `SOLAR_SYSTEM_WORLD_ANCHOR` from `src/scenes/universe/index.ts`
- **Reduced Motion**: Automatically detects `prefers-reduced-motion: reduce`, skips darkness fade-in & orbital parallax, locks a calm 3/4 view of the full spiral galaxy, and collapses the runway to `100vh`.
- **Zero-Dependency Animation Engine**: `gsap` is not installed in `package.json`, so `cinematics/timeline.ts` implements GC-free cubic/quart/expo/sine easing curves compatible with future GSAP replacement if desired.

## Performance Budget (AMD Athlon / 8GB RAM / Windows 11)

- **No Post-Processing Passes**: Zero `EffectComposer` or multisampled bloom FBOs. All glow uses smooth exponential Gaussian shaders + additive blending.
- **Single Active WebGL Context**: `UniverseCanvas` unmounts/pauses via `IntersectionObserver` and `App.tsx` mounts the portfolio's existing `SceneCanvas` only when scrolled into `#hero`.
- **Adaptive Tiers**:
  - `high` (`Cinematic`): DPR `[1, 1.65]`, ~21.6k total particles, 5 nebula layers, ~14 draw calls
  - `balanced` (`Balanced`): DPR `[1, 1.35]`, ~13.3k total particles, 4 nebula layers, ~12 draw calls
  - `lite` (`Performance`): DPR `[1, 1.0]`, ~6.9k total particles, 2 nebula layers (2 fBM octaves), ~9 draw calls

## Local Verification Commands

```bash
cd mohamed-emaan-portfolio
npx tsc --noEmit
npm run build
npm run dev
```

Open the local URL printed by Vite and verify:
- Opening darkness smoothly reveals stars, blue/violet dust, nebula veils, and the spiral galaxy.
- Scrolling through `#universe` smoothly orbits above the galaxy and locks onto the outer-arm **Scene 02 — Solar System** beacon star.
- Quality toggle cycles `Cinematic → Balanced → Performance` cleanly.
- `Replay` restarts the sequence from darkness.
- Entering the portfolio seamlessly transitions to `HeroSection` and the existing `SceneCanvas`.
