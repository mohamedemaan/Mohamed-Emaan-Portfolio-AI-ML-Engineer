# 17 — Project Roadmap

## Purpose
Track completed engineering milestones, immediate pending actions, and prioritized future enhancements without inventing calendar dates.

## Status Key
`Completed` | `Current` | `Next` | `Planned` | `Future` | `Blocked`

## Roadmap Items

| Priority | Item | Status | Dependencies & Completion Criteria |
|---|---|---|---|
| **P0** | Scroll-scrubbed 33.3 s 3D intro video (`ScrollVideoIntro`) & single-context lazy `SceneCanvas` | `Completed` | Verified live on dev & Vercel `dpl_DkGiv5Gvm849ovNduhEh52ujco6P` |
| **P0** | Single Zero-Gravity Developer Overview (6 SDF logos, static portrait/bg, global Navbar removed, `100svh` screen-fit) | `Completed` | Verified across 7 viewports with `0` console errors |
| **P0** | Contact phone update (`+91 9566973429`) across `portfolioData.ts` & `#contact` | `Completed` | Live on Vercel + verified in Playwright |
| **P0** | About section profile right-shift, 4 glass action buttons, real 1-page `Mohamed_Emaan_Final_HR_Resume.pdf`, 4 cursor assembly targets | `Current` (QA done; awaiting commit/push) | Run local `npm run build`, push to `main`, confirm new Vercel deployment `READY` |
| **P1** | Standardize `rel="noopener noreferrer"` on `App.tsx` footer external anchors + add `Content-Security-Policy` in `vercel.json` | `Next` | Audit all `target="_blank"` anchors; verify Data URI images allowed for SDF logos |
| **P2** | Convert bundled Overview reference PNGs (`AI_ML Engineer...png`, `1000467017-ezremove.png`) to lighter WebP via `prepare_overview_assets.mjs` | `Planned` | Preserve 2688×1512 visual crispness while shrinking `4.7 MB` fallback PNG |
| **P2** | Archive or exclude unreferenced raw `assets-work/mohamed-emaan-3d-portfolio-intro.mp4` (`51.96 MB`) from future Git packs if repo size optimization is desired | `Planned` | Preserve local backup outside repo before cleaning |
| **P3** | Add lightweight Vitest / Playwright CI workflow (`.github/workflows/`) running `tsc && vite build` and E2E checks on PRs | `Future` | Confirm GitHub Actions quotas & Vercel Deployment Checks |
| **P3** | Recover/export 3 external ChatGPT Project conversation logs into `references/conversation-summary.md` | `Blocked` | External ChatGPT threads inaccessible from Antigravity unless user exports/pastes |
