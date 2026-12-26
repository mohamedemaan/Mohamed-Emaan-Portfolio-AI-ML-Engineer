import { M06_CAMERA_HANDOFF, THANJAVUR_ORIGIN } from './thanjavurConfig';

/**
 * M06 — Thanjavur (Scene 12) scroll bands & camera evaluator.
 *
 * Uses a smooth atmospheric haze peak (`mistPeak`) around 0.805 -> 0.845 to bridge
 * Earth-scale Tamil Nadu (Scene 11) cleanly into the local-scale daylight aerial
 * Thanjavur scene (Scene 12) with zero hard cut or floating-point jitter.
 */

export const M06_SCROLL_BANDS = {
  /** Atmospheric haze begins lifting off Tamil Nadu */
  mistStart: 0.512,
  /** Peak mist hides scale switch cleanly */
  switchAt: 0.537,
  /** Haze clears revealing Thanjavur from elevated wide aerial perspective */
  mistEnd: 0.572,
  /** Scene 12 finishes gliding to iconic Brihadeeswarar Temple framing (scene12.jpg) */
  scene12End: 0.654,
} as const;

const [OX, OY, OZ] = THANJAVUR_ORIGIN;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Returns 0..1 smooth golden-blue atmospheric cloud-mist veil intensity across
 * the Scene 11 -> Scene 12 scale transition (reversible!).
 */
export function evaluateThanjavurMist(scrollProgress: number): number {
  const { mistStart, switchAt, mistEnd } = M06_SCROLL_BANDS;
  if (scrollProgress <= mistStart || scrollProgress >= mistEnd) return 0;
  if (scrollProgress <= switchAt) {
    return easeInOutCubic((scrollProgress - mistStart) / Math.max(1e-6, switchAt - mistStart));
  }
  return 1 - easeInOutCubic((scrollProgress - switchAt) / Math.max(1e-6, mistEnd - switchAt));
}

/**
 * Overrides camera smoothly onto the Thanjavur aerial descent once past `switchAt`.
 */
export function applyM06ThanjavurCamera(
  scrollProgress: number,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  const { switchAt, scene12End } = M06_SCROLL_BANDS;
  if (scrollProgress < switchAt) return baseFov;

  const t = easeInOutCubic((scrollProgress - switchAt) / Math.max(1e-6, scene12End - switchAt));

  // Initial high oblique aerial reveal descending toward final iconic temple framing
  const startPos: [number, number, number] = [OX - 18.0, OY + 54.0, OZ + 88.0];
  const endPos: [number, number, number] = [
    OX + M06_CAMERA_HANDOFF.position[0],
    OY + M06_CAMERA_HANDOFF.position[1],
    OZ + M06_CAMERA_HANDOFF.position[2],
  ];

  const startTarget: [number, number, number] = [OX + 6.0, OY + 0.0, OZ - 10.0];
  const endTarget: [number, number, number] = [
    OX + M06_CAMERA_HANDOFF.target[0],
    OY + M06_CAMERA_HANDOFF.target[1],
    OZ + M06_CAMERA_HANDOFF.target[2],
  ];

  outPos[0] = startPos[0] + (endPos[0] - startPos[0]) * t;
  outPos[1] = startPos[1] + (endPos[1] - startPos[1]) * t;
  outPos[2] = startPos[2] + (endPos[2] - startPos[2]) * t;

  outTarget[0] = startTarget[0] + (endTarget[0] - startTarget[0]) * t;
  outTarget[1] = startTarget[1] + (endTarget[1] - startTarget[1]) * t;
  outTarget[2] = startTarget[2] + (endTarget[2] - startTarget[2]) * t;

  return 44 + (M06_CAMERA_HANDOFF.fov - 44) * t;
}
