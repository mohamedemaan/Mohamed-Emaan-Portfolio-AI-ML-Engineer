# 02 — Functional & Non-Functional Requirements

## Purpose
Formal traceability matrix of confirmed functional (`FR-*`) and non-functional (`NFR-*`) requirements verified against the codebase.

## 1. Functional Requirements

| ID | Description | Priority | Status | Evidence / Source |
|---|---|---|---|---|
| **FR-001** | Render a `1100vh` scroll-scrubbed 33.3 s intro video (`portfolio-intro-desktop.mp4` / `-mobile.mp4`) with poster veil (`intro-poster.webp`) and `#hero` skip anchor | P0 | `CURRENT IMPLEMENTATION` | `src/components/ScrollVideoIntro.tsx` |
| **FR-002** | Collapse intro runway to static frame + `Enter Portfolio` CTA under `prefers-reduced-motion` or video error | P1 | `CURRENT IMPLEMENTATION` | `ScrollVideoIntro.tsx` |
| **FR-003** | Render a single edge-safe Zero-Gravity Overview (`#hero`) with static person, static background/typography/camera, and six locally floating logos (`Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `VS Code`, `GitHub`) | P0 | `CURRENT IMPLEMENTATION` | `src/components/sections/Overview/` |
| **FR-004** | Extract the 6 logos client-side from `Neon 3D Developer Icons Grid.png` without dark corner halos or Blender runtime deps | P0 | `CURRENT IMPLEMENTATION` | `Overview/logoExtractor.ts` |
| **FR-005** | Omit global top `<Navbar />` across the site (`hasHeader: false`) | P1 | `CURRENT IMPLEMENTATION` | `src/App.tsx`, `Navbar.tsx` |
| **FR-006** | Assemble section elements (`about`, `projects`, `experience`, `certifications`, `contact`) using 15 colored cursors at `0.75x` playback speed with unique target ownership and section isolation | P0 | `CURRENT IMPLEMENTATION` | `src/cursor/*` |
| **FR-007** | Display right-shifted formal portrait (`portrait.png`) inside `AboutSection` with `ID: EMAAN-2027`, `AI & DS` badge, summary, languages, and 4 technical skill cards | P0 | `CURRENT IMPLEMENTATION` | `src/components/sections/AboutSection.tsx` |
| **FR-008** | Provide 4 accessible action buttons (`LinkedIn`, `GitHub`, `Download CV`, `Call me`) individually wired as cursor assembly targets (`about-linkedin-button`, `about-github-button`, `about-resume-button`, `about-phone-button`) | P0 | `CURRENT IMPLEMENTATION` | `AboutSection.tsx`, `cursorChoreography.ts`, `portfolioData.ts` |
| **FR-009** | Serve original 1-page `Mohamed_Emaan_Final_HR_Resume.pdf` (`%PDF-1.4`) at `/resume/Mohamed_Emaan_Final_HR_Resume.pdf` | P0 | `CURRENT IMPLEMENTATION` | `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` |
| **FR-010** | Filter projects by category (`All`, `AI / ML`, `Decision Systems`, `Full-Stack AI`) bypassing unplaced hiding once interacted with | P1 | `CURRENT IMPLEMENTATION` | `src/components/sections/ProjectsSection.tsx` |
| **FR-011** | Display interactive Internship Timeline + Education + Credential modal (`CertificationsSection`) | P1 | `CURRENT IMPLEMENTATION` | `ExperienceSection.tsx`, `CertificationsSection.tsx` |
| **FR-012** | Support copy-to-clipboard & mailto/endpoint submission in Contact section with phone `+91 9566973429` and muted-default Web Audio SFX toggle | P1 | `CURRENT IMPLEMENTATION` | `ContactSection.tsx`, `App.tsx`, `soundEngine.ts` |

## 2. Non-Functional Requirements

| ID | Description | Target / Constraint | Status | Evidence |
|---|---|---|---|---|
| **NFR-001** | At most one active WebGL `<Canvas>` context; zero post-processing bloom FBOs | Protects AMD Athlon / 8 GB RAM laptops | `CURRENT IMPLEMENTATION` | `App.tsx`, `SceneCanvas.tsx`, `qualityPresets.ts` |
| **NFR-002** | Strict TypeScript compliance (`noUnusedLocals`, `noUnusedParameters`) | Zero `tsc` errors on `npm run build` | `CURRENT IMPLEMENTATION` (re-run pending latest About edits) | `tsconfig.json` |
| **NFR-003** | Zero horizontal overflow (`scrollWidth <= innerWidth`) across `1920×1080` down to `375×667` & `375×812` | Mobile touch targets `>= 44×44` on About action buttons | `CURRENT IMPLEMENTATION` | Playwright verified |
| **NFR-004** | Respect `prefers-reduced-motion: reduce` across video, Overview logos, multi-cursor assembly, Framer Motion (`MotionConfig reducedMotion="user"`), and Web Audio | Immediate static/settled state | `CURRENT IMPLEMENTATION` | `App.tsx`, `CursorLayer.tsx`, `Overview.tsx` |
| **NFR-005** | Pause GPU animations when Overview is offscreen or tab hidden | `IntersectionObserver` + `visibilitychange` + R3F `frameloop` pause | `CURRENT IMPLEMENTATION` | `Overview.tsx`, `SceneCanvas.tsx` |
| **NFR-006** | Secure external links & HTTP headers (`noopener noreferrer`, `nosniff`, `DENY`, referrer policy) | Zero inline secrets | `CURRENT IMPLEMENTATION` | `AboutSection.tsx`, `ContactSection.tsx`, `vercel.json` |
