# 06 — Animation Assignment Matrix

| Section | Element | Primary Animation | Secondary / Cursor | Trigger |
|---|---|---|---|---|
| `#universe` | 33.3s Video | Scroll-scrubbed seek (`has_b_frames=0`) | `Workspace Ready` cue | Scroll |
| Bridge | Transition | Atmospheric gradient + hairline glow | `CinematicTransitionBridge` | `#hero` enter |
| `#hero` | Name / Role | `LetterStaggerText` / `MaskRevealText` | `cursor-01`, `cursor-02` carry & snap | Scroll / Anchor |
| `#hero` | Tagline / CTAs | `WordBlurReveal` / `MagneticWrap` | `cursor-06`, `cursor-05`, `cursor-10` | Scroll / Hover |
| `#about` | Portrait | `ClipImageReveal` (blur-to-sharp + scanline) | `cursor-04`, `cursor-09` frame draw | Scroll / Parallax |
| `#about` | Skill Matrix | Staggered card + badge scale reveal | `cursor-08`, `cursor-10` | Scroll |
| `#projects` | Cards / Previews | `TiltCard` + animated SVG path draw | `cursor-08`, `cursor-04`, `cursor-05`, `cursor-10` | Scroll / Tab |
| `#experience` | Timeline | Scroll-scrubbed `scaleY` spine + nodes | `cursor-09`, `cursor-07`, `cursor-02`, `cursor-10` | Scroll |
| `#certifications` | Credentials | `LightSweepText` + modal dialog | `cursor-01`, `cursor-04`, `cursor-08`, `cursor-03`, `cursor-10` | Scroll / Click |
| `#contact` | Finale | Staggered form & copy reveal | All 10 cursors (`01`–`10`) collaborate | Scroll |
