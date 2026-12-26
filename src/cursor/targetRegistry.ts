import { MeasuredTargetRect } from './cursorTypes';

/**
 * Measures target elements marked with `data-cursor-target="<id>"` in viewport
 * coordinates. Queries are batched on animation frames / ResizeObserver events
 * to avoid layout thrashing.
 */
export function measureCursorTargetsInViewport(
  targetIds: string[]
): Map<string, MeasuredTargetRect> {
  const result = new Map<string, MeasuredTargetRect>();
  if (typeof document === 'undefined' || targetIds.length === 0) {
    return result;
  }

  for (const id of targetIds) {
    const el = document.querySelector<HTMLElement>(`[data-cursor-target="${id}"]`);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    result.set(id, {
      id,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      centerX: rect.left + rect.width * 0.5,
      centerY: rect.top + rect.height * 0.5,
    });
  }

  return result;
}
