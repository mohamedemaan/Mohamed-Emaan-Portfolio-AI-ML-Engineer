# Zero-Gravity Developer Overview (`overview-correction`)

Single corrected Overview experience (`src/components/sections/Overview/`) replacing all previous Blender arm-rig, hand-wave, and `Classic`/`Living` variant implementations, with the global floating top navigation bar completely removed and screen-fit stage scaling applied.

## What Changed

- **Single Overview Only:** Removed `Classic Overview` / `Living Overview` variants, variant selector buttons, `Wave Again` control, and the bottom `SCROLL` pill from the Overview section.
- **Global Top Navigation Removed:** Removed the entire floating `<Navbar />` header bar (`Mohamed Emaan A`, `AI / ML ENGINEER`, `01. Overview` .. `06. Contact`) from `src/App.tsx` and neutralized `src/components/layout/Navbar.tsx`.
- **Zero Character Animation / Zero Blender:** Person, face, hair, hands, watch, `AI/ML ENGINEER` typography, quotes, perspective grid, cyan-blue lighting, and camera are 100% static.
- **Six Floating Logos Only:** `Python`, `Power symbol`, `Jupyter`, `TensorFlow`, `Visual Studio Code`, and `GitHub` are extracted cleanly from `Neon 3D Developer Icons Grid.png` via calibrated SDF masking (`logoExtractor.ts`) and float smoothly in localized zero-gravity CSS keyframe loops (`overview.css`).
- **Full-Screen Fit Alignment:** Updated `.overview` and `.overview__stage` (`height: 100svh`, `width: min(100%, calc(100svh * 16 / 9))`) paired with a static blurred ambient backdrop (`.overview__ambient-bg`) so the entire 16:9 portrait and all six logos fit cleanly inside any desktop/laptop viewport without cropping the bottom logos (`Power`, `Jupyter`, `GitHub`) or overflowing vertically.
