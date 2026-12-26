import { M03_SCROLL_BANDS } from '../../earth/earthTimeline';
import { M04_SCROLL_BANDS } from '../../india/indiaTimeline';
import { M05_SCROLL_BANDS } from '../../tamil-nadu/tamilNaduTimeline';
import { M06_SCROLL_BANDS } from '../../thanjavur/thanjavurTimeline';
import { M07_SCROLL_BANDS } from '../../sleeping-town/sleepingTownTimeline';
import { M08_SCROLL_BANDS } from '../../window-transition/windowTransitionTimeline';
import { M02_CAMERA_KEYFRAMES, M02_SCROLL_BANDS } from '../../solar-system/solarSystemTimeline';
import { M01_SCROLL_BANDS } from '../qualityPresets';
import type { UniverseActId, UniverseActState } from '../types';

/**
 * Zero-dependency cinematic easing & timeline evaluator.
 *
 * Pure TypeScript timeline engine with zero runtime allocations inside R3F
 * `useFrame` loops. Drives M01 (Scene 01: Starfield, Scene 02: Spiral Galaxy,
 * Scene 03: Galaxy Travel) deterministically and reversibly from scroll progress.
 */

export const INTRO_DURATION_SEC = 2.6;

export function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

interface CameraKeyframe {
  at: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * Continuous scroll-driven storyboard camera keyframes (progress 0.0 -> 1.0):
 *  0.00 - Scene 01: Pure black fading into dense deep-space starfield
 *  0.11 - Scene 01: Subtle forward depth glide through twinkling star layers
 *  0.23 - Scene 02: Rising/gliding toward the tilted pink-purple spiral galaxy
 *  0.34 - Scene 02: Dramatic 3/4 view matching reference spiral core & arms
 *  0.45 - Scene 03: Diving diagonally into the magenta-purple nebula corridor
 *  0.53 - Scene 03 -> 04 bridge: Exiting magenta nebula toward the Solar System
 *  0.62 - Scene 04: Elevated wide Solar System Reveal (scene4.jpg)
 *  0.78 - Scene 05: Sweeping Planetary Orbit Depth (scene5.jpg)
 *  0.92 - Scene 06: Low side-angle gas-giant travel (scene6.jpg)
 *  1.00 - Reusable M02 end state gazing toward Earth (future Scene 07 handoff)
 */
const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  {
    at: 0.0,
    position: [0.0, 0.2, 48.0],
    target: [0.0, 0.0, 0.0],
    fov: 48,
  },
  {
    at: 0.026,
    position: [0.0, 1.1, 39.5],
    target: [0.0, 0.0, 0.0],
    fov: 47,
  },
  {
    at: 0.054,
    position: [-4.2, 9.2, 27.5],
    target: [0.0, 0.0, 0.0],
    fov: 46,
  },
  {
    at: 0.08,
    position: [1.8, 12.2, 18.8],
    target: [0.0, 0.0, 0.0],
    fov: 45,
  },
  {
    at: 0.107,
    position: [1.2, 2.4, 2.5],
    target: [0.0, 0.2, -26.0],
    fov: 52,
  },
  {
    at: 0.126,
    position: [0.0, 5.2, -22.0],
    target: [0.0, 0.0, -96.0],
    fov: 49,
  },
  ...M02_CAMERA_KEYFRAMES,
];

export const ACT_METADATA: Record<UniverseActId, { index: number; label: string }> = {
  darkness: { index: 1, label: 'In the Void' },
  'first-light': { index: 2, label: 'Starfield' },
  'spiral-reveal': { index: 3, label: 'Spiral Galaxy' },
  'galaxy-travel': { index: 4, label: 'Galaxy Travel' },
  'solar-reveal': { index: 5, label: 'Solar System Reveal' },
  'orbit-depth': { index: 6, label: 'Planetary Orbit Depth' },
  'solar-travel': { index: 7, label: 'Solar System Travel' },
  'earth-reveal': { index: 8, label: 'Earth Reveal' },
  'earth-approach': { index: 9, label: 'Earth Approach' },
  'asia-horizon': { index: 10, label: 'Entering Asia' },
  'india-night': { index: 11, label: 'India' },
  'tamil-nadu': { index: 12, label: 'Tamil Nadu' },
  thanjavur: { index: 13, label: 'Thanjavur' },
  'sleeping-town': { index: 14, label: 'Sleeping Town' },
  'window-entry': { index: 15, label: 'Entering the Window' },
};

function interpolateCamera(
  progress: number,
  outPos: [number, number, number],
  outTarget: [number, number, number]
): number {
  const p = clamp01(progress);
  let start = CAMERA_KEYFRAMES[0];
  let end = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const k0 = CAMERA_KEYFRAMES[i];
    const k1 = CAMERA_KEYFRAMES[i + 1];
    if (p >= k0.at && p <= k1.at) {
      start = k0;
      end = k1;
      break;
    }
  }

  const span = Math.max(1e-6, end.at - start.at);
  const localT = easeInOutCubic((p - start.at) / span);

  outPos[0] = lerp(start.position[0], end.position[0], localT);
  outPos[1] = lerp(start.position[1], end.position[1], localT);
  outPos[2] = lerp(start.position[2], end.position[2], localT);

  outTarget[0] = lerp(start.target[0], end.target[0], localT);
  outTarget[1] = lerp(start.target[1], end.target[1], localT);
  outTarget[2] = lerp(start.target[2], end.target[2], localT);

  return lerp(start.fov, end.fov, localT);
}

