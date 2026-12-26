# Diagram — Data, Asset & Contact Flow

## Purpose
Shows how centralized TypeScript data, `public/` static files, and `assets-work/` reference PNGs flow to UI components and Vercel `dist/` output (`CURRENT IMPLEMENTATION`).

```mermaid
flowchart TD
    DataFile["src/data/portfolioData.ts"] --> Profile["CANDIDATE_PROFILE"]
    DataFile --> Actions["PROFILE_ACTIONS (BASE_URL-aware)"]
    DataFile --> Arrays["SKILL_GROUPS · PROJECTS · INTERNSHIPS · EDUCATION · CERTIFICATIONS"]

    Profile & Arrays --> Sections["About · Projects · Experience · Certifications · Contact · Footer"]
    Actions --> AboutBtns["AboutSection 4 Action Anchors"]

    AssetsWork["assets-work/.../AI_ML Engineer + 1000467017 + Neon 3D Icons Grid.png"] -->|Vite Static Bundle| OverviewStage["OverviewStage.tsx + Canvas2D SDF logoExtractor.ts"]
    PublicFiles["public/ (portrait.png · media/intro/*.mp4 · resume/Mohamed_Emaan_Final_HR_Resume.pdf)"] -->|Copied Verbatim to dist/| VercelCDN["Vercel Static CDN (public/ precedes SPA rewrite)"]

    VercelCDN --> AboutBtns
    VercelCDN --> IntroVideo["ScrollVideoIntro.tsx"]
```

## Data Integrity Rules
- Single source of truth prevents phone/URL drift (`+91 9566973429` updated across Contact, About `tel:`, and Footer from `CANDIDATE_PROFILE` & `PROFILE_ACTIONS`).
- Raw `public/resume/Mohamed_Emaan_Final_HR_Resume.pdf` bypasses bundler modification so original `%PDF-1.4` bytes stay intact.
