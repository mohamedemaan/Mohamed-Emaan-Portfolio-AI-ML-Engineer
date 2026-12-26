# 08 — Accessibility

- **Semantic Landmarks & Headings:** `<header>`, `<nav aria-label="Primary Portfolio Navigation">`, `<main>`, `<footer>`, single `<h1>` in Hero, sequential `<h2>`/`<h3>` hierarchy.
- **Real vs. Virtual Cursor Separation:** `CursorLayer` and `CursorAgent` strictly use `pointer-events: none` and `aria-hidden="true"`, keeping the visitor's real cursor, text selection, keyboard focus, and link clicks 100% unobstructed.
- **Non-Blocking Content:** `useSectionActive` guarantees sections never remain stuck at `opacity: 0` when jumped to or scrolled rapidly.
- **Keyboard & Dialogs:** Skip-to-portfolio link (`Skip intro to portfolio`), visible focus rings (`focus-visible:ring-2`), Escape key dismissal on mobile nav drawer and certification spotlight modal (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`).
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Disables `CursorLayer` (`null`), disables scroll-scrubbed video runway (switches to `100vh` static hold with `Enter Portfolio` button), suppresses choreography sound cues, and keeps all 6 sections immediately visible at `opacity: 1`.
