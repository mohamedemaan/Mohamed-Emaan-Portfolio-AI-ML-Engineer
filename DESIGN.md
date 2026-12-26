# DESIGN.md — Mohamed Emaan Cinematic Portfolio

## 1. Visual Identity & Narrative Concept
> **The universe introduces the person. A team of 10 intelligent, colorful animated cursors constructs the person's digital portfolio in front of the visitor as they scroll.**

The experience preserves and extends the 33.3-second scroll-driven cinematic intro (`portfolio-intro-desktop.mp4` / `portfolio-intro-mobile.mp4`), which travels from deep space -> spiral galaxy -> solar system -> Earth -> Asia -> India -> Thanjavur -> developer desk -> VS Code IDE (`VITE v6.2.0 ready in 312 ms`), and bridges seamlessly into `#hero` via `CinematicTransitionBridge`.

## 2. Color System (Video-Derived)
- **Primary Canvas (`--color-bg-primary`):** `#040711` (Deep Space / IDE Obsidian)
- **Secondary Surface (`--color-bg-secondary`):** `#070b17` (Midnight Navy / VS Code Editor)
- **Elevated Surface (`--color-bg-elevated`):** `#0b1122` (HUD Glass / IDE Titlebar)
- **Primary Text (`--color-text-primary`):** `#f8fafc`
- **Secondary Text (`--color-text-secondary`):** `#cbd5e1`
- **Muted Text (`--color-text-muted`):** `#94a3b8`
- **Primary Accent (`--color-accent-primary`):** `#38bdf8` (Cosmic Cyan)
- **Secondary Accent (`--color-accent-secondary`):** `#a78bfa` (Electric Violet)
- **Warm Highlight (`--color-accent-warm`):** `#fbbf24` (Solar Corona / Thanjavur Lantern)
- **Signal Highlight (`--color-accent-signal`):** `#34d399` (Terminal Online / Emerald)

## 3. Ten-Cursor Choreography Palette
| ID | Role | Color | Hex |
|---|---|---|---|
| `cursor-01` | Main Director & Primary Headings | Cosmic Cyan | `#38BDF8` |
| `cursor-02` | Subheadings & Role Assembly | Electric Violet | `#A78BFA` |
| `cursor-03` | Accent & Telemetry Labels | Starlight Gold | `#FBBF24` |
| `cursor-04` | Portraits & Visual Media | Aurora Emerald | `#34D399` |
| `cursor-05` | CTAs & Interactive Triggers | Nebula Coral | `#FB7185` |
| `cursor-06` | Editorial Copy & Descriptions | Atmospheric Sky | `#60A5FA` |
| `cursor-07` | Timeline Nodes & Metadata | Rose Quartz | `#F472B6` |
| `cursor-08` | Card Containers & Architecture | Deep Indigo | `#818CF8` |
| `cursor-09` | Borders, Hairlines & Timeline Spine | Orbital Mint | `#5EEAD4` |
| `cursor-10` | Final Alignment & Confirmation | Solar Amber | `#FDBA74` |

## 4. Typography System
- **Display:** `Space Grotesk` (`500`, `600`, `700`)
- **Body:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`)
- **Technical / HUD Labels:** `JetBrains Mono` (`400`, `500`, `600`)
- **Fluid Scale:** Defined in `src/styles/tokens.css` and `src/styles/typography.css`.

## 5. Section Continuity
- `#universe`: Scroll-controlled 33.3s video + `Workspace Ready` cue (`0.86 <= progress < 0.985`)
- `#hero`: 10-cursor convergence & identity assembly + dual 3D/SVG Neural Core reticle
- `#about`: Blended portrait focus reveal + 4-quadrant Technical Skills Matrix
- `#projects`: Domain-filtered architecture cards (`SalesMind AI`, `HEXAMIND`, `Ahnaf & Co`)
- `#experience`: Scroll-drawn glowing timeline spine + academic track
- `#certifications`: Metallic light-sweep heading + accessible credential modal
- `#contact`: All-10-cursor collaborative finale + copyable direct contacts + accessible form
