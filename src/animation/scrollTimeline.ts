import { SectionId } from '../data/portfolioData';

export const PORTFOLIO_SECTION_IDS: SectionId[] = [
  'hero',
  'about',
  'projects',
  'experience',
  'certifications',
  'contact',
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Computes target assembly progress [0..1] for a given section based on its
 * viewport position.
 * - Returns 0 when well below viewport.
 * - Advances smoothly 0 -> 1 as the section enters the lower/middle viewport.
 * - Returns 1 once the section is centered, docked at top, or scrolled past.
 */
export function computeSectionTargetProgress(
  el: HTMLElement,
  viewportHeight: number
): number {
  const rect = el.getBoundingClientRect();
  // Section starts assembling as soon as its top crosses 98% of viewport height
  const entryStart = viewportHeight * 0.98;
  // Section reaches full assembly once its top reaches 20% of viewport height
  // (or earlier for shorter viewports)
  const travelDistance = Math.max(220, viewportHeight * 0.72);
  const raw = (entryStart - rect.top) / travelDistance;
  return clamp(raw, 0, 1);
}
