# Diagram — System & Component Architecture

## Purpose
Illustrates module boundaries, lazy WebGL gating, state stores, and static vs dynamic layers in `src/`. (`CURRENT IMPLEMENTATION`)

```mermaid
flowchart LR
    subgraph Entry["Application Shell (src/App.tsx)"]
        SVI["ScrollVideoIntro (#universe · 1100vh)"]
        Bridge["CinematicTransitionBridge"]
        CL["CursorLayer (z-45 · pointer-events-none)"]
        CanvasGate{"portfolioActive && isWebGLAvailable?"}
        SC["Lazy SceneCanvas (R3F)"]
        FB["FallbackBackdrop (CSS)"]
    end

    subgraph PortfolioMain["<main> Portfolio Sections"]
        Hero["HeroSection -> Overview (Static BG + 6 SDF FloatingLogos)"]
        About["AboutSection (4 Action Buttons + Shifted Portrait + 4 Skill Cards)"]
        Proj["ProjectsSection (Filter + TiltCard + SVG Preview)"]
        Exp["ExperienceSection (Timeline Spine + Education)"]
        Cert["CertificationsSection (3 Cards + Modal)"]
        Contact["ContactSection (Copy + Submit + +91 9566973429)"]
    end

    subgraph StateStores["Stores & Static Data"]
        PD["portfolioData.ts (CANDIDATE_PROFILE + PROFILE_ACTIONS)"]
        SS["scrollStore.ts (Mutable Read in useFrame)"]
        SAS["sectionAssemblyStore.ts (0.75x Multi-Cursor Queue)"]
        SE["soundEngine.ts (Web Audio Synth · Muted Default)"]
    end

    SVI -->|"top <= 88% vh"| CanvasGate
    CanvasGate -- Yes --> SC
    CanvasGate -- No --> FB
    SVI --> Bridge --> Hero
    Hero --> About --> Proj --> Exp --> Cert --> Contact
    PD --> About & Proj & Exp & Cert & Contact
    SAS <--> CL
    SAS --> About & Proj & Exp & Cert & Contact
    SS --> SC
    SE --> About & Cert & Contact & SAS
```

## Key Nodes
- **CanvasGate (`App.tsx`):** Guarantees zero dual-WebGL context allocation; mounts `SceneCanvas` lazily only after leaving Scene 01.
- **PortfolioMain:** Every interactive/section element participates cleanly in `sectionAssemblyStore` without shifting layout geometry.
- **Historical Isolation:** `src/scenes/universe/`..`window-transition/` stays unimported at runtime so Vite excludes it from production JS chunks.
