# Diagram — Visitor & Recruiter User Flow

## Purpose
Maps end-to-end visitor interactions from initial load through Hero, About CV/contact actions, Projects, and Contact submission (`CURRENT IMPLEMENTATION`).

```mermaid
flowchart TD
    Start["Open Live URL / localhost:5173"] --> RMCheck{"prefers-reduced-motion?"}
    RMCheck -- Reduce --> StaticIntro["Hold Frame 32.8s + Enter Portfolio CTA"]
    RMCheck -- Full Motion --> ScrollIntro["Scroll 1100vh Video Scrub (0s -> 33.3s) or Skip Link"]

    StaticIntro --> Overview["Enter Overview (#hero)"]
    ScrollIntro -->|"progress >= 0.86 pill / scroll"| Overview

    Overview -->|"6 SDF Logos Float Locally"| ScrollDown["Scroll Down to #about"]
    ScrollDown --> Assembly["15-Cursor 0.75x Assembly Reveals #about"]

    Assembly --> Actions{"About Action Rail"}
    Actions -->|LinkedIn| ExtLI["New Tab: linkedin.com/in/mohamed-emaan-05b829408"]
    Actions -->|GitHub| ExtGH["New Tab: github.com/mohamedemaan"]
    Actions -->|Download CV| PDF["Download /resume/Mohamed_Emaan_Final_HR_Resume.pdf"]
    Actions -->|Phone| Tel["OS Dialer: tel:+919566973429"]

    ScrollDown --> Projects["#projects · Filter Categories & Inspect Repos"]
    Projects --> Experience["#experience · Internship Timeline & Education"]
    Experience --> Certs["#certifications · Click Card -> Credential Modal"]
    Certs --> Contact["#contact · Copy Details or Submit Form / mailto"]
```

## Relationships & Accessibility Guarantees
- Visitors on `prefers-reduced-motion: reduce` never get trapped behind scroll scrubbing or hidden cursor targets (`completeAllImmediate()`).
- Visitors can click `#hero` skip directly from intro, click `Reveal Section` during section assembly, or click footer `#universe` to replay the intro.
