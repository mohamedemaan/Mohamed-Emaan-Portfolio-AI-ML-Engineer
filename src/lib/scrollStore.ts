import { SectionId } from '../data/portfolioData';

export type QualityTier = 'high' | 'balanced' | 'lite';

interface ScrollStore {
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  activeSection: SectionId;
  qualityTier: QualityTier;
  sceneReady: boolean;
  hoveredCore: boolean;
}

/**
 * Shared mutable store read directly inside R3F useFrame loops so continuous
 * scroll and pointer motion never trigger React re-renders.
 */
export const scrollStore: ScrollStore = {
  scrollProgress: 0,
  scrollVelocity: 0,
  pointerX: 0,
  pointerY: 0,
  activeSection: 'hero',
  qualityTier: 'high',
  sceneReady: false,
  hoveredCore: false,
};

let cachedWebGLResult: boolean | null = null;

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (cachedWebGLResult !== null) {
    return cachedWebGLResult;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    cachedWebGLResult = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    }
    return cachedWebGLResult;
  } catch {
    cachedWebGLResult = false;
    return false;
  }
}

export function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'balanced';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'lite';

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  if (width < 640 || cores <= 2 || memory <= 2) {
    return 'lite';
  }
  if (width < 1100 || cores <= 4 || memory <= 4) {
    return 'balanced';
  }
  return 'high';
}
