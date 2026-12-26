# Mohamed Emaan A — 3D Cinematic AI/ML Portfolio Website

Interactive dark-mode AI/ML engineering portfolio combining a **scroll-driven 33.3 s 3D cinematic intro video** (replacing the historical 14-scene WebGL cosmos-to-Thanjavur intro, preserved in `src/scenes/universe`), a **Zero-Gravity Developer Overview**, a **15-cursor `0.75x` element-assembly choreography engine**, lazy WebGL interactive background canvas (`SceneCanvas`), and production Vercel deployment.

> **Status Tags Used:** `CONFIRMED` | `CURRENT IMPLEMENTATION` | `HISTORICAL` | `PLANNED` | `RECOMMENDED` | `BLOCKED`

## Core Features

- **Scroll-Controlled 33.3 s Cinematic Intro (`CURRENT IMPLEMENTATION`):** Deterministic `1100vh` sticky `<video>` scrubber (`src/components/ScrollVideoIntro.tsx`) with desktop/mobile video variants, `requestVideoFrameCallback` poster veil, keyboard skip anchor (`#hero`), and `prefers-reduced-motion` static frame fallback.
- **Zero-Gravity Developer Overview (`CURRENT IMPLEMENTATION`):** Full-screen `16:9` stage (`src/components/sections/Overview/`) with static developer portrait/typography/grid and six SDF-extracted floating developer icons (`Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `Visual Studio Code`, `GitHub`) driven by CSS transforms.
- **Multi-Cursor `0.75x` Assembly System (`CURRENT IMPLEMENTATION`):** 15 colored virtual cursors (`cursor-01`..`cursor-15`) concurrently picking, carrying, aligning, and placing section DOM targets at `0.75x` speed with section isolation and IntersectionObserver pause/resume (`src/cursor/`).
- **Engineering Scalable Intelligence / About (`CURRENT IMPLEMENTATION`):** Interactive `TiltCard` identity panel featuring a right-shifted formal portrait, four glassmorphic action buttons on the left (`LinkedIn`, `GitHub`, `Download CV`, `Phone`), and four skill-category cards (`src/components/sections/AboutSection.tsx`).
- **Projects, Experience, Certifications & Contact (`CURRENT IMPLEMENTATION`):** Filterable project showcase (`SalesMind AI`, `HEXAMIND`, `Ahnaf & Co`), scroll-driven internship timeline (`Vebbox Software Solutions`, `Marcellotech`) + Anna University B.Tech track, modal certification spotlight, and copyable email/phone (`+91 9566973429`) contact form.
- **Procedural Web Audio UI Synth (`CURRENT IMPLEMENTATION`):** Muted-by-default Web Audio API cue engine (`src/lib/soundEngine.ts`) with `SFX On` / `Muted` footer control.
- **Lazy Three.js / R3F Background Canvas (`CURRENT IMPLEMENTATION`):** Single-context WebGL backdrop (`src/components/canvas/SceneCanvas.tsx`) activated only after exiting Scene 01 (`#hero <= 88%` viewport), protecting low-RAM / integrated GPU laptops.

## Technology Stack (`CONFIRMED` from `package.json` & `vercel.json`)

| Technology | Purpose | Status | Evidence |
|---|---|---|---|
| React `^19.0.0` + React DOM `^19.0.0` | Component UI & state sync (`useSyncExternalStore`) | `CURRENT IMPLEMENTATION` | `package.json` |
| TypeScript `^5.7.3` | Strict typing (`strict`, `noUnusedLocals`, `noUnusedParameters`) | `CURRENT IMPLEMENTATION` | `tsconfig.json` |
| Vite `^6.2.0` (`@vitejs/plugin-react@^4.3.4`) | Dev server & production chunked bundler | `CURRENT IMPLEMENTATION` | `vite.config.ts` |
| Three.js `^0.174.0` + `@react-three/fiber@^9.0.0` + `@react-three/drei@^10.0.0` | Lazy 3D background (`SceneCanvas`) & legacy 14-scene intro (`src/scenes/`) | `CURRENT IMPLEMENTATION` / `HISTORICAL` | `package.json`, `src/scenes/` |
| Framer Motion `^12.4.7` | Card 3D tilt, text reveal primitives, timeline spring, modals | `CURRENT IMPLEMENTATION` | `package.json` |
| Tailwind CSS `^4.0.9` + `@tailwindcss/vite@^4.0.9` | Utility styling & dark-theme tokens | `CURRENT IMPLEMENTATION` | `src/index.css` |
| Lucide React `^0.475.0` | UI icons (plus inline official LinkedIn/GitHub brand SVGs) | `CURRENT IMPLEMENTATION` | `package.json`, `AboutSection.tsx` |
| Vercel | Production hosting (`framework: "vite"`, SPA rewrite, security headers) | `CURRENT IMPLEMENTATION` | `vercel.json` |
| Playwright | Browser visual, viewport, PDF & cursor choreography QA | `CURRENT IMPLEMENTATION` | QA reports & MCP passes |

## Getting Started

Verified scripts from `package.json`:

```powershell
# 1. Install dependencies
npm install

# 2. Start local dev server (http://localhost:5173/)
npm run dev

# 3. TypeScript typecheck + production Vite bundle (dist/)
npm run build

# 4. Preview production dist/ bundle locally
npm run preview
```

## Documentation Navigation (`docs/cinematic-portfolio/`)

- **[A-to-Z Index & Reading Order](docs/cinematic-portfolio/README.md)**
- **Planning & Product:** [01 Overview](docs/cinematic-portfolio/01_PROJECT_OVERVIEW.md) · [02 Requirements](docs/cinematic-portfolio/02_REQUIREMENTS.md) · [03 Storyboard](docs/cinematic-portfolio/03_STORYBOARD.md) · [04 Assets](docs/cinematic-portfolio/04_ASSET_MANAGEMENT.md)
- **Engineering & Motion:** [05 Architecture](docs/cinematic-portfolio/05_ARCHITECTURE.md) · [06 Design System](docs/cinematic-portfolio/06_DESIGN_SYSTEM.md) · [07 Data Structure](docs/cinematic-portfolio/07_DATA_STRUCTURE.md) · [08 Animation System](docs/cinematic-portfolio/08_ANIMATION_SYSTEM.md)
- **Delivery & Operations:** [09 Implementation Plan](docs/cinematic-portfolio/09_IMPLEMENTATION_PLAN.md) · [10 Workflow](docs/cinematic-portfolio/10_WORKFLOW.md) · [11 Security](docs/cinematic-portfolio/11_SECURITY.md) · [12 Performance](docs/cinematic-portfolio/12_PERFORMANCE.md) · [13 Testing](docs/cinematic-portfolio/13_TESTING.md) · [14 Deployment](docs/cinematic-portfolio/14_DEPLOYMENT.md)
- **Governance & Maintenance:** [15 Contributing](docs/cinematic-portfolio/15_CONTRIBUTING.md) · [16 Maintenance](docs/cinematic-portfolio/16_MAINTENANCE.md) · [17 Roadmap](docs/cinematic-portfolio/17_PROJECT_ROADMAP.md) · [18 Troubleshooting](docs/cinematic-portfolio/18_TROUBLESHOOTING.md) · [19 Acceptance Criteria](docs/cinematic-portfolio/19_ACCEPTANCE_CRITERIA.md) · [20 Changelog](docs/cinematic-portfolio/20_CHANGELOG.md)
- **Diagrams:** [Architecture](docs/cinematic-portfolio/diagrams/architecture.md) · [User Flow](docs/cinematic-portfolio/diagrams/user-flow.md) · [Animation Flow](docs/cinematic-portfolio/diagrams/animation-flow.md) · [Data Flow](docs/cinematic-portfolio/diagrams/data-flow.md)
- **References & ADRs:** [Conversation Summary](docs/cinematic-portfolio/references/conversation-summary.md) · [Source Index](docs/cinematic-portfolio/references/source-index.md) · [Implementation Decisions](docs/cinematic-portfolio/references/implementation-decisions.md)
- **AI Agent Rules:** [AGENTS.md](AGENTS.md)

## Public Links (`CONFIRMED` in `src/data/portfolioData.ts`)

- **Portfolio (Production Vercel):** https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app
- **GitHub:** https://github.com/mohamedemaan
- **LinkedIn:** https://linkedin.com/in/mohamed-emaan-05b829408
- **Email:** `mohamedemaan.a@gmail.com`
- **Phone:** `+91 9566973429`
