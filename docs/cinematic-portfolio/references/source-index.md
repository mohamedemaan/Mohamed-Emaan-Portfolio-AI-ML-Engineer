# Source Index

## Purpose
Verified inventory of every codebase, config, asset, report, and external integration source consulted to build `docs/cinematic-portfolio/`.

| Source | Type | Status | Main Topics Covered |
|---|---|---|---|
| `package.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `index.html`, `.gitignore` | Config | `CONFIRMED` | Dependencies, strict TS flags, Vite manual chunks, Vercel SPA routing & HTTP security headers |
| `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/styles/*` | Core App & Design | `CONFIRMED` | Lazy WebGL gating, `MotionConfig`, removed Navbar, color/typography/motion CSS tokens |
| `src/data/portfolioData.ts` | Data Config | `CONFIRMED` | `CANDIDATE_PROFILE`, `PROFILE_ACTIONS`, `SECTION_WAYPOINTS`, `SKILL_GROUPS`, `PROJECTS`, `INTERNSHIPS`, `EDUCATION`, `CERTIFICATIONS` |
| `src/components/ScrollVideoIntro.*`, `CinematicTransitionBridge.tsx` | Intro Pipeline | `CONFIRMED` | `1100vh` video scrubber, poster veil, reduced-motion collapse, VS Code dissolve |
| `src/components/canvas/*`, `src/lib/scrollStore.ts`, `src/lib/soundEngine.ts` | 3D & Audio Runtime | `CONFIRMED` | `SceneCanvas`, `CameraRig`, `HeroNeuralCore`, `ShaderForecastField`, hardware presets, Web Audio cues |
| `src/components/sections/Overview/*` | Hero Overview | `CONFIRMED` | `OverviewStage`, `FloatingLogo`, `logoAnchors`, single-pass SDF `logoExtractor`, `overview.css` |
| `src/components/sections/AboutSection.tsx`, `ProjectsSection.tsx`, `ExperienceSection.tsx`, `CertificationsSection.tsx`, `ContactSection.tsx` | Portfolio Sections | `CONFIRMED` | About 4-button action rail, skill matrix, project filters, scroll timeline, cert modal, contact form |
| `src/cursor/*` | Animation Engine | `CONFIRMED` | `sectionAssemblyStore`, `assemblyTiming` (`0.75x`), 15 `CURSOR_AGENTS`, `cursorChoreography`, `cursorStateMachine` |
| `src/scenes/universe..window-transition/` | Historical WebGL | `CONFIRMED` (`HISTORICAL`) | M01–M08 procedural universe-to-Thanjavur-window 14-scene journey (`3520vh`) |
| `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf`, `public/portrait.png`, `public/media/intro/*`, `assets-work/*` | Media & Documents | `CONFIRMED` | 1-page `%PDF-1.4` CV, formal suit portrait, desktop/mobile MP4s, Overview source PNGs |
| `overview-correction/*`, `ABOUT_PROFILE_ACTION_BUTTONS_REPORT.md` | Verification Reports | `CONFIRMED` | Playwright visual/viewport checks, Vercel deploy `dpl_DkGiv5Gvm849ovNduhEh52ujco6P` |
| External ChatGPT Project `"Portfolio website"` (3 chats) | External History | `BLOCKED` | Private ChatGPT threads unavailable to Antigravity tools |
