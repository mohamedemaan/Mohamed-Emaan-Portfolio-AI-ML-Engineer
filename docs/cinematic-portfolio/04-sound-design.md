# 04 — Sound Design

## Architecture (`src/lib/soundEngine.ts` & `src/audio/soundConfig.ts`)
- **Synthesis Method:** 100% original, copyright-free Web Audio API synthesis (oscillators + bandpass-filtered noise sweeps). Zero external third-party audio files required.
- **Default State:** **Muted (`enabled = false`)** on first load, persisting user choice in `localStorage` (`emaan_portfolio_sound_enabled`).
- **Autoplay Compliance:** `AudioContext` is never created or resumed until an explicit pointer/keyboard/touch gesture and toggle activation.
- **Anti-Spam & Reverse-Scroll Protection:**
  - Simultaneous active voice cap (`MAX_ACTIVE_VOICES = 5`).
  - Per-cue cooldowns (`180ms`–`1800ms`).
  - `playChoreographyCue(cue, direction)` suppresses choreography audio when `direction === 'backward'`.
  - Scroll/choreography sounds disabled automatically under `prefers-reduced-motion: reduce`.
- **Controls:** Persistent Mute/SFX buttons in both `Navbar` and `<footer>`.
