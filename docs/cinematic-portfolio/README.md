# 3D Cinematic Portfolio — Complete A-to-Z Documentation Index

Complete developer and architectural guide covering every layer of `mohamed-emaan-3d-portfolio`, from concept and historical 14-scene WebGL storyboard (`src/scenes/`) through the current 33.3 s `ScrollVideoIntro`, Zero-Gravity Developer Overview, 15-cursor `0.75x` assembly engine, About profile action rail, Resume PDF delivery, Playwright verification, GitHub repository management, and Vercel production deployment.

## Complete Lifecycle Order (`Idea -> Maintain`)

```text
Idea -> Research -> Requirements -> Storyboard -> Asset Preparation -> UI/UX Design -> Architecture -> Implementation -> Animation Integration -> Testing -> Security Review -> Performance Optimization -> Deployment -> Maintenance
```

## Documentation Map (27 Files Inside `docs/cinematic-portfolio/`)

| # | Document | Lifecycle Phase & Focus |
|---|---|---|
| 01 | [01_PROJECT_OVERVIEW.md](01_PROJECT_OVERVIEW.md) | Vision, recruiter journey, historical evolution, scope, known constraints |
| 02 | [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Numbered Functional (`FR-*`) and Non-Functional (`NFR-*`) specifications |
| 03 | [03_STORYBOARD.md](03_STORYBOARD.md) | Historical M01–M08 14-scene WebGL journey vs current 33.3 s video intro + Overview |
| 04 | [04_ASSET_MANAGEMENT.md](04_ASSET_MANAGEMENT.md) | Active runtime assets (`public/`), raw sources (`assets-work/`), canvas SDF extraction |
| 05 | [05_ARCHITECTURE.md](05_ARCHITECTURE.md) | Component hierarchy, Vite chunking, single-WebGL budget, state stores, Vercel routing |
| 06 | [06_DESIGN_SYSTEM.md](06_DESIGN_SYSTEM.md) | Exact CSS tokens (`tokens.css`), fluid typography (`typography.css`), glass cards, button accents |
| 07 | [07_DATA_STRUCTURE.md](07_DATA_STRUCTURE.md) | Real TypeScript interfaces & data exports (`portfolioData.ts`, `cursorTypes.ts`, `logoAnchors.ts`) |
| 08 | [08_ANIMATION_SYSTEM.md](08_ANIMATION_SYSTEM.md) | Video scrubber (`1100vh`), 15-cursor `0.75x` scheduler, Overview CSS zero-gravity, Web Audio SFX |
| 09 | [09_IMPLEMENTATION_PLAN.md](09_IMPLEMENTATION_PLAN.md) | End-to-end A-to-Z build guide ordered by dependency, showing completed vs remaining tasks |
| 10 | [10_WORKFLOW.md](10_WORKFLOW.md) | Day-to-day Antigravity / Git / Playwright / Vercel developer workflow |
| 11 | [11_SECURITY.md](11_SECURITY.md) | HTTP headers (`vercel.json`), external `rel`, form/XSS safety, public vs private data boundaries |
| 12 | [12_PERFORMANCE.md](12_PERFORMANCE.md) | Quality tiers (`high`/`balanced`/`lite`), manual chunks, GPU transforms, AMD Athlon/8 GB tuning |
| 13 | [13_TESTING.md](13_TESTING.md) | Playwright test matrix across desktop/laptop/mobile viewports, reduced motion & PDF bytes |
| 14 | [14_DEPLOYMENT.md](14_DEPLOYMENT.md) | GitHub (`main`) -> Vercel Vite production CI/CD pipeline & live production URLs |
| 15 | [15_CONTRIBUTING.md](15_CONTRIBUTING.md) | TypeScript strict rules, CSS/UI guidelines, cursor target registration, commit conventions |
| 16 | [16_MAINTENANCE.md](16_MAINTENANCE.md) | Step-by-step recipes for updating resume PDF, projects, skills, portrait, and links |
| 17 | [17_PROJECT_ROADMAP.md](17_PROJECT_ROADMAP.md) | Completed milestones, current pending build/push step, planned P1–P3 optimizations |
| 18 | [18_TROUBLESHOOTING.md](18_TROUBLESHOOTING.md) | Verified fixes for PowerShell PATH blocker, video seek stalls, SDF halos, crop overflow, rebase conflicts |
| 19 | [19_ACCEPTANCE_CRITERIA.md](19_ACCEPTANCE_CRITERIA.md) | Final visual, functional, animation, build, security & deployment gate checklist |
| 20 | [20_CHANGELOG.md](20_CHANGELOG.md) | Chronological evidence-backed record of M01–M08 through About quick actions & Vercel |

### Diagrams (`diagrams/`)
- [architecture.md](diagrams/architecture.md) · [user-flow.md](diagrams/user-flow.md) · [animation-flow.md](diagrams/animation-flow.md) · [data-flow.md](diagrams/data-flow.md)

### References (`references/`)
- [conversation-summary.md](references/conversation-summary.md) · [source-index.md](references/source-index.md) · [implementation-decisions.md](references/implementation-decisions.md)