/**
 * Evaluates the full cinematic state for a given scroll progress and intro time.
 * Writes into a caller-owned `target` object to keep frame loops GC-free.
 */
export function evaluateUniverseTimeline(
  scrollProgress: number,
  introTime: number,
  introSkipped: boolean,
  reducedMotion: boolean,
  target: UniverseActState
): UniverseActState {
  const p = clamp01(scrollProgress);

  // Scene 01 opening fade: pure black -> starfield (reversible scrolling keeps stars visible)
  const rawIntro = reducedMotion || introSkipped ? 1.0 : clamp01(introTime / INTRO_DURATION_SEC);
  const introStars = easeOutCubic(smoothstep(0.08, 1.0, rawIntro));
  const scrollStarsOverride = smoothstep(0.01, 0.08, p);
  const starsReveal = Math.max(introStars, scrollStarsOverride);

  // Scene 02: Spiral galaxy emerges smoothly strictly from scroll progress
  // so landing state (p = 0) stays a pure deep-space starfield (reference scene 1.jpg).
  const galaxyEnter = reducedMotion
    ? 1.0
    : easeInOutSine(smoothstep(M01_SCROLL_BANDS.galaxyEnterStart, M01_SCROLL_BANDS.galaxyEnterEnd, p));
  const galaxyExit = reducedMotion
    ? 1.0
    : 1.0 - easeInOutCubic(smoothstep(M01_SCROLL_BANDS.galaxyFadeStart, M01_SCROLL_BANDS.galaxyFadeEnd, p));
  const galaxyReveal = galaxyEnter * galaxyExit;

  // Soft background nebula veils accompany Scene 02 and dissolve cleanly into M02
  const nebulaReveal =
    easeInOutSine(
      smoothstep(M01_SCROLL_BANDS.galaxyEnterStart + 0.02, M01_SCROLL_BANDS.galaxyEnterEnd + 0.04, p)
    ) *
    (1.0 - smoothstep(M01_SCROLL_BANDS.travelEnterEnd, M01_SCROLL_BANDS.exitFadeEnd, p));

  const coreGlowReveal =
    easeOutCubic(
      smoothstep(M01_SCROLL_BANDS.galaxyEnterStart + 0.02, M01_SCROLL_BANDS.galaxyEnterEnd + 0.05, p)
    ) * galaxyExit;

  // Scene 03: Diagonal magenta-purple nebula travel corridor
  const travelReveal = reducedMotion
    ? 0.0
    : easeInOutSine(
        smoothstep(M01_SCROLL_BANDS.travelEnterStart, M01_SCROLL_BANDS.travelEnterEnd, p)
      ) *
      (1.0 - smoothstep(M01_SCROLL_BANDS.exitFadeStart, M01_SCROLL_BANDS.exitFadeEnd, p));

  // M01 -> M02 dissolve multiplier
  const exitFade = smoothstep(M01_SCROLL_BANDS.exitFadeStart, M01_SCROLL_BANDS.exitFadeEnd, p);

  // M02: Solar System (Scenes 04-06) fades in smoothly as Scene 03 nebula parts
  const solarReveal = reducedMotion
    ? 0.0
    : easeInOutSine(smoothstep(M02_SCROLL_BANDS.solarEnterStart, M02_SCROLL_BANDS.solarEnterEnd, p));

  // M03: Earth Approach & Asia (Scenes 07-09) smoothly locks onto the live Earth globe
  const earthFocus = reducedMotion
    ? 0.0
    : easeInOutCubic(smoothstep(M03_SCROLL_BANDS.earthEnterStart, M03_SCROLL_BANDS.earthEnterEnd, p));
  const asiaGlow = reducedMotion
    ? 0.0
    : easeInOutSine(smoothstep(M03_SCROLL_BANDS.asiaGlowStart, M03_SCROLL_BANDS.asiaGlowEnd, p));

  // M04: India night-lights descent (Scene 10)
  const indiaReveal = reducedMotion
    ? 0.0
    : easeInOutCubic(smoothstep(M04_SCROLL_BANDS.indiaEnterStart, M04_SCROLL_BANDS.indiaEnterEnd, p));

  // M05: Tamil Nadu night-lights zoom (Scene 11)
  const tnReveal = reducedMotion
    ? 0.0
    : easeInOutCubic(smoothstep(M05_SCROLL_BANDS.tnEnterStart, M05_SCROLL_BANDS.tnEnterEnd, p));

  // M06: Thanjavur aerial city switch (hidden cleanly inside peak atmospheric mist at 0.648)
  const thanjavurReveal = reducedMotion ? 0.0 : p >= M06_SCROLL_BANDS.switchAt ? 1.0 : 0.0;

  // M07: Continuous golden-hour -> evening -> dusk -> blue-hour -> night progression
  const nightProgress = reducedMotion
    ? 0.0
    : easeInOutSine(smoothstep(M07_SCROLL_BANDS.entryStart, M07_SCROLL_BANDS.nightEnd, p));
  const windowGlow = reducedMotion
    ? 0.0
    : easeInOutCubic(smoothstep(M07_SCROLL_BANDS.windowGlowStart, M07_SCROLL_BANDS.windowGlowEnd, p));

  // M08: Smooth pane fade & interior room threshold reveal when crossing window opening
  const paneFade = reducedMotion
    ? 0.0
    : easeInOutCubic(smoothstep(M08_SCROLL_BANDS.paneFadeStart, M08_SCROLL_BANDS.paneFadeEnd, p));
  const interiorReveal = reducedMotion
    ? 0.0
    : easeInOutSine(
        smoothstep(M08_SCROLL_BANDS.interiorRevealStart, M08_SCROLL_BANDS.interiorRevealEnd, p)
      );

  // Determine cinematic act label
  let act: UniverseActId;
  if (rawIntro < 0.14 && p < 0.01) {
    act = 'darkness';
  } else if (p < M01_SCROLL_BANDS.galaxyEnterStart) {
    act = 'first-light';
  } else if (p < M01_SCROLL_BANDS.travelEnterStart) {
    act = 'spiral-reveal';
  } else if (p < M02_SCROLL_BANDS.scene04Start) {
    act = 'galaxy-travel';
  } else if (p < M02_SCROLL_BANDS.scene05Start) {
    act = 'solar-reveal';
  } else if (p < M02_SCROLL_BANDS.scene06Start) {
    act = 'orbit-depth';
  } else if (p < M03_SCROLL_BANDS.earthEnterStart) {
    act = 'solar-travel';
  } else if (p < M03_SCROLL_BANDS.scene07End) {
    act = 'earth-reveal';
  } else if (p < M03_SCROLL_BANDS.scene08End) {
    act = 'earth-approach';
  } else if (p < M04_SCROLL_BANDS.indiaEnterStart) {
    act = 'asia-horizon';
  } else if (p < M05_SCROLL_BANDS.tnEnterStart) {
    act = 'india-night';
  } else if (p < M06_SCROLL_BANDS.switchAt) {
    act = 'tamil-nadu';
  } else if (p < M07_SCROLL_BANDS.entryStart) {
    act = 'thanjavur';
  } else if (p < M08_SCROLL_BANDS.entryStart) {
    act = 'sleeping-town';
  } else {
    act = 'window-entry';
  }

  // Camera choreography:
  // On reduced motion, hold a serene 3/4 view showing the spiral galaxy amid stars.
  if (reducedMotion) {
    const fov = interpolateCamera(0.072, target.cameraPosition, target.cameraTarget);
    target.cameraFov = fov;
  } else {
    const fov = interpolateCamera(p, target.cameraPosition, target.cameraTarget);
    const introDrift = (1 - easeOutCubic(rawIntro)) * 4.5;
    target.cameraPosition[2] += introDrift;
    target.cameraFov = fov;
  }

  const meta = ACT_METADATA[act];
  target.act = act;
  target.actLabel = meta.label;
  target.actIndex = meta.index;
  target.scrollProgress = p;
  target.revealFactor = Math.max(starsReveal * 0.45, nebulaReveal * 0.85, travelReveal * 0.95);
  target.starsReveal = starsReveal;
  target.nebulaReveal = nebulaReveal;
  target.galaxyReveal = galaxyReveal;
  target.coreGlowReveal = coreGlowReveal;
  target.travelReveal = travelReveal;
  target.solarReveal = solarReveal;
  target.earthFocus = earthFocus;
  target.asiaGlow = asiaGlow;
  target.indiaReveal = indiaReveal;
  target.tnReveal = tnReveal;
  target.thanjavurReveal = thanjavurReveal;
  target.nightProgress = nightProgress;
  target.windowGlow = windowGlow;
  target.paneFade = paneFade;
  target.interiorReveal = interiorReveal;
  target.exitFade = exitFade;

  return target;
}

export function createInitialActState(): UniverseActState {
  return {
    act: 'darkness',
    actLabel: ACT_METADATA.darkness.label,
    actIndex: ACT_METADATA.darkness.index,
    scrollProgress: 0,
    revealFactor: 0,
    starsReveal: 0,
    nebulaReveal: 0,
    galaxyReveal: 0,
    coreGlowReveal: 0,
    travelReveal: 0,
    solarReveal: 0,
    earthFocus: 0,
    asiaGlow: 0,
    indiaReveal: 0,
    tnReveal: 0,
    thanjavurReveal: 0,
    nightProgress: 0,
    windowGlow: 0,
    paneFade: 0,
    interiorReveal: 0,
    exitFade: 0,
    cameraPosition: [0, 0.2, 52.5],
    cameraTarget: [0, 0, 0],
    cameraFov: 48,
  };
}
