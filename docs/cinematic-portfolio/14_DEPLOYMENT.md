# 14 — Deployment Architecture & Vercel CI/CD

## Purpose
Document the live GitHub-to-Vercel production deployment workflow, SPA routing rules, headers, and verification URLs.

## 1. Live Environment Details (`CONFIRMED`)
- **GitHub Repository:** `https://github.com/mohamedemaan/Mohamed-Emaan-Portfolio-AI-ML-Engineer.git` (branch `main`, last pushed commit `b4db7f923aec8de20f2ace44cdcb4536215161fc`)
- **Vercel Project:** `mohamed-emaan-portfolio-ai-ml-engineer` (`prj_ip4V8fF7ReAlPrrYruTskK9KZQ9U`)
- **Vercel Team / Scope:** `mohamed emaan's projects` (`team_7KBTLozsLqUEw5dTTHCaT58K`, slug `mohamed-emaan-s-projects`)
- **Live Primary Production URL:** `https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app`
- **Deployment Status Verified:** `dpl_DkGiv5Gvm849ovNduhEh52ujco6P` (`READY`, `production`, framework `vite`, `aliasError: null`)

## 2. Build & Routing Config (`vercel.json`)
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

## 3. Deploying Updates (`GitHub Auto-Deploy Flow`)
1. Run `npm run build` locally to confirm TypeScript + Vite succeed before pushing.
2. Verify `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` and all media assets are tracked by Git (`git status`).
3. Commit and push to `main`:
   ```powershell
   git add .
   git commit -m "feat: add About profile action buttons and final resume PDF"
   git push origin main
   ```
4. Vercel automatically triggers a production build from `main` and updates the live alias once `readyState === "READY"`.

## 4. Production Smoke Checklist After Each Deploy
- Load root URL and verify `#universe` video scrubs/skips cleanly (`portfolio-intro-desktop.mp4` HTTP `206`).
- Confirm Hero `#hero` has zero `<header>` Navbar and displays all 6 floating logos completely inside viewport.
- Verify `/resume/Mohamed_Emaan_Final_HR_Resume.pdf` returns HTTP `200` with `application/pdf` (not SPA-rewritten to `text/html` `index.html`). *(Note: static files inside `public/` take precedence over `vercel.json` `rewrites` automatically on Vercel!)*
- Rollback if needed via Vercel dashboard or `vercel rollback <deployment-url>` / `request_promote`.
