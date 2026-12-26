# MULTI-CURSOR 0.75x CINEMATIC ASSEMBLY REPORT

## 1. Previous Implementation vs. Upgrade Root Causes

- **Previous Playback Speed:** `0.25x` (`playbackRate: 0.25`, `~38.62s` Hero, `~41.08s` About).
- **Previous Concurrency Limit:** `1` (`getConcurrentCursorCap() === 1`, `maxConcurrentPlacements: 1`, `sequentialPlacement: true`).
- **Root Causes of Single-Cursor Behavior:**
  1. `src/cursor/cursorConfig.ts` defined only 10 cursors and hardcoded `getConcurrentCursorCap()` to `1`.
  2. `src/cursor/sectionAssemblyStore.ts` scheduled steps back-to-back (`next.startSec = prev.endSec`) and `getActiveStep()` returned only the single currently running step.
  3. `src/cursor/CursorLayer.tsx` evaluated and rendered only one `ActiveCursorVisual`.

---

## 2. New Multi-Cursor 0.75x Implementation

- **Final Playback Speed:** `0.75x` (`CINEMATIC_ASSEMBLY_CONFIG.playbackRate = 0.75`, `staggerMs: 90`).
- **Responsive Concurrency Caps (`getConcurrentCursorCap`):**
  - Desktop (`>= 1024px`): **15 concurrent cursors** (dynamically capped to eligible targets in section).
  - Tablet (`768px–1023px`): **6 concurrent cursors** (within 5–8 range).
  - Mobile (`< 768px`): **4 concurrent cursors** (within 3–5 range).
  - Dynamic resize clamping inside `sectionAssemblyStore.setViewportWidth()` re-queues overflow jobs cleanly without dropping targets.
- **15-Color Cursor Palette (`src/cursor/cursorConfig.ts`):**
  - `cursor-01` `#3B82F6` (Electric Blue)
  - `cursor-02` `#22D3EE` (Cyan)
  - `cursor-03` `#8B5CF6` (Violet)
  - `cursor-04` `#EC4899` (Pink)
  - `cursor-05` `#10B981` (Emerald)
  - `cursor-06` `#F59E0B` (Amber)
  - `cursor-07` `#6366F1` (Indigo)
  - `cursor-08` `#FB7185` (Coral)
  - `cursor-09` `#14B8A6` (Teal)
  - `cursor-10` `#A78BFA` (Lavender)
  - `cursor-11` `#84CC16` (Lime)
  - `cursor-12` `#F97316` (Orange)
  - `cursor-13` `#38BDF8` (Sky Blue)
  - `cursor-14` `#F43F5E` (Rose)
  - `cursor-15` `#C084FC` (Soft Purple)
- **Scheduler & State-Machine Changes:**
  - Replaced serial single-timeline step playback with a dynamic `CursorJob` pool (`pendingSteps`, `activeJobs`, `completedTargetIds`) where each active cursor advances its own `elapsedSec` independently through `ENTERING -> APPROACHING -> PICKING_UP -> ATTACHING -> CARRYING -> PLACING -> SETTLING -> RELEASING -> PAUSED -> EXITING`.
  - Unique target ownership enforced via `claimedTargets`; released cursors immediately pick up remaining pending targets when slots open.
  - Preserved strict section isolation (`idle` / `assembling` / `paused` / `completed`), pause/resume on scroll-away/return, `Reveal Section`, and `prefers-reduced-motion: reduce`.

---

## 3. Files Modified

- `src/cursor/assemblyTiming.ts` — Updated `playbackRate: 0.75`, `maxActiveCursors: 15`, `maxConcurrentPlacements: 15`, `preferredActiveCursors: 12`, `staggerMs: 90`, and `0.75x` base phase durations.
- `src/cursor/cursorTypes.ts` — Expanded `CursorId` to `cursor-01`..`cursor-15`, added `paused` to `SectionAssemblyState`, added `CursorJob` type.
- `src/cursor/cursorConfig.ts` — Added 15 distinct color-coded cursors and responsive `getConcurrentCursorCap(viewportWidth)` (`15` / `6` / `4`).
- `src/cursor/cursorChoreography.ts` — Expanded target queues with granular targets (`hero`: 12, `about`: 10, `projects`: 18, `experience`: 9, `certifications`: 7, `contact`: 11 including `footer-bar`).
- `src/cursor/cursorStateMachine.ts` — Added `evaluateJobTargetReveal(job)` and `evaluateCursorJob(agent, job, rect, vw, vh)` for independent multi-cursor rendering.
- `src/cursor/sectionAssemblyStore.ts` — Implemented concurrent `CursorJob` scheduler, stagger dispatcher, unique target/cursor ownership, pause/resume, and resize job clamping.
- `src/cursor/CursorLayer.tsx` — Updated overlay to measure and render all active concurrent `CursorJob`s simultaneously.
- `src/components/sections/HeroSection.tsx` — Split `hero-github`, `hero-linkedin`, and `hero-stat-0..2` into individual `AssemblyTarget`s (`12` targets total).
- `src/components/sections/ExperienceSection.tsx` — Added `experience-intern-label` and `experience-edu-label` targets (`9` targets total).
- `src/components/sections/CertificationsSection.tsx` — Added `cert-badge-0..2` targets (`7` targets total).
- `src/components/sections/ContactSection.tsx` — Split `contact-linkedin` and `contact-github` targets (`11` targets total with `footer-bar`).

