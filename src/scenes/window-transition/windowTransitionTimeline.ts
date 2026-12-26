import { M07_CAMERA_HANDOFF, HERO_WINDOW_LOCAL_POS } from '../sleeping-town/sleepingTownConfig';
import { THANJAVUR_ORIGIN } from '../thanjavur/thanjavurConfig';
import { M08_CAMERA_HANDOFF } from './windowTransitionConfig';

/**
 * M08 — Entering the Illuminated Window (Scene 14) timeline & camera path.
 *
 * Moves smoothly along the actual window outward normal (+Z -> -Z) straight
 * through the carved geometric window opening into the warm interior threshold.
 */

export const M08_SCROLL_BANDS = {
  /** Exact handoff from M07 final static window exterior hold */
  entryStart: 0.812,
  /** Window pane & mullions fade gently as you close in so the room peeks through */
  paneFadeStart: 0.868,
  paneFadeEnd: 0.908,
  /** Interior threshold warms up softly as camera approaches & crosses opening */
  interiorRevealStart: 0.868,
  interiorRevealEnd: 0.928,
  /** Room entrance final hold ready for M09 */
  holdStart: 0.968,
  exitEnd: 1.0,
} as const;

const [OX, OY, OZ] = THANJAVUR_ORIGIN;
const [WX, WY, WZ] = HERO_WINDOW_LOCAL_POS;

interface M08Keyframe {
  at: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * 6 seamless stages inside the same local coordinate frame:
 * 1. Exterior Hold (matches M07_CAMERA_HANDOFF pixel-for-pixel)
 * 2. Window Approach
 * 3. Window Fills Frame (pane starts fading to glimpse hollow room)
 * 4. Crossing Real Window Opening (plane at local z = WZ = +1.93, inner face +1.71)
 * 5. Interior Threshold Reveal (wide architectural lens shows walls, floor, ceiling)
 * 6. Room Entrance Hold (M08_CAMERA_HANDOFF)
 */
const M08_KEYFRAMES: readonly M08Keyframe[] = [
  {
    at: 0.812,
    position: [
      OX + M07_CAMERA_HANDOFF.position[0],
      OY + M07_CAMERA_HANDOFF.position[1],
      OZ + M07_CAMERA_HANDOFF.position[2],
    ],
    target: [
      OX + M07_CAMERA_HANDOFF.target[0],
      OY + M07_CAMERA_HANDOFF.target[1],
      OZ + M07_CAMERA_HANDOFF.target[2],
    ],
    fov: M07_CAMERA_HANDOFF.fov,
  },
  {
    at: 0.842,
    position: [OX + WX + 0.12, OY + WY + 0.05, OZ + WZ + 4.0],
    target: [OX + WX, OY + WY, OZ + WZ],
    fov: 34,
  },
  {
    at: 0.882,
    position: [OX + WX + 0.02, OY + WY + 0.01, OZ + WZ + 1.9],
    target: [OX + WX, OY + WY, OZ + WZ - 1.4],
    fov: 35,
  },
  {
    at: 0.916,
    position: [OX + WX, OY + WY - 0.02, OZ + WZ - 0.37],
    target: [OX + WX, OY + WY - 0.1, OZ + WZ - 3.9],
    fov: 48,
  },
  {
    at: 0.968,
    position: [
      OX + M08_CAMERA_HANDOFF.position[0],
      OY + M08_CAMERA_HANDOFF.position[1],
      OZ + M08_CAMERA_HANDOFF.position[2],
    ],
    target: [
      OX + M08_CAMERA_HANDOFF.target[0],
      OY + M08_CAMERA_HANDOFF.target[1],
      OZ + M08_CAMERA_HANDOFF.target[2],
    ],
    fov: M08_CAMERA_HANDOFF.fov,
  },
  {
    at: 1.0,
    position: [
      OX + M08_CAMERA_HANDOFF.position[0],
      OY + M08_CAMERA_HANDOFF.position[1],
      OZ + M08_CAMERA_HANDOFF.position[2],
    ],
    target: [
      OX + M08_CAMERA_HANDOFF.target[0],
      OY + M08_CAMERA_HANDOFF.target[1],
      OZ + M08_CAMERA_HANDOFF.target[2],
    ],
    fov: M08_CAMERA_HANDOFF.fov,
  },
];

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Evaluates M08's continuous exterior -> window opening -> interior camera pose.
 */
export function applyM08WindowCamera(
  scrollProgress: number,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  if (scrollProgress < M08_SCROLL_BANDS.entryStart) return baseFov;

  let start = M08_KEYFRAMES[0];
  let end = M08_KEYFRAMES[M08_KEYFRAMES.length - 1];

  for (let i = 0; i < M08_KEYFRAMES.length - 1; i++) {
    const k0 = M08_KEYFRAMES[i];
    const k1 = M08_KEYFRAMES[i + 1];
    if (scrollProgress >= k0.at && scrollProgress <= k1.at) {
      start = k0;
      end = k1;
      break;
    }
  }

  const span = Math.max(1e-6, end.at - start.at);
  const t = easeInOutCubic((scrollProgress - start.at) / span);

  outPos[0] = start.position[0] + (end.position[0] - start.position[0]) * t;
  outPos[1] = start.position[1] + (end.position[1] - start.position[1]) * t;
  outPos[2] = start.position[2] + (end.position[2] - start.position[2]) * t;

  outTarget[0] = start.target[0] + (end.target[0] - start.target[0]) * t;
  outTarget[1] = start.target[1] + (end.target[1] - start.target[1]) * t;
  outTarget[2] = start.target[2] + (end.target[2] - start.target[2]) * t;

  return start.fov + (end.fov - start.fov) * t;
}
