# Security Policy

Security posture, active hardening controls, data scope, and responsible vulnerability reporting guidelines for **Mohamed-Emaan-Portfolio-AI-ML-Engineer**.

For detailed architectural security notes, see [docs/cinematic-portfolio/11_SECURITY.md](docs/cinematic-portfolio/11_SECURITY.md).

## Supported Versions

| Branch / Deployment | Status |
|---|---|
| `main` (`https://mohamed-emaan-portfolio-ai-ml-engin.vercel.app`) | Supported & actively maintained |

## Active Security Controls

- **Hardened HTTP Headers (`vercel.json`):**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **External Link Isolation:** External profile/project links opening in new tabs use `rel="noopener noreferrer"` (`AboutSection.tsx` and portfolio links).
- **Zero Secret Storage:** `.env` and `.env.*` (except `.env.example`) are ignored via `.gitignore`. Client runtime uses public build configuration only (`import.meta.env.VITE_CONTACT_ENDPOINT` optional webhook fallback to `mailto:`).
- **Safe Rendering:** No `dangerouslySetInnerHTML`, `eval`, or unescaped HTML injection; all portfolio content is strongly typed in `src/data/portfolioData.ts`.
- **HTTPS Transport:** Production traffic is served exclusively over HTTPS on Vercel's edge network.

## Public vs Private Information Boundary

- Contact details published in `src/data/portfolioData.ts` (`mohamedemaan.a@gmail.com`, `+91 9566973429`, LinkedIn, GitHub) and `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` are **intentionally public** portfolio contact channels.
- Contributors must never commit API keys, personal tokens (`VERCEL_TOKEN`, `GH_TOKEN`), `.env` files, or private machine credentials.

## Reporting a Vulnerability

If you discover a security issue (e.g., dependency advisory, XSS vector, misconfigured header, or exposed asset):

1. **Do not** open a public GitHub issue with exploit details.
2. Email **`mohamedemaan.a@gmail.com`** directly with:
   - Affected URL or file path
   - Reproduction steps or proof of concept
   - Suggested remediation (if known)
3. You will receive acknowledgment and a timeline for remediation as quickly as possible.