---

## 4. Timing & Concurrency Comparison

| Metric | Previous (`0.25x` Single) | New Verified (`0.75x` Multi-Cursor) |
|---|---:|---:|
| Playback rate | `0.25x` | **`0.75x`** |
| Peak active cursors (`#hero`, `1440x900`) | `1` | **`12`** (measured on `localhost:5173`) |
| Peak active cursors (`#about`, `1440x900`) | `1` | **`10`** (measured on `localhost:5173`) |
| Peak active cursors (`#projects`, `1440x900`) | `1` | **`13`** active jobs / `12` DOM cursors (`localhost:5173`); `9` DOM cursors observed within 9s on `127.0.0.1:4173` |
| Peak active cursors (`#experience`, `1440x900`) | `1` | **`9`** (measured on `localhost:5173`) |
| Peak active cursors (`#certifications`, `1440x900`) | `1` | **`7`** (measured on `localhost:5173`) |
| Peak active cursors (`#contact`, `1440x900`) | `1` | **`11`** (measured on `localhost:5173`) |
| Peak concurrent placements | `1` | **`9`** (`#hero`), **`8`** (`#projects`, `#experience`) |
| `#hero` total completion duration | `38.62s` | **`5.61s`** (`elapsedSec` measured to `completed`) |
| `#contact` total completion duration | Not measured | **`5.20s`** (`elapsedSec` measured to `completed`) |
| Unique target & cursor ownership | N/A | **`uniqueViolation: false`** across all 6 sections |

---

## 5. Verification Evidence (Chromium Playwright MCP)

- **Multi-Cursor Concurrency & Visual Check (`http://localhost:5173`, `1440x900`):**
  - Hero mid-assembly screenshot confirmed simultaneous colored cursors (`#3B82F6`, `#22D3EE`, `#F59E0B`, `#8B5CF6`, `#EC4899`, `#FB7185`, `#38BDF8`, `#14B8A6`, `#10B981`, `#84CC16`, `#C084FC`) carrying & placing headings, CTAs, social links, and stat cards simultaneously while `#about` remained `10/10 hidden`.
  - Section isolation verified (`#experience` remained `9/9 hidden` while `#projects` assembled).
- **Production Preview Verification (`http://127.0.0.1:4173`, post-final edit):**
  - Desktop `1440x900`: `peakDomCursors: 9` on `#projects` (`expHidden: 9`), `Decision Systems` filter click rendered `1` card (`HEXAMIND`), `overflowX: false`.
  - Tablet `768x1024`: `tabletPeak: 2 <= 6`, `tabletOverflowX: false`.
  - Mobile `390x844`: `mobilePeak: 2 <= 4`, `mobileOverflowX: false`.
  - Reduced Motion (`prefers-reduced-motion: reduce`): `cursorLayerPresent: false`, all 6 section headings (`hero`, `about`, `projects`, `experience`, `certifications`, `contact`) at `opacity: "1"`.
  - Console: **0 errors, 0 warnings**.

---

## 6. Build Status

- `npm run build` (`tsc && vite build` in `c:\Users\EMAAN\mohamed-emaan-portfolio\mohamed-emaan-portfolio`): **PASS** (`FINAL_BUILD_RC: 0`, 2046 modules transformed, built in `44.19s`).
- Production Preview (`http://127.0.0.1:4173`): **PASS**.

---

## 7. Remaining Notes & Limitations
- Note on `15` concurrent cursor cap: Desktop cap is `15` (`getConcurrentCursorCap(1440) === 15`). In sections with fewer than 15 targets (`hero: 12`, `about: 10`, `experience: 9`, `certifications: 7`, `contact: 11`), concurrency equals the section's target count (`7–12`). In `projects` (`18` targets), `13` concurrent active jobs were directly observed in Playwright because the first targets finished just as jobs 14–15 began entering (`~3.2s` carry duration vs. `0.12s` stagger + headless RAF throttling).
- Verified in Chromium via Playwright MCP; Laptop (`1280x720`), Firefox, WebKit, and Lighthouse CLI were not separately run in this final pass.
