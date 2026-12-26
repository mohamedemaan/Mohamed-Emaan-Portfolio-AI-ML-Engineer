# Contributing to Mohamed Emaan A — 3D Cinematic Portfolio

Thank you for your interest in improving or extending this portfolio project. Please follow these conventions to keep visual fidelity, accessibility, WebGL stability, and strict TypeScript compilation intact.

For deep architectural context, see [docs/cinematic-portfolio/15_CONTRIBUTING.md](docs/cinematic-portfolio/15_CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## 1. Local Development Setup

```powershell
git clone https://github.com/mohamedemaan/Mohamed-Emaan-Portfolio-AI-ML-Engineer.git
cd Mohamed-Emaan-Portfolio-AI-ML-Engineer
npm install
npm run dev
```

## 2. Branch & Commit Conventions

- Create focused branches (`feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `perf/<topic>`).
- Use clear conventional commit prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `perf:`, `test:`, `chore:`).
- Keep pull requests small and scoped to a single feature, bug fix, or documentation update.

## 3. Engineering Standards

- **Strict TypeScript (`tsconfig.json`):** `strict: true`, `noUnusedLocals: true`, and `noUnusedParameters: true` must pass (`npm run build`).
- **Centralized Content:** Keep profile metadata, social links, resume paths, skills, projects, experience, and certifications inside `src/data/portfolioData.ts` (`CANDIDATE_PROFILE`, `PROFILE_ACTIONS`, etc.) rather than hardcoding values in components.
- **Single-WebGL-Context Budget:** Do not introduce a second active WebGL `<Canvas>` alongside `SceneCanvas` or heavy multi-pass FBO bloom passes.
- **Multi-Cursor Registration:** Any newly added `<AssemblyTarget sectionId="..." targetId="..." />` must register a unique step in `SECTION_CHOREOGRAPHY` (`src/cursor/cursorChoreography.ts`) while preserving `0.75x` global timing (`src/cursor/assemblyTiming.ts`).
- **Accessibility & Motion Safety:** Use semantic links/buttons, preserve `prefers-reduced-motion` fallbacks, ensure external `target="_blank"` anchors use `rel="noopener noreferrer"`, and keep mobile touch targets `>= 44×44` CSS px.

## 4. Pre-PR Verification Checklist

- [ ] `npm run build` (`tsc && vite build`) passes cleanly with zero errors.
- [ ] Desktop (`1440×900`, `1366×768`, `1280×720`) and mobile (`390×844`, `375×667`) checked with zero horizontal overflow (`scrollWidth <= innerWidth`).
- [ ] `prefers-reduced-motion: reduce` reveals interactive elements cleanly.
- [ ] Browser console has `0` errors and `0` new warnings, and all asset URLs return HTTP `200`/`206`.
- [ ] Affected documentation under `docs/cinematic-portfolio/` is updated alongside code changes.
