<div align="center">

# Mohamed Emaan A — 3D Cinematic AI/ML Portfolio

**An interactive, scroll-driven 3D portfolio engineered to showcase AI/ML systems, predictive analytics, RAG pipelines, and full-stack software engineering.**

[![Live Portfolio](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Three.js](https://img.shields.io/badge/Three.js_%2F_R3F-WebGL-049EF4?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwind-css&logoColor=38BDF8)](https://tailwindcss.com/)

**[Explore Live Portfolio →](https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app)** · **[Documentation Hub](docs/cinematic-portfolio/README.md)** · **[Contributing](CONTRIBUTING.md)** · **[Security Policy](SECURITY.md)**

</div>

---

## Highlights & Experience

- **Scroll-Driven 33.3 s Cinematic Intro (`src/components/ScrollVideoIntro.tsx`):** Deterministic `1100vh` sticky `<video>` scrubber with responsive desktop/mobile MP4 streams, `requestVideoFrameCallback` poster veil transition, keyboard skip anchor (`#hero`), and `prefers-reduced-motion` static collapse *(historical 14-scene procedural WebGL cosmos rollback preserved in `src/scenes/universe`)*.
- **Zero-Gravity Developer Overview (`src/components/sections/Overview/`):** Full-screen `16:9` developer showcase featuring a static formal portrait/typography stage and **six client-side Canvas2D SDF-extracted floating logos** (`Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `Visual Studio Code`, `GitHub`) driven purely by GPU-composited CSS keyframes with offscreen pause.
- **15-Cursor `0.75x` Assembly Choreography (`src/cursor/`):** Section-isolated multi-agent virtual cursor engine where up to **15 color-coded cursors concurrently pick, carry, align, and place** DOM targets (`useSyncExternalStore`) while preserving interactive keyboard/pointer safety and an instant `Reveal Section` control.
- **Engineering Scalable Intelligence (`src/components/sections/AboutSection.tsx`):** Glassmorphic `TiltCard` identity panel pairing the developer portrait with four responsive quick-action links (**LinkedIn**, **GitHub**, direct **1-page PDF CV download**, and **Phone `tel:` dialer**) wired individually into the cursor choreography alongside categorized AI/ML skill cards.
- **AI Systems, Experience, Credentials & Contact:** Filterable showcase for **SalesMind AI**, **HEXAMIND**, and **Ahnaf & Co**, scroll-synced internship & academic timeline, interactive certification spotlight modal, and clipboard-enabled Contact form.
- **Lazy Single-Context WebGL & Procedural Audio:** Lazily mounts a single Three.js / R3F backdrop (`SceneCanvas.tsx`) after leaving Scene 01 (`zero` post-processing FBOs for low-RAM / integrated GPU stability) paired with a muted-by-default procedural Web Audio synthesizer (`soundEngine.ts`).

---

## Visual Architecture

```mermaid
flowchart LR
    ScrollIntro["ScrollVideoIntro (33.3s · 1100vh)"] -->|"top <= 88% vh"| Bridge["CinematicTransitionBridge"]
    Bridge --> Hero["Overview (#hero · Static Base + 6 SDF Logos)"]
    Hero --> About["AboutSection (4 Actions + Shifted Portrait + Skills)"]
    About --> Projects["ProjectsSection (SalesMind AI · HEXAMIND · Ahnaf & Co)"]
    Projects --> Experience["Experience & Certifications Modal"]
    Experience --> Contact["Contact & Footer"]
    CursorEngine["15-Cursor 0.75x Assembly Store"] --> About & Projects & Experience & Contact
    WebGLGate["Lazy SceneCanvas (R3F)"] -.-> Hero & About & Projects & Contact
```

---

## Tech Stack

| Layer | Technologies | Notes |
|---|---|---|
| **Core UI** | React 19, TypeScript 5.7 (`strict`, `noUnusedLocals`), Vite 6 | Rollup manual chunking (`three`, `motion`) |
| **3D & Shaders** | Three.js `0.174`, React Three Fiber `9`, `@react-three/drei` `10` | Lazy single-context backdrop + legacy `src/scenes/` |
| **Motion & Styling** | Framer Motion 12, Tailwind CSS 4, Custom CSS Tokens & Keyframes | `MotionConfig reducedMotion="user"` |
| **Icons & Audio** | Lucide React, inline brand SVGs, Web Audio API synth | Muted by default (`soundEngine.ts`) |
| **Hosting & QA** | Vercel (`vite` static output + SPA rewrite + security headers), Playwright | Auto-deployed on pushes to `main` |

---

## Quick Start

```powershell
# 1. Clone the repository
git clone https://github.com/mohamedemaan/Mohamed-Emaan-Portfolio-AI-ML-Engineer.git
cd Mohamed-Emaan-Portfolio-AI-ML-Engineer

# 2. Install dependencies
npm install

# 3. Run local development server (http://localhost:5173/)
npm run dev

# 4. TypeScript type-check & production Vite build (dist/)
npm run build

# 5. Preview the production bundle locally
npm run preview
```

---

## Repository Structure

```text
├── public/
│   ├── media/intro/                # Desktop & mobile 33.3s intro MP4s + WebP poster
│   ├── portrait.png                # Formal portrait used in About section
│   └── resume/Mohamed_Emaan_Final_HR_Resume.pdf
├── src/
│   ├── App.tsx                     # Root composition & lazy WebGL gate
│   ├── components/
│   │   ├── ScrollVideoIntro.*      # Deterministic video scroll scrubber
│   │   ├── canvas/                 # SceneCanvas, CameraRig, HeroNeuralCore, ShaderForecastField
│   │   ├── motion/ & ui/           # Reveal primitives, TiltCard, ProjectPreview
│   │   └── sections/               # Overview (Hero), About, Projects, Experience, Certifications, Contact
│   ├── cursor/                     # 15-cursor 0.75x choreography engine & AssemblyTarget
│   ├── data/portfolioData.ts       # Centralized profile, actions, skills, projects & timeline data
│   ├── lib/                        # Hardware-adaptive scrollStore & procedural soundEngine
│   └── scenes/                     # Historical 14-scene M01–M08 WebGL cosmos rollback modules
├── docs/cinematic-portfolio/       # Full 27-file A-to-Z engineering documentation, diagrams & ADRs
├── AGENTS.md                       # AI coding agent architectural rules
├── CONTRIBUTING.md                 # Contribution workflow & standards
├── SECURITY.md                     # Security policy & vulnerability disclosure
└── vercel.json                     # Vite build, SPA routing & HTTP security headers
```

---

## Documentation & Governance

- **[A-to-Z Engineering Documentation (`docs/cinematic-portfolio/`)](docs/cinematic-portfolio/README.md)** — Full architecture, storyboard, requirements, asset inventory, animation system, deployment, testing & ADRs.
- **[Contributing Guidelines](CONTRIBUTING.md)** — Branch/commit conventions, strict TypeScript standards, cursor target registration & PR checklist.
- **[Security Policy](SECURITY.md)** — HTTP header hardening, link hygiene & responsible disclosure process.
- **[AI Agent Guide](AGENTS.md)** — Architecture invariants and post-edit verification rules for coding agents.

---

## Author & Contact Details

**Mohamed Emaan A** — *AI / ML Engineer & Full-Stack AI Systems Builder*  
B.Tech Artificial Intelligence & Data Science (2023–2027) · CARE College of Engineering, Trichy (Anna University)  
Ayyampettai, Thanjavur, Tamil Nadu, India

| Channel | Details |
|---|---|
| **Live Portfolio** | https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app |
| **LinkedIn** | https://linkedin.com/in/mohamed-emaan-05b829408 |
| **GitHub** | https://github.com/mohamedemaan |
| **Email** | `mohamedemaan.a@gmail.com` |
| **Phone** | `+91 9566973429` |
| **Resume PDF** | [Download CV (`Mohamed_Emaan_Final_HR_Resume.pdf`)](public/resume/Mohamed_Emaan_Final_HR_Resume.pdf) |
