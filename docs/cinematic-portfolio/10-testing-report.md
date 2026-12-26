# 10 — Testing Report

All final checks below were executed after the final code edit against the production build (`npm run build` -> `dist/`) and production preview server (`http://127.0.0.1:4173`) using Playwright MCP Chromium, plus earlier `http://localhost:5173` dev-server checks where noted.

| Test | Status | Evidence |
|---|---|---|
| TypeScript & Production Build (`npm run build`) | PASS | `tsc && vite build` exited `0`; 2045 modules transformed; `dist/index.html` (`2.11 kB`), `index-vWTJuD58.css` (`86.13 kB`), `index-BCfCMuGy.js` (`342.29 kB`), `motion-DBlNC0Y9.js` (`146.64 kB`), `three-UHi_udva.js` (`873.60 kB`), `SceneCanvas-CaEJVYxn.js` (`12.54 kB`). |
| Production Preview Server (`http://127.0.0.1:4173`) | PASS | Served HTTP 200 and rendered cleanly with `0` console errors and `0` warnings. |
| Video Integration (`#universe`) | PASS | Verified `src="/media/intro/portfolio-intro-desktop.mp4"` (`33.3s`) on desktop and `src="/media/intro/portfolio-intro-mobile.mp4"` on `390x844` mobile; `Workspace Ready` cue shows at `0.86 <= progress < 0.985` and hides cleanly before Hero Navbar. |
| Cursor Choreography (10 Agents) | PASS | Verified `[data-testid="cursor-choreography-layer"]` renders distinct color-coded SVG cursors, ghost carriers, alignment guides, and snap ripples across sections (`experience: 2`, `certifications: 2`, `contact: 3` simultaneous in snapshot, `01..10` configured). |
| Forward & Reverse Scroll | PASS | Scrolled forward through `#hero`, `#about`, `#projects`, `#experience`, `#certifications`, `#contact` and reversed back to `#hero` (`opacity: 1`) and `scrollY = 0` without stuck states or errors. |
| Interactive Controls (Projects Filter & Cert Modal) | PASS | Clicking `Decision Systems` tab filtered `#projects` to `1` card (`HEXAMIND`); Cert modal opened (`Machine Learning for Natural Language Processing`) and dismissed on `Escape` (verified on `localhost:5173`). |
| Sound Default & Toggle | PASS | Verified default button state is `Muted` when `localStorage` is unset; clicking toggles `Muted` -> `SFX` -> `Muted`. |
| Responsive (`1440x900` & `390x844`) | PASS | Zero horizontal overflow (`overflowX: false`) on both desktop and mobile; single-line desktop Navbar; clean mobile Hero without overlap. |
| Reduced Motion (`prefers-reduced-motion: reduce`) | PASS | Verified `cursorLayerPresent: false` and all 6 section headings (`hero`..`contact`) at `opacity: 1` (verified on `localhost:5173`). |
| Automated Lighthouse / Firefox / WebKit | NOT RUN | Only Chromium via Playwright MCP was run in this environment; Lighthouse CLI and non-Chromium engines were not executed. |
