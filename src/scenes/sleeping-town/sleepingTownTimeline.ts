import { THANJAVUR_ORIGIN } from '../thanjavur/thanjavurConfig';
import { HERO_HOUSE_CONFIG, M07_CAMERA_HANDOFF } from './sleepingTownConfig';

/**
 * M07 — Sleeping Town (Scene 13) continuous timeline & 7-stage camera arc.
 *
 * Continues directly inside `THANJAVUR_ORIGIN` from M06's final Brihadeeswarar
 * Temple aerial pose (ZERO cross-fade, ZERO scale switch, ZERO hard cut).
 */

export const M07_SCROLL_BANDS = {
  /** Scene 12 golden-hour Thanjavur finishes cleanly here */
  entryStart: 0.654,
  /** Evening amber -> Dusk lavender -> Blue hour -> Quiet deep-navy night */
  nightEnd: 0.758,
  /** Illuminated upper-floor hero window awakens smoothly during dusk/blue hour */
  windowGlowStart: 0.684,
  windowGlowEnd: 0.754,
  /** Final hold on the warm upper-floor window (exact handoff to M08) */
  holdStart: 0.806,
  exitEnd: 0.812,
} as const;

const [OX, OY, OZ] = THANJAVUR_ORIGIN;
const [HX, , HZ] = HERO_HOUSE_CONFIG.position;

interface M07Keyframe {
  at: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * 7 seamless camera stages across M07 (0.788 -> 1.000):
 * 1. Thanjavur golden-hour departure (matches M06_CAMERA_HANDOFF exactly)
 * 2. Evening sweep turning east over town
 * 3. Dusk descent toward residential district
 * 4. Blue-hour Sleeping Town wide shot
 * 5. Hero South Indian two-storey house wide reveal
 * 6. Hero house upper-floor medium shot
 * 7. Final warm illuminated window hold (M07_CAMERA_HANDOFF)
 */
const M07_KEYFRAMES: readonly M07Keyframe[] = [
  {
    at: 0.654,
    position: [OX + 2.0, OY + 22.0, OZ + 56.0],
    target: [OX + 0.0, OY + 4.0, OZ - 2.0],
    fov: 40,
  },
  {
    at: 0.682,
    position: [OX + 24.0, OY + 25.0, OZ + 20.0],
    target: [OX + 30.0, OY + 3.0, OZ - 34.0],
    fov: 42,
  },
  {
    at: 0.713,
    position: [OX + 39.0, OY + 19.5, OZ - 14.0],
    target: [OX + HX, OY + 2.5, OZ + HZ + 4.0],
    fov: 42,
  },
  {
    at: 0.742,
    position: [OX + 43.0, OY + 10.5, OZ - 31.5],
    target: [OX + HX, OY + 3.4, OZ + HZ],
    fov: 40,
  },
  {
    at: 0.774,
    position: [OX + HX + 2.2, OY + 6.0, OZ + HZ + 16.5],
    target: [OX + HX, OY + 3.8, OZ + HZ + 1.0],
    fov: 38,
  },
  {
    at: 0.798,
    position: [OX + HX + 1.0, OY + 4.75, OZ + HZ + 11.2],
    target: [OX + HX, OY + 4.2, OZ + HZ + 1.8],
    fov: 36,
  },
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
];

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Evaluates M07's continuous camera pose once scroll enters M07 (`>= 0.788`).
 */
export function applyM07SleepingTownCamera(
  scrollProgress: number,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  if (scrollProgress < M07_SCROLL_BANDS.entryStart) return baseFov;

  let start = M07_KEYFRAMES[0];
  let end = M07_KEYFRAMES[M07_KEYFRAMES.length - 1];

  for (let i = 0; i < M07_KEYFRAMES.length - 1; i++) {
    const k0 = M07_KEYFRAMES[i];
    const k1 = M07_KEYFRAMES[i + 1];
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
