# Reference Analysis

## 1. Source Assets Located in Workspace

| Role | Exact Workspace Path | Dimensions |
| --- | --- | --- |
| Image 01 — Final Composition & Static Fallback Poster | `assets-work/portfolio reference images and videos/portfolio reference images & video/1000467017-ezremove.png` | `2688 × 1512` (16:9) |
| Image 02 — Clean Static Base (Person + Background + Typography) | `assets-work/portfolio reference images and videos/portfolio reference images & video/AI_ML Engineer in a Futuristic Grid.png` | 16:9 clean frame |
| Image 03 — Six Logo Source Sheet (2×3 Grid) | `assets-work/portfolio reference images and videos/portfolio reference images & video/Neon 3D Developer Icons Grid.png` | `1536 × 1024` |
| Image 04 — UI Sizing & Removal Markup | Attached screenshot (`media_1798284219505_1191dbb0.png`) | UI annotation reference |
| Image 05 — Laptop Cropping & Navbar Removal Markup | Attached screenshot (`media_1798286784212_5286396e.jpg`) | Final viewport/header feedback |

## 2. Calibrated Source Grid Tile Geometry (`Neon 3D Developer Icons Grid.png`, `1536 × 1024`)

Scanned in-browser along X/Y axes to locate the bright outer cyan 3D bevel rims and trim surrounding dark blur halos:

| Logo ID | Grid Cell `[row, col]` | Shape | Source Center `(cx, cy)` | Half-Extents `(halfW, halfH)` | Extracted Runtime Canvas Size |
| --- | --- | --- | --- | --- | --- |
| `python` | `[0, 0]` | `rounded-square` | `(294.5, 261.5)` | `(171.5, 174.5)` | `347 × 353` |
| `tensorflow` | `[0, 1]` | `circle` | `(765.0, 267.5)` | `(181.0, 181.0)` | `366 × 366` |
| `vscode` | `[0, 2]` | `rounded-square` | `(1235.0, 260.0)` | `(175.5, 175.5)` | `355 × 355` |
| `github` | `[1, 0]` | `rounded-square` | `(296.0, 702.5)` | `(178.0, 179.5)` | `360 × 363` |
| `jupyter` | `[1, 1]` | `rounded-square` | `(763.5, 703.0)` | `(177.5, 179.5)` | `359 × 363` |
| `power` | `[1, 2]` | `rounded-square` | `(1232.5, 702.0)` | `(177.5, 180.0)` | `359 × 364` |

## 3. Normalized Composition Anchors (`src/components/sections/Overview/logoAnchors.ts`)

Derived from `1000467017-ezremove.png`, keeping the left three icons strictly left of the portrait and the right three strictly right of the portrait:

| Logo | Side | `cx` | `cy` | `widthNorm` | `heightNorm` | `baseTiltDeg` |
| --- | --- | --- | --- | --- | --- | --- |
| `python` | left | `0.3134` | `0.4061` | `0.118` | `0.2098` | `-16°` |
| `power` | left | `0.1740` | `0.6250` | `0.106` | `0.1880` | `+18°` |
| `jupyter` | left | `0.3050` | `0.8080` | `0.080` | `0.1420` | `-5°` |
| `tensorflow` | right | `0.6840` | `0.3350` | `0.114` | `0.2027` | `-3°` |
| `vscode` | right | `0.8384` | `0.4623` | `0.084` | `0.1490` | `+8°` |
| `github` | right | `0.7420` | `0.7360` | `0.107` | `0.1902` | `-12°` |

## 4. UI Cleanup & Screen-Fit Adjustments

- **Global Top Bar Removed (`media_1798286784212_5286396e.jpg` red box):** Removed `<Navbar />` completely from `src/App.tsx` and neutralized `src/components/layout/Navbar.tsx`.
- **Screen-Fit Scaling (`overview.css`):** Changed `.overview__stage` from `width: max(100%, calc(100svh * 16 / 9))` (which caused wider-than-16:9 laptop viewports to exceed `100svh` height and clip Power, Jupyter, and GitHub at the bottom) to `width: min(100%, calc(100svh * 16 / 9))` inside `.overview { height: 100svh; }` with `.overview__ambient-bg` behind it.
- **Bottom Controls Removed:** No `Living Overview` / `Classic Overview` mode switch, `Wave Again` button, or `SCROLL` indicator pill.
