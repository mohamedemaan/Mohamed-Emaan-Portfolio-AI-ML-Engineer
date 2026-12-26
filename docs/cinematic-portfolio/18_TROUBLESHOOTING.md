# 18 — Troubleshooting Guide (Known Historical Issues & Fixes)

## Purpose
Practical diagnostics covering real issues encountered while building this portfolio plus common runtime failure checks.

## 1. Historical Confirmed Issues Fixed During Development

### Overview logos showing dark halo ring & canvas readback console warnings
- **Symptoms:** Visible dark square/circle shadow halo around SDF-extracted logos in Hero Overview plus 6 Chrome `Canvas2D: Multiple readback operations using getImageData...` warnings.
- **Root Cause:** Blind `512×512` thirds splitting clipped Row 1 top rims (`y ≈ 515`) while `b > 125` threshold snapped to the outer halo blur, and calling `getImageData` 6 times in a loop.
- **Confirmed Fix (`logoExtractor.ts`):** Calibrated exact full-sheet centers/half-extents (`SOURCE_TILE_GEOMETRY`) hugging the cyan 3D bezel rim + single `ctx.getImageData` call with `{ willReadFrequently: true }` -> `0` halo, `0` warnings.

### Laptop wide viewport (`1536×700`) cropping Power, Jupyter & GitHub off bottom of Overview
- **Symptoms:** Bottom half of `Power` and all of `Jupyter`/`GitHub` cut off below screen when Chrome UI reduced viewport height.
- **Root Cause:** `.overview__stage` used `width: max(100%, calc(100svh * 16 / 9))`, forcing `height > 100svh` on aspect ratios wider than `16:9`.
- **Confirmed Fix (`overview.css`, `OverviewStage.tsx`):** Switched `.overview` to `height: 100svh` and `.overview__stage` to `width: min(100%, calc(100svh * 16 / 9))` with blurred `.overview__ambient-bg` behind it.

### `ReferenceError: setQualityTier is not defined` under `prefers-reduced-motion` toggle
- **Symptoms:** Changing media reduced-motion preference dynamically logged `ReferenceError` at `App.tsx`.
- **Confirmed Fix (`App.tsx`):** Kept `setQualityTier` destructured in `useState<QualityTier>` even after removing Navbar `QualityToggle` props.

### Playwright hash-only URL reusing stale Vite modules & skipping scroll cursors
- **Symptoms:** Navigating to `localhost:5173/#hero` when already on `#hero` didn't reload edited TS/CSS modules; jumping directly via `#about` skipped mid-assembly cursor sweep.
- **Prevention:** Always reload with a query cache-buster (`?qa=1#hero`), then scroll cleanly down into `#about` for assembly tests.

### `git push -u origin main` rejected (`unrelated histories`) -> rebase conflict
- **Confirmed Fix:** Run `git rebase --abort` (never `--skip`), inspect remote history (`git log --oneline -n 5 origin/main`), and push with `git push -u origin main --force-with-lease` when replacing an old portfolio snapshot, or resolve conflicts if merging history.

### Wrong resume PDF version copied (`+91 95663 973429`, 2 pages)
- **Prevention:** Always inspect `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` (page count `1`, phone `+91 9566973429`, Vercel URL, `%PDF-` signature).

---

## 2. General Runtime Troubleshooting Checklist

- **Elements stay hidden (`opacity: 0`):** Check `data-cursor-target="<id>"` matches an exact entry in `SECTION_CHOREOGRAPHY[sectionId]` (`src/cursor/cursorChoreography.ts`); verify `IntersectionObserver` threshold (`CursorLayer.tsx`) or test `Reveal Section` button.
- **WebGL shows dark static backdrop only:** Check `isWebGLAvailable()` in `scrollStore.ts` and ensure `#hero` has entered `<= 88%` viewport height (`portfolioActive === true`).
- **CV download opens HTML page instead of PDF:** Confirm `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` exists inside `dist/resume/` after `npm run build` (`vite` copies `public/` to `dist/` root before `vercel.json` SPA rewrites run).
- **`run_command` fails inside IDE shell (`powershell not found`):** Run `npm run build`, `npm run dev`, and `git` commands directly inside your local PowerShell terminal.
