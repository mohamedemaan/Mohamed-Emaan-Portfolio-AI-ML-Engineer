# 01 — Repository Audit

## Stack & Structure
- **App Root:** `c:\Users\EMAAN\mohamed-emaan-portfolio\mohamed-emaan-portfolio`
- **Framework:** React `19.0.0`, TypeScript `5.7.3`, Vite `6.2.0` (`6.4.6` installed)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animation & 3D:** Framer Motion `12.4.7`, Three.js `0.174.0`, `@react-three/fiber` `9.0.0`, `@react-three/drei` `10.0.0`, Lucide React `0.475.0`
- **Video Master:** `../portfolio-intro-video/out/mohamed-emaan-portfolio-intro-character-replaced-4k.mp4` (`3840x2160`, `30fps`, `38.0s`, H.264)
- **Active Web Video Assets:**
  - `public/media/intro/portfolio-intro-desktop.mp4` (`1920x1080`, `30fps`, `33.3s`, `has_b_frames=0`, H.264)
  - `public/media/intro/portfolio-intro-mobile.mp4` (`1280x720`, `30fps`, `33.3s`, `has_b_frames=0`, H.264)
  - `public/media/intro/intro-poster.webp`

## Baseline Issues Identified
1. **Blank Section Bug (`#about`):** `useInView(sectionRef, { once: true, amount: 0.02 })` could fail to trigger on instant anchor jumps or tall viewports, leaving `#about` invisible (`opacity: 0`) except for the decode eyebrow.
2. **Hero Reticle Empty in Lite / Fallback Mode:** When WebGL `HeroNeuralCore` was inactive (`Lite` mode or no WebGL), the Hero right-hand orbital reticle rendered as an empty ring.
3. **Sound Default Unmuted:** `soundEngine.ts` initialized `enabled = true`, contradicting autoplay & muted-by-default UX guidelines.
4. **Navbar Wrapping:** At `1440px` desktop, multi-word nav labels (`02. Identity & Stack`) wrapped onto 2 lines.
5. **Portrait Background Contrast:** `public/portrait.png` had a bright white studio background inside a dark card.
6. **Missing Cursor Choreography Engine:** No virtual cursor team assembled sections during scroll.
