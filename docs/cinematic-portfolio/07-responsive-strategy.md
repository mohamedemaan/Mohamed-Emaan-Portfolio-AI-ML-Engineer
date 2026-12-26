# 07 — Responsive Strategy

- **Desktop (`>= 1024px`):** Full 4-cursor concurrent assembly (`10` cursors in Contact finale), 3D `HeroNeuralCore` + crisp SVG fallback inside orbital reticle, 12-column asymmetric grids.
- **Tablet (`768px–1023px`):** Capped to `3` concurrent cursors (`5` in Contact finale), responsive 2-column grids, collapsible mobile/tablet navigation drawer.
- **Mobile (`< 768px`):** Automatically switches video source to `portfolio-intro-mobile.mp4` (`1280x720`), caps concurrent cursors to `2` (`3` in finale), disables hover-dependent 3D card tilt on touch, prevents horizontal overflow (`overflow-x-clip`), and applies `object-fit: contain` on portrait aspect ratios (`max-aspect-ratio: 1/1`) in `ScrollVideoIntro.css`.
- **Anchor Alignment:** `scroll-mt-20` on all 6 sections guarantees fixed Navbar never overlaps section headings.
