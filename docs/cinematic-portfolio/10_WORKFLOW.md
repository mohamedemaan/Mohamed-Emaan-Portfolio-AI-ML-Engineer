# 10 — Development & AI-Assisted Workflow

## Purpose
Operational SOP for developing, reviewing, testing, documenting, and shipping small targeted upgrades across Antigravity, local PowerShell, Playwright, GitHub, and Vercel.

## Lifecycle Flow
`Idea -> Research -> Requirements -> Design -> Architecture -> Build -> Test -> Secure -> Deploy -> Maintain`

## Connected Toolchain (`CONFIRMED` Status)

| Tool / Platform | Role | Verified State in This Workspace |
|---|---|---|
| **Google Antigravity** | Code edits, planning, inspection, documentation | Active workspace `c:\Users\EMAAN\mohamed-emaan-portfolio\mohamed-emaan-portfolio` |
| **Playwright MCP** | Live desktop/mobile UI, cursor choreography, tooltip & PDF verification | Connected (`playwright_playwright`) |
| **Vercel MCP** | Project linking, deployment tracking, status & logs | Connected (`vercel-plugin_vercel`, team `mohamed-emaan-s-projects`) |
| **GitHub CLI (`gh`) / `git`** | Source push to `mohamedemaan/Mohamed-Emaan-Portfolio-AI-ML-Engineer` | Connected via user PowerShell (`run_command` blocked inside IDE shell) |
| **ChatGPT Project ("Portfolio website")** | Historical storyboard conversations | External to Antigravity (`BLOCKED` unless user exports/pastes text) |

## Task Execution Loop (Mandatory 6-Step Habit)
1. **Inspect First:** Read target component (`AboutSection.tsx`, `Overview/`, etc.), `portfolioData.ts`, and `cursorChoreography.ts`.
2. **Scoped Edit Only:** Modify only authorized files without altering unrelated sections (`Hero`, `Projects`, `Experience`, `Certifications`, `Contact`).
3. **Register Cursor Targets:** Whenever adding animated UI elements, wrap in `<AssemblyTarget>` and register unique `targetId` in `SECTION_CHOREOGRAPHY`.
4. **Local Build Gate:** Run `npm run build` (`tsc && vite build`) locally and confirm zero TS/Vite errors.
5. **Playwright Verification Gate:** Capture & verify desktop (`1440×900`, `1366×768`, `1280×720`), mobile (`390×844`, `375×812`), reduced motion, tooltips, zero console errors/warnings, and valid HTTP asset responses (`200`/`206`).
6. **Git Push & Vercel Verification:** Commit with conventional prefix, `git push origin main`, and confirm Vercel deployment reaches `READY` (`production`) via `open_deployments` or `get_deployment`.
