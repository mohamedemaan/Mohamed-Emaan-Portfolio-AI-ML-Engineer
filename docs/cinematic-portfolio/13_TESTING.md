# 13 — QA & Playwright Verification Matrix

## Purpose
Standardized browser QA protocol and live observed verification results. No item is marked `PASS` without direct tool evidence.

## 1. Test Execution Matrix

| Test ID | Feature / Check | Latest Observed Result | Status |
|---|---|---|---|
| **QA-01** | Hero Overview (`hasHeader: false`, single Zero-Gravity mode, no `Wave Again`/`SCROLL`/`Classic`/`Living` toggles) | Verified at `1536×700`, `1440×900`, `1920×1080`, `1366×768`, `768×1024`, `390×844`, `375×667`; zero overflow | **PASS** |
| **QA-02** | Hero `1536×700` full-screen containment & alignment | `stageRect: 1244.4 × 700` centered; all 6 logos reported `fullyInViewport: true` (`0` cropped) | **PASS** |
| **QA-03** | Overview SDF logo extraction & local float (`0` black halo, independent matrices, offscreen pause `.is-paused`) | `python (347×353)`, `power (359×364)`, `jupyter (359×363)`, `tensorflow (366×366)`, `vscode (355×355)`, `github (360×363)`; `pausedAtContact: 6`, `resumedAtHeroFloatingCount: 6` | **PASS** |
| **QA-04** | About action rail Desktop layout (`1440×900`, `1366×768`, `1280×720`) | 4 buttons (`38×38`) left of shifted portrait inside card (`allLeftOfPortraitImg: true`, `allInsideCard: true`, `overflowX: false`) | **PASS** |
| **QA-05** | About action rail Mobile layout (`390×844`, `375×812`) | Centered horizontal row (`horizontalRow: true`), all touch targets `44×44`, `belowPortraitZeroOverlap: true`, `overflowX: false` | **PASS** |
| **QA-06** | LinkedIn, GitHub & Phone (`+91 9566973429`) links + tooltip hover | LinkedIn & GitHub use `target="_blank" rel="noopener noreferrer"`; phone uses `tel:+919566973429`; LinkedIn tooltip transitions to `opacity: 1` on hover | **PASS** |
| **QA-07** | Download CV real PDF verification (`/resume/Mohamed_Emaan_Final_HR_Resume.pdf`) | Live Chromium `fetch()` returned `status: 200`, `Content-Type: application/pdf`, `78438` bytes, `%PDF-1.4` (`validPdfSignature: true`); `read_file` confirmed 1-page resume matching uploaded copy | **PASS** |
| **QA-08** | Multi-cursor assembly (`0.75x`, 4 individual About targets) | Scrolling `#hero -> #about` showed `cursorLayerPresent: true` with concurrent `carrying`/`picked` states on `about-portrait`, `about-linkedin-button`, `about-github-button`, `about-resume-button`, `about-phone-button` | **PASS** |
| **QA-09** | `prefers-reduced-motion: reduce` fallback across Hero & About | Hero renders `static-fallback` (`floatingMovers: 0`); About settles all 4 buttons & portrait immediately (`data-assembly-state="settled"`) | **PASS** |
| **QA-10** | Console & network integrity (`http://localhost:5173/`) | `0` console errors, `0` console warnings after final edits | **PASS** |
| **QA-11** | Production build (`tsc && vite build`) | Passed cleanly prior to final About edits (`✓ 2054 modules`, `49.48s`); **re-run needed locally** after About action rail edits before pushing to GitHub | **NOT TESTED** (latest commit) |
| **QA-12** | Unit / Vitest suite | Not configured in `package.json` (only `dev`, `build`, `preview`) | **BLOCKED** (no test script) |

## 2. Reusable Playwright Verification Script Pattern
When testing future edits against `http://localhost:5173/`:
1. Navigate to `?qa=check#hero` cleanly (avoid hash-only reload when testing new JS modules).
2. Scroll progressively (`#hero` -> `#about` -> `#contact` -> `#hero`) instead of jumping via URL hash when validating multi-cursor pickup/carry states.
3. Toggle `emulateMedia({ reducedMotion: 'reduce' })` and back to `'no-preference'`.
4. Check desktop (`1440×900`, `1366×768`, `1280×720`, `1536×700`) and mobile (`390×844`, `375×812`) with `scrollWidth <= innerWidth`.
