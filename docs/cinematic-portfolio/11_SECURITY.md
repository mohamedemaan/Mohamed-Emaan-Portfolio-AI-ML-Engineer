# 11 — Security Posture & Review

## Purpose
Security assessment, confirmed controls, intentionally public data boundaries, and hardening recommendations for this static/client-rendered React SPA deployed on Vercel.

## 1. Confirmed Security Controls (`CURRENT IMPLEMENTATION`)

| Control | Implementation | Location |
|---|---|---|
| **HTTP Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` | `vercel.json` |
| **Safe External Links** | `target="_blank" rel="noopener noreferrer"` on external LinkedIn & GitHub anchors (`AboutSection.tsx`, verify consistently in `ProjectsSection.tsx`/`ContactSection.tsx`/`App.tsx`) | `AboutSection.tsx` |
| **Zero Secret Commits** | `.env` & `.env.*` (except `.env.example`) ignored via `.gitignore`; optional contact webhook uses public runtime `import.meta.env.VITE_CONTACT_ENDPOINT` fallback to `mailto:` | `.gitignore`, `ContactSection.tsx` |
| **No `dangerouslySetInnerHTML`** | All sections render structured JSX / TypeScript arrays from `portfolioData.ts`; no raw HTML injection or `eval` | `src/` |
| **HTTPS Production Delivery** | Served over TLS by Vercel edge network (`*.vercel.app`) | Vercel |

## 2. Public vs Private Data Classification (`CONFIRMED`)
- **Intentionally Public Portfolio Data:** Name, role, city (`Ayyampettai, Thanjavur, Tamil Nadu, India`), email (`mohamedemaan.a@gmail.com`), phone (`+91 9566973429`), LinkedIn, GitHub, education/internships/certifications, resume PDF (`Mohamed_Emaan_Final_HR_Resume.pdf`).
- **Private / Never Commit:** `.env*` secrets, `VERCEL_TOKEN`, personal OAuth credentials, unrelated machine paths.

## 3. Recommended Security Improvements (`RECOMMENDED` — Not Yet Active)
1. **Strict `rel="noopener noreferrer"` Audit:** Notice `App.tsx` footer GitHub/LinkedIn links currently use `target="_blank" rel="noreferrer"`; modernize all remaining external links to `rel="noopener noreferrer"`.
2. **Content Security Policy (CSP):** Add a `Content-Security-Policy` header in `vercel.json` permitting `'self'`, Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), `'unsafe-inline'` only if required by Tailwind/Vite styles, and data URLs (`data:` image URIs required by Canvas2D SDF `logoExtractor.ts`).
3. **Dependency Auditing:** Run `npm audit` periodically locally for transitive Vite/Three/React advisories.
4. **Contact Spam Protection:** If wiring `VITE_CONTACT_ENDPOINT` to Formspree/API later, enforce rate limiting or Turnstile/validation server-side.
