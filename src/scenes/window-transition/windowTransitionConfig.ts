import { HERO_HOUSE_CONFIG, HERO_WINDOW_LOCAL_POS } from '../sleeping-town/sleepingTownConfig';
import { THANJAVUR_ORIGIN } from '../thanjavur/thanjavurConfig';

/**
 * M08 — Entering the Illuminated Window (Scene 14) configuration.
 *
 * All positions derive directly from `HERO_HOUSE_CONFIG` and `HERO_WINDOW_LOCAL_POS`
 * so the camera flies straight through the ACTUAL geometric window opening along
 * its outward normal (+Z -> -Z) into the hollow upper-floor interior threshold.
 */

export const WINDOW_OPENING_CONFIG = {
  /** Window outer front face sits flush with the upper-floor front wall */
  frontWallThickness: 0.24,
  /** Inner upper-floor room center & bounds relative to house local origin */
  roomWidth: HERO_HOUSE_CONFIG.width - 0.6, // 5.8 (inner x: -2.66 .. +2.66)
  roomDepth: HERO_HOUSE_CONFIG.depth - 0.5, // 4.3 (inner z: -2.23 .. +1.83)
  roomCenterZ: HERO_HOUSE_CONFIG.upperOffsetZ, // -0.2
  floorY: HERO_HOUSE_CONFIG.groundFloorHeight + 0.24, // 3.04
  ceilingY: HERO_HOUSE_CONFIG.groundFloorHeight + 0.24 + HERO_HOUSE_CONFIG.upperFloorHeight, // 5.64
} as const;

export const WINDOW_OUTWARD_NORMAL: Readonly<[number, number, number]> = [0, 0, 1];

/**
 * Reusable M08 final camera handoff pose inside the upper-floor room threshold,
 * facing straight toward the quiet waiting room ahead — ready for M09.
 */
export const M08_CAMERA_HANDOFF = {
  position: [
    HERO_WINDOW_LOCAL_POS[0] - 0.16,
    HERO_WINDOW_LOCAL_POS[1] - 0.08,
    HERO_HOUSE_CONFIG.position[2] + 1.28, // house local +1.28 (0.43 inside front wall, 3.27 clear of back wall)
  ] as Readonly<[number, number, number]>,
  target: [
    HERO_WINDOW_LOCAL_POS[0] + 0.1,
    HERO_WINDOW_LOCAL_POS[1] - 0.16,
    HERO_HOUSE_CONFIG.position[2] - 2.0, // quiet upper-floor wall ahead
  ] as Readonly<[number, number, number]>,
  fov: 55,
} as const;

/**
 * Returns the world-space developer room entrance anchor for future M09.
 */
export function getDeveloperRoomEntranceWorldTarget(): [number, number, number] {
  return [
    THANJAVUR_ORIGIN[0] + M08_CAMERA_HANDOFF.target[0],
    THANJAVUR_ORIGIN[1] + M08_CAMERA_HANDOFF.target[1],
    THANJAVUR_ORIGIN[2] + M08_CAMERA_HANDOFF.target[2],
  ];
}
