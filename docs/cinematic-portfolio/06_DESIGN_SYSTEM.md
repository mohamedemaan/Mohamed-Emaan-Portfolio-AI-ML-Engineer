# 06 — Design System

## Purpose
Preserve exact color palette, fluid typography, glassmorphism surfaces, spacing, action-button styling, and visual tokens verified in source CSS.

## 1. Color Palette (`CONFIRMED` in `src/index.css` & `src/styles/tokens.css`)

| Role | Token / Value | Usage |
|---|---|---|
| Primary Dark Canvas | `#040711` (`--bg-obsidian`, `--color-bg-primary`) | Page & Overview outer backdrop |
| Elevated Navy Surface | `#070b1a` (`--bg-navy`, `--color-bg-surface`) | Secondary gradient dark surface |
| Overview Stage Deep Blue | `#030e24` / `#040d1c` | Full-screen ambient grid base (`overview.css`) |
| Electric Cyan Accent | `#38bdf8` (`sky-400`) | Highlights, borders, neural core, Timeline start |
| Deep Indigo | `#6366f1` (`indigo-500`) | Mesh gradients, card borders |
| Cyber Violet | `#8b5cf6` (`violet-500`) | Secondary glows, badges (`AI & DS`), modals |
| Signal Emerald | `#34d399` (`emerald-400`) | Positive metrics, Download CV accent, Internship pills |
| Text Hierarchy | `#f8fafc` / `slate-100` (`--color-text-primary`), `slate-300`, `slate-400` | Headings, body paragraphs, telemetry labels |

## 2. Typography Hierarchy (`src/styles/typography.css` & `index.html`)
- **Display Font:** `Space Grotesk` (weights 500–700) — `.font-display` (`h1`, `h2`, `h3`, tracking `-0.015em` to `-0.028em`).
- **Body Font:** `Plus Jakarta Sans` (weights 400–700) — `.type-body` (`line-height: 1.65`, `max-width: 68ch`).
- **HUD / Telemetry Mono:** `JetBrains Mono` (weights 400–600) — `.font-mono-hud` (`text-xs` / `text-[10px..11px]`, uppercase widened tracking `0.14em`).

## 3. Card & Surface Patterns
- **Glass Cards (`.hud-glass` in `src/index.css`):** Dark translucent navy linear gradient (`rgba(11,18,36,0.72)` -> `rgba(4,7,17,0.84)`), `backdrop-filter: blur(18px)`, `1px solid rgba(56,189,248,0.16)`, inset top highlight sheen, and `TiltCard` specular pointer-tracking radial spotlight (`overflow-hidden rounded-2xl`).
- **Cyber Grid (`.cyber-grid`):** `56px × 56px` translucent hairline grid (`rgba(56,189,248,0.055)` & violet).

## 4. About Profile Action Buttons (`AboutSection.tsx`)
Compact dark-glassmorphic icon rail on the left of the shifted portrait:
- **Dimensions:** `38px × 38px` (`rounded-[10px]`, `10px` gap, vertical rail) on `>= 640px`; `44px × 44px` (`rounded-[11px]`, `10px` gap, centered horizontal row) on `< 640px` mobile.
- **Hover Physics:** `hover:scale-[1.08]`, `active:scale-[0.97]`, `200ms ease-out`, focus ring with `ring-offset-[#040711]`.
- **Semantic Accents:**
  - LinkedIn: `#0A66C2` glow + `#60A5FA` icon highlight
  - GitHub: `#E2E8F0` border + `#F8FAFC` highlight
  - Download CV: `#34D399` emerald glow
  - Phone (`Call me`): `#A78BFA` violet glow
- **Tooltips:** Glass pill positioned `bottom-full mb-2` (`opacity-0 -> 1` on hover/focus-visible), sized cleanly inside `TiltCard` bounds so `overflow-hidden` never clips tooltips.

## 5. Motion & Cursor Palette (`src/cursor/cursorConfig.ts` & `src/styles/motion.css`)
- **Cubic Ease Curve:** `[0.22, 1, 0.36, 1]` across Framer Motion modals, reveals, and timelines.
- **15 Cursor Agent Hues:** `#3B82F6` (Blue 01), `#22D3EE` (Cyan 02), `#8B5CF6` (Violet 03), `#EC4899` (Pink 04 — LinkedIn btn), `#10B981` (Emerald 05), `#F59E0B` (Amber 06), `#6366F1` (Indigo 07), `#FB7185` (Coral 08 — GitHub btn), `#14B8A6` (Teal 09), `#A78BFA` (Lavender 10), `#84CC16` (Lime 11), `#F97316` (Orange 12 — CV btn), `#38BDF8` (Sky 13 — Phone btn), `#F43F5E` (Rose 14), `#C084FC` (Soft Purple 15).
