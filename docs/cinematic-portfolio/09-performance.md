# 09 — Performance Engineering

- **Single WebGL Context Budget:** `SceneCanvas` is lazy-loaded (`React.lazy`) only after approaching `#hero`, guaranteeing zero WebGL context contention with the scroll video.
- **Hardware-Adaptive Quality Tiers (`detectQualityTier`):** Automatically selects `high`, `balanced`, or `lite` based on viewport width, `navigator.hardwareConcurrency`, `deviceMemory`, and `prefers-reduced-motion`, with a manual Navbar toggle.
- **Video Optimization:** Uses pre-transcoded zero-B-frame (`has_b_frames=0`) `portfolio-intro-desktop.mp4` (`1920x1080`) and `portfolio-intro-mobile.mp4` (`1280x720`) with `requestVideoFrameCallback`, `SEEK_EPSILON_SEC = 0.016`, and a 450ms stall guard instead of raw 4K seeking.
- **Cursor Layer Efficiency:** Measures `[data-cursor-target]` elements only for sections currently intersecting the viewport (`rect.bottom > 0 && rect.top < vh`), pauses the single `requestAnimationFrame` loop when idle or `document.hidden`, and animates via GPU-composited `translate3d` and `opacity`.
