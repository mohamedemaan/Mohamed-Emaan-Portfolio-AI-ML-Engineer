# 03 — Design System

## Token Architecture
Implemented in `src/styles/tokens.css`, `src/styles/typography.css`, `src/styles/motion.css`, and imported into `src/index.css`:
- **Layer 1 (Primitives):** `--palette-obsidian-950` through `--palette-rose-400`.
- **Layer 2 (Semantic):** `--color-bg-primary`, `--color-bg-secondary`, `--color-bg-elevated`, `--color-text-primary`, `--color-accent-primary`, `--color-border`, `--color-focus`, `--color-success`.
- **Layer 3 (Component / Choreography):** `--color-cursor-01` .. `--color-cursor-10`, `--z-cursor-layer: 45`, `--z-navbar: 50`, `--z-progress: 60`, `--z-modal: 80`.

## Typography & Spacing
- Fluid display/heading classes (`.type-display-xl`, `.type-heading-lg`, `.type-heading-md`, `.type-body`, `.type-mono-label`).
- Motion tokens (`--motion-duration-fast: 180ms`, `base: 380ms`, `slow: 620ms`, `cinematic: 920ms`, `--motion-ease-cinematic: cubic-bezier(0.22, 1, 0.36, 1)`).
