# 19 — Final Project Acceptance Criteria

Only mark `[x]` for checks directly verified in this workspace/session. Items awaiting a fresh local run or manual action stay `[ ]`.

## Visual & Design System
- [x] Existing dark futuristic identity (`#040711`, `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) preserved across all sections.
- [x] Global top floating Navbar removed across website (`hasHeader: false`).
- [x] Hero Overview renders static Mohamed Emaan portrait, static `AI/ML ENGINEER`, quotes, grid & lighting, and fits inside `1536×700`, `1440×900`, `1920×1080`, `1366×768`, `768×1024`, `390×844`, `375×667` with `overflowX: false`.
- [x] Exactly six SDF-extracted logos float locally (`Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `VS Code`, `GitHub`) with no dark outer halo.
- [x] About profile portrait shifted slightly right inside existing card (`sm:justify-end`) without cropping/replacing face, keeping `ID: EMAAN-2027`, `AI & DS`, bio, Languages, and all 4 skill cards intact.

## Functional & Content
- [x] Phone number updated to `+91 9566973429` (`portfolioData.ts`, `ContactSection.tsx`, `cursorChoreography.ts`, `AboutSection.tsx`).
- [x] About LinkedIn (`https://linkedin.com/in/mohamed-emaan-05b829408`) & GitHub (`https://github.com/mohamedemaan`) anchors open safely in new tabs (`target="_blank" rel="noopener noreferrer"`).
- [x] About Download CV anchor serves real 1-page `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` (`status: 200`, `application/pdf`, `78,438` bytes, `%PDF-1.4`).
- [x] About Phone button uses `tel:+919566973429` (`aria-label="Call +91 95669 73429"`).
- [x] Hover tooltip (`LinkedIn`) displays cleanly (`opacity: 1`).

## Animation & Accessibility
- [x] Multi-cursor assembly runs concurrently at `0.75x` playback speed (`about-linkedin-button`, `about-github-button`, `about-resume-button`, `about-phone-button` individually driven by `cursor-04`, `cursor-08`, `cursor-12`, `cursor-13`).
- [x] Mobile viewports (`390×844`, `375×812`) switch About action rail cleanly to horizontal row with `44×44` touch targets.
- [x] `prefers-reduced-motion: reduce` switches Hero to `static-fallback` and immediately settles all About targets.
- [x] Browser console shows `0` errors and `0` warnings during tested Playwright runs.

## Build, GitHub & Production Deployment
- [x] TypeScript + Vite production build (`npm run build`) verified passing on Zero-Gravity Overview (`b4db7f9`).
- [ ] Re-run local `npm run build` (`tsc && vite build`) after latest About action-button edits (`AboutSection.tsx`, `portfolioData.ts`, `cursorChoreography.ts`, `docs/`).
- [ ] Commit & push latest About buttons + `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` + `docs/` to `origin/main` on GitHub.
- [ ] Verify new Vercel production deployment reaches `READY` and `/resume/Mohamed_Emaan_Final_HR_Resume.pdf` returns HTTP `200` on `mohamed-emaan-portfolio-ai-ml-engin.vercel.app`.
