# AGENTS.md — Engineering Rules for AI Coding Agents

Mandatory operational guide for any AI coding agent modifying `mohamed-emaan-portfolio`.

## 1. Before Editing

1. Read root [README.md](README.md) and [docs/cinematic-portfolio/README.md](docs/cinematic-portfolio/README.md).
2. Check relevant authoritative specs in `docs/cinematic-portfolio/` (`05_ARCHITECTURE.md`, `08_ANIMATION_SYSTEM.md`, `07_DATA_STRUCTURE.md`) and section reports (`ABOUT_PROFILE_ACTION_BUTTONS_REPORT.md`, `overview-correction/`).
3. Inspect the actual files you plan to touch (`tsconfig.json` enforces `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`).
4. Distinguish `CURRENT IMPLEMENTATION` from `HISTORICAL` code:
   - `src/components/ScrollVideoIntro.tsx` is active (`1100vh` video scrubber); `src/scenes/universe/` is `HISTORICAL` rollback code.
   - `src/components/sections/Overview/` is active (`HeroSection.tsx`); Blender/Hi-wave `AnimatedOverview/` was removed.
   - `Navbar.tsx` is intentionally neutralized (`export {};`) and omitted from `src/App.tsx`.

## 2. During Implementation

- **Single WebGL Context Rule:** Never mount a second active WebGL `<Canvas>` while `SceneCanvas` is running, and never add multi-pass FBO bloom (`EffectComposer`) that degrades integrated GPU / 8 GB RAM laptops.
- **No Unwanted Hero/Navbar Additions:** Do not re-add the removed top Navbar, Hi-wave character animations, Overview variant switchers (`Classic`/`Living`), or orbital logo travel. Only the six extracted logos float gently in local zero-gravity (`OverviewStage.tsx`).
- **Centralized Data:** Store contact links, resume path, skills, projects, experience, and certifications exclusively in `src/data/portfolioData.ts` (`CANDIDATE_PROFILE`, `PROFILE_ACTIONS`, `SKILL_GROUPS`, `PROJECTS`, `INTERNSHIPS`, `EDUCATION`, `CERTIFICATIONS`). Never duplicate contact strings across components.
- **Multi-Cursor Integrity:**
  - Keep `CINEMATIC_ASSEMBLY_CONFIG.playbackRate = 0.75` unless explicitly asked to change timing.
  - Register every new interactive control in both `<AssemblyTarget sectionId="..." targetId="..." />` and `SECTION_CHOREOGRAPHY` (`src/cursor/cursorChoreography.ts`) with a unique `targetId`.
  - Keep unplaced elements non-interactive (`pointer-events: none` / `tabIndex={placed ? undefined : -1}`) until `'placing'`/`'settled'`, and respect `prefers-reduced-motion`.
- **Asset Integrity:** Preserve original source assets under `assets-work/` and `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf`; never synthesize placeholder PDFs.

## 3. After Implementation

1. Run `npm run build` (`tsc && vite build`) — must pass with zero TypeScript errors.
2. Run live Playwright verification across desktop (`1440×900`, `1366×768`, `1280×720`, `1536×700`) and mobile (`390×844`, `375×667`) + `prefers-reduced-motion: reduce`.
3. Check browser console (`0` errors, `0` warnings) and verify network assets (`200`/`206` OK, valid `%PDF-` header on resume).
4. Synchronize affected docs in `docs/cinematic-portfolio/` (especially `20_CHANGELOG.md`, `13_TESTING.md`, `19_ACCEPTANCE_CRITERIA.md`) before reporting completion.
5. Honestly disclose any shell, build, or unverified test blockers — never fabricate command output.
