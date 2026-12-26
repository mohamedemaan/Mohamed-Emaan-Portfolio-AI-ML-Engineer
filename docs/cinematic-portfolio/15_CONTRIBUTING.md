# 15 — Contributing Guidelines

## Purpose
Maintain strict code quality, visual identity, performance discipline, and documentation accuracy across all contributions.

## 1. Local Setup & Checks
- **Node/Vite:** Ensure dependencies install cleanly (`npm install`).
- **Mandatory TypeScript Gate:** `tsconfig.json` enforces `"strict": true`, `"noUnusedLocals": true`, and `"noUnusedParameters": true`. Zero warnings/errors are permitted on `npm run build`.

## 2. Branch & Commit Conventions
- Feature branches: `feat/<scope>` or `fix/<scope>` (or direct vetted `main` pushes by the owner).
- Commit message prefixes: `feat:`, `fix:`, `refactor:`, `docs:`, `perf:`, `test:`, `chore:`.

## 3. Coding & Architecture Conventions
- **Component Scope:** Keep sections strictly isolated (`HeroSection` -> `Overview`, `AboutSection`, `ProjectsSection`, `ExperienceSection`, `CertificationsSection`, `ContactSection`).
- **Data Separation:** Never inline contact info, skill lists, or project specs in TSX components — store in `src/data/portfolioData.ts`.
- **Accessibility:** Semantic interactive elements (`<a href>`, `<button type="button">`), `aria-label`, visible focus rings (`focus-visible:ring-2`), `>= 44×44` mobile touch targets, and `prefers-reduced-motion` parity.
- **No Unwanted UI Restorations:** Do not re-enable `Navbar.tsx` or Blender/character-wave Overview variants unless explicitly requested.

## 4. Documentation Sync Rules
Update these docs before closing any change:
- **Changed components/stores/hooks:** Update [05_ARCHITECTURE.md](05_ARCHITECTURE.md) and [diagrams/architecture.md](diagrams/architecture.md).
- **Added/removed cursors or animations:** Update [08_ANIMATION_SYSTEM.md](08_ANIMATION_SYSTEM.md) and [diagrams/animation-flow.md](diagrams/animation-flow.md).
- **Changed profile fields/schemas:** Update [07_DATA_STRUCTURE.md](07_DATA_STRUCTURE.md).
- **Verified QA runs or releases:** Update [13_TESTING.md](13_TESTING.md), [19_ACCEPTANCE_CRITERIA.md](19_ACCEPTANCE_CRITERIA.md), and [20_CHANGELOG.md](20_CHANGELOG.md).
