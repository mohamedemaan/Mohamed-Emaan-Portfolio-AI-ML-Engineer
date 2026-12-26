# 12 — Performance Architecture & Budgets

## Purpose
Document actual optimization strategies built into the portfolio for smooth rendering on constrained laptops (target baseline noted in code comments: AMD Athlon / 8 GB RAM / integrated GPUs) without fabricating unmeasured FPS or Lighthouse numbers.

## 1. Implemented Performance Controls (`CURRENT IMPLEMENTATION`)

| Optimization | Mechanism | Source File |
|---|---|---|
| **Pre-rendered Intro Instead of Live 14-Scene WebGL** | `ScrollVideoIntro` eliminates upfront 3D geometry/shader allocations during Scene 01 while preserving `src/scenes/universe` offline | `App.tsx`, `ScrollVideoIntro.tsx` |
| **Single WebGL Context & Lazy Split** | `SceneCanvas` is `React.lazy()` loaded only once `#hero` enters viewport (`portfolioActive = true`) | `App.tsx`, `vite.config.ts` |
| **No Post-Processing FBOs** | Zero `EffectComposer` bloom passes; additive glow particles & analytical shader sprites only (`10`–`17` draw calls across presets) | `SceneCanvas.tsx`, `qualityPresets.ts` |
| **Zero-Re-Render `scrollStore`** | R3F `useFrame` loops read mutable `scrollStore` / `universeStore` properties directly | `scrollStore.ts`, `CameraRig.tsx` |
| **Adaptive Hardware Quality Tiering** | Auto-selects `lite` if reduced-motion enabled, `< 640px`, `<= 2` CPU cores, or `<= 2 GB` deviceMemory | `scrollStore.ts` |
| **GPU-Only CSS Overview Motion** | `@keyframes zeroGravity` animates only `transform` (`translate3d`/`rotate`/`scale`) and pauses via `animation-play-state: paused` offscreen/hidden | `Overview/overview.css`, `Overview.tsx` |
| **Single Canvas Readback Extraction** | `logoExtractor.ts` performs one `getImageData` call (`willReadFrequently: true`) with `0` Chromium warnings and caches results in `cachedLogosPromise` | `Overview/logoExtractor.ts` |
| **Tab-Hidden R3F Pause** | `frameloop={isVisible ? 'always' : 'never'}` stops Three.js GPU frames when backgrounded | `SceneCanvas.tsx` |
| **Manual Rollup Chunks** | Separates `three` (`three` + `@react-three/fiber`) and `motion` (`framer-motion`) from main bundle | `vite.config.ts` |

## 2. Observed Production Bundle Sizes (`CONFIRMED` from `npm run build` prior to About-button commit)
- `dist/assets/index-*.css`: `82.47 kB` (`13.54 kB` gzip)
- `dist/assets/SceneCanvas-*.js`: `12.51 kB` (`4.81 kB` gzip)
- `dist/assets/motion-*.js`: `146.64 kB` (`48.84 kB` gzip)
- `dist/assets/index-*.js`: `346.08 kB` (`101.30 kB` gzip)
- `dist/assets/three-*.js`: `873.60 kB` (`235.85 kB` gzip)
- Bundled Hero Overview PNGs in `dist/assets/`: `AI_ML Engineer...png` (`1,629.22 kB`), `Neon 3D Developer Icons Grid.png` (`1,882.68 kB`), `1000467017-ezremove.png` (`4,708.96 kB`).

## 3. Recommended Further Optimizations (`RECOMMENDED`)
- Convert the 3 static Hero PNGs into WebP via `overview-correction/scripts/prepare_overview_assets.mjs` (notice `1000467017-ezremove.png` is `4.7 MB` and only loaded eagerly as static fallback/import).
- Measure live Lighthouse & Core Web Vitals (`LCP`, `CLS`, `INP`) in Chrome DevTools against the Vercel production deployment.
