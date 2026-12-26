# 16 — Long-Term Maintenance Runbook

## Purpose
Operational recipes for updating portfolio content, resume, media assets, cursor choreography, dependencies, and links safely.

## Common Maintenance Playbooks

| Task | When | Exact File(s) to Edit | Verification |
|---|---|---|---|
| **Update Phone / Email / Social URLs** | Contact change | `CANDIDATE_PROFILE` in `src/data/portfolioData.ts` (`PROFILE_ACTIONS` & `ContactSection` inherit automatically; also check `ContactSection` hardcoded formatting if changed) | Run `npm run build` + check `#about` buttons (`tel:`/`href`) and `#contact` |
| **Update Resume PDF** | New CV version | Overwrite `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` (keeping filename, or update `PROFILE_ACTIONS.resume` in `portfolioData.ts`) | Open with PDF viewer / check `%PDF-` header & live browser `fetch()` `status: 200` |
| **Add / Edit Projects** | New build shipped | `PROJECTS` array in `src/data/portfolioData.ts` + optional SVG preview in `src/components/ui/ProjectPreview.tsx` + register `project-shell-<id>`, `project-title-<id>`, etc. in `cursorChoreography.ts` | Filter tabs (`All`, category), `userFiltered` bypass, external `rel="noopener noreferrer"` |
| **Add Skills / Internships / Certifications** | Career milestone | `SKILL_GROUPS`, `INTERNSHIPS`, `EDUCATION`, `CERTIFICATIONS` in `src/data/portfolioData.ts` (if adding a new card index, add `about-skill-<idx>` / `experience-intern-<idx>` / `cert-card-<idx>` to `SECTION_CHOREOGRAPHY`) | Check `cursorChoreography.ts` step count matches rendered cards |
| **Replace Intro Video** | New 3D render | Overwrite `public/media/intro/portfolio-intro-desktop.mp4`, `-mobile.mp4`, `intro-poster.webp`; update `INTRO_VIDEO_DURATION_SEC` in `ScrollVideoIntro.tsx` if duration changed | Scrub `#universe` desktop + mobile, check zero seek stalls |
| **Tune Overview Floating Logos** | Visual tweak | `OVERVIEW_LOGO_ANCHORS` / `OVERVIEW_MOTION_CONFIG` in `src/components/sections/Overview/` | Inspect desktop `1536×700`, `1440×900` & mobile `390×844` |
| **Dependency Upgrades** | Quarterly / security | `package.json` (`npm audit`, `npm outdated`) -> `npm run build` -> full Playwright QA | Check Three/R3F/React 19 compatibility & console warnings |
