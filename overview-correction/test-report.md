# Test & Verification Report

Final post-edit browser verification executed against `http://localhost:5173/?qa=4#hero` (Vite v6.4.6) using Playwright MCP, alongside `npm run build` (`tsc && vite build`).

## 1. Acceptance Matrix

| Check | Status | Observed Evidence |
| --- | --- | --- |
| Global top Navbar completely removed | **PASS** | `hasHeader: false`, `hasNavbarText: false` across desktop & mobile (`header` not mounted anywhere). |
| Single Overview (no Classic/Living, no Wave Again, no SCROLL pill) | **PASS** | `stageType: "zero-gravity"` with only the clean base and 6 logos rendered. |
| Screen-fit & alignment at `1536 × 700` (laptop wide Chrome) | **PASS** | `overflowX: false`, `stageRect: 1244.4 × 700` centered; all 6 logos reported `fullyInViewport: true` (`top >= 0`, `bottom <= 700`). |
| Desktop viewports (`1920×1080`, `1440×900`, `1366×768`) | **PASS** | `overflowX: false` at all 3 viewports; `allLogosInViewport: true`; desktop capture saved to `screenshots/desktop-initial.png`. |
| Tablet & Mobile (`768×1024`, `390×844`, `375×667`) | **PASS** | `overflowX: false` at all 3 viewports (`stageRect: 382 × 214.9` at `390×844`); capture saved to `screenshots/mobile.png`. |
| Localized zero-gravity floating across timestamps | **PASS** | Computed CSS `transform` matrices changed independently across `t` samples while `.overview__bg` stayed static. |
| Reduced motion toggle (`reduce` <-> `no-preference`) | **PASS** | Switches cleanly to `stageType: "static-fallback"` (`floatingMovers: 0`) and back to 6 floating logos with zero errors. |
| Forward & reverse scroll + offscreen pause | **PASS** | At `#contact`: `pausedAtContact: 6`, `floatingAtContact: 0`, `hasPhone: true` (`+91 9566973429`). Back at `#hero`: `resumedAtHeroFloatingCount: 6`. |
| Browser console | **PASS** | `0` console errors, `0` console warnings. |
| Production build (`npm run build`) | **PASS** | `tsc && vite build` succeeded cleanly (`✓ 2054 modules transformed`, `✓ built in 49.48s`). |
