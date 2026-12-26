# 04 — Asset Management

## Purpose
Central inventory, source preservation policy, extraction pipeline, and optimization rules for all visual, video, font, document, and procedural assets.

## 1. Active Runtime Assets Inventory (`CONFIRMED`)

| Asset ID | Workspace Path | Type | Usage | Verification / Resolution | Status |
|---|---|---|---|---|---|
| `ASSET-VID-DESK` | `public/media/intro/portfolio-intro-desktop.mp4` | MP4 Video | Intro scrubber (`> 767px`), `33.3 s` | HTTP `206`, `ScrollVideoIntro.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-VID-MOB` | `public/media/intro/portfolio-intro-mobile.mp4` | MP4 Video | Intro scrubber (`<= 767px`), `33.3 s` | `ScrollVideoIntro.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-IMG-POSTER` | `public/media/intro/intro-poster.webp` | WebP Image | First-frame poster veil under `#universe` | HTTP `200`, `ScrollVideoIntro.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-OVW-BASE` | `assets-work/portfolio reference images and videos/portfolio reference images & video/AI_ML Engineer in a Futuristic Grid.png` | PNG (`16:9`) | Static Hero Overview background & developer portrait (Vite bundled) | HTTP `200`, `OverviewStage.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-OVW-POSTER` | `assets-work/portfolio reference images and videos/portfolio reference images & video/1000467017-ezremove.png` | PNG (`2688×1512`) | Hero Overview `prefers-reduced-motion` static fallback & placement reference | HTTP `200`, `OverviewStage.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-OVW-GRID` | `assets-work/portfolio reference images and videos/portfolio reference images & video/Neon 3D Developer Icons Grid.png` | PNG (`1536×1024`) | 2×3 source sheet for SDF-extracting 6 Overview floating logos | HTTP `200`, `logoExtractor.ts` | `CURRENT IMPLEMENTATION` |
| `ASSET-IMG-PORTRAIT` | `public/portrait.png` | PNG Image | Formal suit portrait in `AboutSection` (`ID: EMAAN-2027`) | HTTP `200`/`304`, `AboutSection.tsx` | `CURRENT IMPLEMENTATION` |
| `ASSET-DOC-CV` | `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` | PDF (`%PDF-1.4`) | Direct Download CV button in `AboutSection` (`78,438` bytes, 1 page) | HTTP `200`, `application/pdf` | `CURRENT IMPLEMENTATION` |
| `ASSET-FONTS` | Google Fonts CDN (`index.html`) | WOFF2 Fonts | `Plus Jakarta Sans`, `Space Grotesk`, `JetBrains Mono` | HTTP `200` | `CURRENT IMPLEMENTATION` |
| `ASSET-AUDIO` | Procedural Web Audio API | Runtime Synth | Zero external `.mp3`/`.wav` files (`src/lib/soundEngine.ts`) | Runtime oscillator/noise | `CURRENT IMPLEMENTATION` |

## 2. Client-Side SDF Logo Extraction (`Overview/logoExtractor.ts`)
Instead of shipping Blender renders or manual rectangular crops (which previously retained dark halo borders around rounded tiles), `getExtractedOverviewLogos()` reads `Neon 3D Developer Icons Grid.png` **once** (`willReadFrequently: true`) and masks each tile via `SOURCE_TILE_GEOMETRY` + `roundedBoxSdf` (and radial distance for TensorFlow's circle) with a crisp 2 px anti-aliased alpha edge:
- `python` (`347×353`) · `power` (`359×364`) · `jupyter` (`359×363`) · `tensorflow` (`366×366`) · `vscode` (`355×355`) · `github` (`360×363`).

## 3. Historical / Unused Raw Media Notes
- `assets-work/mohamed-emaan-3d-portfolio-intro.mp4` (`51.96 MB` raw intro video) triggered GitHub's soft `> 50 MB` warning (`GH001`) on push (`< 100 MB` limit). Keeping raw source videos in `assets-work/` keeps backups intact, while production runtime serves compressed `public/media/intro/*.mp4`.
- Pre-rendered overview WebP exporter exists as an optional local Sharp script in `overview-correction/scripts/prepare_overview_assets.mjs` (`RECOMMENDED` if moving `assets-work/` assets out of the Vite bundle later).

## 4. Asset Replacement & Preservation Rules
1. Never overwrite or delete original photos/PDFs without verification (`read_file` %PDF signature / visual inspection).
2. Always match filenames referenced by `src/data/portfolioData.ts` (`CANDIDATE_PROFILE.portraitPath`, `PROFILE_ACTIONS.resume.url`).
3. Keep `public/media/` paths root-relative (`import.meta.env.BASE_URL` or `/` matching `vercel.json`).
