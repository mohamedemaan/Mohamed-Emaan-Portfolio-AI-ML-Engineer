# 05 — Cursor Choreography Engine

## Modules (`src/cursor/`)
- `cursorTypes.ts`: State machine (`IDLE` -> `ENTERING` -> `APPROACHING` -> `SELECTING` -> `PICKING_UP` -> `CARRYING` -> `ALIGNING` -> `PLACING` -> `SNAPPING` -> `CONFIRMING` -> `RELEASING` -> `EXITING`), actions, and step contracts.
- `cursorConfig.ts`: 10 distinct virtual cursor agents (`cursor-01` through `cursor-10`) and responsive concurrent caps (`desktop: 4 / 10 finale`, `tablet: 3 / 5 finale`, `mobile: 2 / 3 finale`).
- `targetRegistry.ts`: Measures live DOM `[data-cursor-target]` bounding rects on demand when a section is active in the viewport.
- `cursorStateMachine.ts`: Pure deterministic Cubic Bézier path evaluator + spring overshoot snap curve. Places pointers cleanly at element corner anchors (`left - 8`) and floats carrying ghosts above-right (`y - 34`) without obscuring final typography.
- `cursorChoreography.ts`: Data-driven assembly sequences for `#hero`, `#about`, `#projects`, `#experience`, `#certifications`, and the 10-cursor `#contact` finale.
- `CursorAgent.tsx` & `CursorLayer.tsx`: Fixed overlay (`pointer-events: none`, `aria-hidden="true"`, `z-[45]`) driven by a single `requestAnimationFrame` loop that pauses when `document.hidden` or offscreen.
