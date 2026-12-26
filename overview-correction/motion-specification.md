# Motion Specification

## 1. Static Composition Locks (`src/components/sections/Overview/motionConfig.ts`)

- `personStatic: true` — zero body, face, hair, clothing, watch, or arm/hand motion.
- `backgroundStatic: true` — zero background animation, no particles, no glow pulse.
- `typographyStatic: true` — `AI/ML ENGINEER` text and decorative quotes remain fixed.
- `cameraLocked: true` — zero pan, zoom, dolly, rotation, or shake.
- `logoCount: 6`, `localizedFloating: true`, `orbitalMotion: false`, `randomTravel: false`.

## 2. Localized Zero-Gravity Envelope (`overview.css` `@keyframes zeroGravity`)

Each `.overview__logo-mover` uses GPU-composited `transform: translate3d(...) rotate(...) scale(...)` driven smoothly by CSS custom properties using container-query stage units (`cqw` / `cqh`) so amplitude stays proportional across desktop and mobile:

| Logo | `driftYNorm` | `driftXNorm` | `rotSwingDeg` | `durationSec` | `phaseDelaySec` |
| --- | --- | --- | --- | --- | --- |
| `python` | `0.0130` | `0.0038` | `2.8°` | `5.4s` | `0s` |
| `power` | `0.0120` | `0.0042` | `3.0°` | `6.4s` | `-1.7s` |
| `jupyter` | `0.0140` | `0.0034` | `2.5°` | `4.9s` | `-2.9s` |
| `tensorflow` | `0.0125` | `0.0038` | `2.4°` | `6.1s` | `-1.1s` |
| `vscode` | `0.0115` | `0.0034` | `3.0°` | `5.2s` | `-3.4s` |
| `github` | `0.0130` | `0.0040` | `2.8°` | `6.9s` | `-4.2s` |

Scale bounds across all six logos: `scaleMin: 0.985` to `scaleMax: 1.018`.

## 3. Lifecycle & Accessibility Controls (`Overview.tsx` & `OverviewStage.tsx`)

- **Offscreen Pause:** `IntersectionObserver` (`threshold: [0, 0.15, 0.4]`) and `document.visibilitychange` toggle `.is-floating` vs `.is-paused` (`animation-play-state: paused`) when Overview scrolls out of view or the tab becomes hidden.
- **Reduced Motion:** `window.matchMedia('(prefers-reduced-motion: reduce)')` switches `OverviewStage` to `data-overview-stage="static-fallback"` rendering `1000467017-ezremove.png` statically, backed by CSS `@media (prefers-reduced-motion: reduce) { .overview__logo-mover { animation: none !important; } }`.
