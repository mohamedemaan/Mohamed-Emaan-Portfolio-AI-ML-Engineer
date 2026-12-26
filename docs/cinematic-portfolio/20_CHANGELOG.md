# 20 — Changelog

Only evidence-backed changes observed in source code and session work are listed. Dates/versions are omitted where unrecorded.

## Unreleased (Verified Locally via Playwright Dev Server; Awaiting Commit/Push to `main`)
### Added
- Centralized `PROFILE_ACTIONS` in `src/data/portfolioData.ts`.
- Four compact dark-glass action buttons (`LinkedIn`, `GitHub`, `Download CV`, `Call me`) to the left of the shifted formal portrait in `src/components/sections/AboutSection.tsx`, with responsive `38×38` desktop vertical rail and `44×44` mobile horizontal row.
- Original 1-page `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` (`78,438` bytes, `%PDF-1.4`).
- Individual concurrent multi-cursor targets (`about-linkedin-button`, `about-github-button`, `about-resume-button`, `about-phone-button`) in `src/cursor/cursorChoreography.ts`.
- Comprehensive A-to-Z documentation suite (`README.md`, `AGENTS.md`, `docs/cinematic-portfolio/*`, `ABOUT_PROFILE_ACTION_BUTTONS_REPORT.md`).
- Root `.gitignore` excluding `node_modules/`, `dist/`, `.env*`, `.playwright-mcp/`.

## Deployed on Vercel (`main` @ `b4db7f9`, `dpl_DkGiv5Gvm849ovNduhEh52ujco6P`)
### Added
- Single Zero-Gravity Developer Overview (`src/components/sections/Overview/*`) with runtime Canvas2D SDF extraction of six transparent logos (`python`, `power`, `jupyter`, `tensorflow`, `vscode`, `github`) and GPU CSS keyframe floating.
- `overview-correction/` reports, scripts, and Playwright QA captures.
### Changed
- Updated Hero (`HeroSection.tsx`) to render `<Overview />` directly (`height: 100svh`, `width: min(100%, calc(100svh * 16 / 9))` + blurred `.overview__ambient-bg`).
- Updated contact phone number across `portfolioData.ts`, `ContactSection.tsx`, and `cursorChoreography.ts` to `+91 9566973429`.
### Removed
- Removed global top `<Navbar />` (`App.tsx`, `Navbar.tsx` -> `export {}`).
- Removed Blender/Hi-wave character rig Overview variants (`Classic`/`Living`, `Wave Again`, bottom `SCROLL` pill, `src/components/sections/AnimatedOverview/`).
- Removed `QUALITY_CYCLE` and Navbar `SFX` / `Lite` (`QualityToggle`) buttons.

## Historical Foundation (`HISTORICAL` — Preserved in Codebase)
- **Stage 2 Video Intro & 15-Cursor Assembly (`CURRENT IMPLEMENTATION` core):** `ScrollVideoIntro.tsx` (`1100vh`, 33.3 s desktop/mobile MP4s), `CinematicTransitionBridge.tsx`, lazy single-context `SceneCanvas.tsx`, `soundEngine.ts` Web Audio synth, `sectionAssemblyStore.ts` (`0.75x`, 15 colored cursors), plus `Projects`, `Experience`, `Certifications`, `Contact`.
- **Stage 1 Procedural WebGL Universe (`HISTORICAL` in `src/scenes/`):** `3520vh` M01–M08 procedural cosmos -> spiral galaxy -> solar system -> Earth -> India -> Tamil Nadu -> Brihadeeswarar Temple (Thanjavur) -> sleeping town -> lit window interior threshold (`UNIVERSE_QUALITY_PRESETS` tuned for AMD Athlon / 8 GB RAM without FBO bloom).
