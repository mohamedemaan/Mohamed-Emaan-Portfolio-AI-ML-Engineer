# 03 — Cinematic Storyboard (Historical 14-Scene WebGL & Current Video Pipeline)

## Purpose
Preserve complete visual continuity across both the **historical procedural WebGL cosmos storyboard (`src/scenes/`, M01–M08)** and the **current pre-rendered video + live Overview transition (`ScrollVideoIntro` -> `Overview`)**.

---

## 1. Current Production Storyboard (`CURRENT IMPLEMENTATION`)

| Stage | Scroll / Trigger | Visual & Motion | Transition | Source Asset / File | Status |
|---|---|---|---|---|---|
| **Intro Canvas (`#universe`)** | `1100vh` sticky runway | Deterministic scroll-scrubbed 33.3 s cinematic journey ending at developer VS Code workspace (`"VITE v6.2.0 ready in 312 ms"`), `intro-poster.webp` veil during seek decode | `progress >= 0.86`: `"Workspace Ready · Scroll to Assemble Portfolio"` pill; `<a href="#hero">` skip link | `public/media/intro/portfolio-intro-desktop.mp4`, `-mobile.mp4`, `ScrollVideoIntro.tsx` | `CURRENT IMPLEMENTATION` |
| **Scene Bridge** | `#hero` top `<= 88%` viewport | Atmospheric slate/sky gradient (`-mt-20 h-24`) + horizontal `scaleX` sky-400 hairline | Seamless dark `#040711` dissolve | `CinematicTransitionBridge.tsx` | `CURRENT IMPLEMENTATION` |
| **Overview (`#hero`)** | Viewport entry | Static Mohamed Emaan centered against `AI/ML ENGINEER`, quotes, cyan perspective grid; 6 local floating logos (`Python`, `Power`, `Jupyter`, `TensorFlow`, `VS Code`, `GitHub`) | Pauses on scroll-away / hidden tab; static poster on `reduced-motion` | `OverviewStage.tsx`, `AI_ML Engineer in a Futuristic Grid.png`, `Neon 3D Developer Icons Grid.png` | `CURRENT IMPLEMENTATION` |
| **Portfolio Sections** | `#about` -> `#contact` | Lazy `SceneCanvas` (`CameraRig` lerping between `SECTION_WAYPOINTS`) + 15-cursor `0.75x` element pickup/carry/snap assembly | Section-isolated once-per-session playback | `CursorLayer.tsx`, `SECTION_CHOREOGRAPHY` | `CURRENT IMPLEMENTATION` |

---

## 2. Historical WebGL Storyboard (`HISTORICAL` — `src/scenes/`, `3520vh`, M01–M08)

Preserved inside `src/scenes/` (`UNIVERSE_SCROLL_RUNWAY_VH = 3520`). Designed with mulitple custom GLSL shaders and Mulberry32 deterministic PRNG without post-processing bloom FBOs.

| Milestone | Scroll Band (`0..1`) | Visual Scenes | Camera & Shader Continuity | Modules (`src/scenes/`) | Status |
|---|---|---|---|---|---|
| **M01: Cosmos & Galaxy** | `0.000 – 0.134` | Act 1 Darkness/Starfield (`0–0.03`), Act 2 4-arm barred Spiral Galaxy + Nebula (`0.021–0.111`), Act 3 Magenta Nebula Travel Corridor (`0.07–0.134`) | `[0, 0.2, 48]` -> sweeps to `[1.8, 12.2, 18.8]` -> dives toward `-26` | `universe/*` (`StarField`, `SpiralGalaxy`, `NebulaClouds`, `GalaxyTravel`, `DeepSpaceBackdrop`) | `HISTORICAL` |
| **M02: Solar System** | `0.113 – 0.233` | Sun corona, 8 orbiting planets & asteroid belt anchored at `[0, 0, -96]` | Elevated reveal -> planetary sweep -> gas giant glide gazing toward Earth | `solar-system/*` (`SolarSystemScene`, `Planet`, `OrbitPath`, `proceduralTextures`) | `HISTORICAL` |
| **M03: Earth Descent** | `0.218 – 0.352` | Locks dynamically onto live orbiting Earth sphere (`EarthDetailShells`), rotates to South Asia (`ASIA_LOCAL_NORMAL`) | Orbital lock & atmospheric cloud/continent shell reveal | `earth/*` | `HISTORICAL` |
| **M04: India** | `0.337 – 0.447` | India landmass & city night-lights orbital patch | Sub-orbital zoom onto Southern peninsula | `india/*` | `HISTORICAL` |
| **M05: Tamil Nadu** | `0.429 – 0.537` | Regional zoom into Cauvery delta / Thanjavur corridor | Continuous regional spline transition | `tamil-nadu/*` | `HISTORICAL` |
| **M06: Thanjavur** | `0.512 – 0.654` | Golden-hour atmospheric mist (`evaluateThanjavurMist` peaks at `0.537`) parting to reveal **Brihadeeswarar Temple** & `ThanjavurCity` at `[0, 0, -280]` | Architectural temple approach | `thanjavur/*` (`BrihadeeswararTemple`, `ThanjavurCity`) | `HISTORICAL` |
| **M07: Sleeping Town** | `0.654 – 0.812` | Continuous 5-stage sky progression (golden hour -> evening -> dusk -> blue hour -> night) into quiet residential street & `SleepingTownHouse` with one warm lit window | Nocturnal approach onto glowing upper window | `sleeping-town/*` (`SKY_STAGES`, `SleepingTownHouse`, `SleepingTownNeighborhood`) | `HISTORICAL` |
| **M08: Window Entry** | `0.812 – 1.000` | Camera flies directly *through* carved window frame (`paneFade` dissolves glass/mullions) into `InteriorThreshold` (`M08_CAMERA_HANDOFF`) | Prepared interior studio handoff for M09+ | `window-transition/*` | `HISTORICAL` |

## 3. Why Stage 1 Transitioned to Stage 2 (`CONFIRMED` in `App.tsx` & `ScrollVideoIntro.tsx`)
Pre-rendered MP4 video (`ScrollVideoIntro`) eliminates allocating heavyweight multi-scene WebGL buffers upfront and guarantees `hero` owns at most **one** live WebGL context (`SceneCanvas`), ensuring reliable 60 fps scrubbing on 8 GB / AMD Athlon hardware while `src/scenes/universe` stays intact for rollback.
