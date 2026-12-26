# 09 — End-to-End A-to-Z 3D Portfolio Implementation Plan

## Purpose
Step-by-step chronological build blueprint from clean Vite repository to deployed cinematic 3D portfolio, mapping each stage to actual completed files so future extensions never rebuild finished foundations unnecessarily.

## Master Build Sequence (`Idea -> Production`)

| Stage | Phase | Key Files & Artifacts | Status |
|---|---|---|---|
| **01** | **Project Bootstrap & Strict Tooling** | `package.json` (`React 19`, `Vite 6`, `R3F 9`, `Three 0.174`, `Framer Motion 12`, `Tailwind 4`), `tsconfig.json`, `vite.config.ts`, `index.html` | `CURRENT IMPLEMENTATION` |
| **02** | **Design Tokens & Dark Theme Foundation** | `src/styles/tokens.css`, `typography.css`, `motion.css`, `src/index.css` (`hud-glass`, `cyber-grid`) | `CURRENT IMPLEMENTATION` |
| **03** | **Centralized Candidate & Portfolio Data** | `src/data/portfolioData.ts` (`CANDIDATE_PROFILE`, `PROFILE_ACTIONS`, `SECTION_WAYPOINTS`, `SKILL_GROUPS`, `PROJECTS`, `INTERNSHIPS`, `EDUCATION`, `CERTIFICATIONS`) | `CURRENT IMPLEMENTATION` |
| **04** | **Historical M01–M08 WebGL Universe (`Rollback`)** | `src/scenes/universe..window-transition/` (`3520vh` single-canvas shader cosmos to Thanjavur & lit window) | `HISTORICAL` |
| **05** | **Current 33.3 s Scroll Video Intro & Bridge** | `public/media/intro/*.mp4`, `intro-poster.webp`, `ScrollVideoIntro.tsx`, `CinematicTransitionBridge.tsx` | `CURRENT IMPLEMENTATION` |
| **06** | **Lazy Single-Context WebGL Stage** | `src/lib/scrollStore.ts`, `SceneCanvas.tsx`, `CameraRig.tsx`, `HeroNeuralCore.tsx`, `ShaderForecastField.tsx`, `AmbientParticles.tsx`, `FallbackBackdrop.tsx` | `CURRENT IMPLEMENTATION` |
| **07** | **15-Cursor `0.75x` Choreography & Audio Synth** | `src/cursor/*`, `src/lib/soundEngine.ts` | `CURRENT IMPLEMENTATION` |
| **08** | **Hero Zero-Gravity Developer Overview** | `src/components/sections/Overview/*`, `HeroSection.tsx`, `App.tsx` (navbar removed) | `CURRENT IMPLEMENTATION` |
| **09** | **About Profile + 4 Action Buttons & CV PDF** | `AboutSection.tsx`, `public/portrait.png`, `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` | `CURRENT IMPLEMENTATION` |
| **10** | **Projects, Experience, Certifications, Contact** | `ProjectsSection.tsx`, `ProjectPreview.tsx`, `ExperienceSection.tsx`, `CertificationsSection.tsx`, `ContactSection.tsx` | `CURRENT IMPLEMENTATION` |
| **11** | **TypeScript Build (`tsc && vite build`)** | Verified cleanly prior to final About edit; re-run pending for new About changes | `PLANNED` (local run needed) |
| **12** | **Playwright Multi-Viewport & A11y QA** | Verified on `http://localhost:5173/` (`1440×900`, `1366×768`, `1280×720`, `1536×700`, `390×844`, `375×812`, `reducedMotion`) | `CURRENT IMPLEMENTATION` |
| **13** | **GitHub Push & Vercel Auto-Deployment** | Repo linked on Vercel (`prj_ip4V8fF7ReAlPrrYruTskK9KZQ9U`), commit `b4db7f9` live; next push deploys About + Resume PDF live | `PLANNED` |

## Rollback & Safety Guidelines
- Keep `src/scenes/` isolated rather than deleting it if M01–M08 reference inspection is desired.
- Preserve `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` bytes (`%PDF-1.4`, `78,438` bytes) whenever replacing `.pdf` artifacts.
- Never mount multiple active `<Canvas>` instances simultaneously.
