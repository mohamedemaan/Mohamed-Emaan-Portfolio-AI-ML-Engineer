import type { QualityTier } from '../../lib/scrollStore';
import { THANJAVUR_ORIGIN } from '../thanjavur/thanjavurConfig';

/**
 * M07 — Sleeping Town (Scene 13) configuration.
 *
 * Lives directly inside the existing Thanjavur local coordinate frame
 * (`THANJAVUR_ORIGIN`) so M06 (golden hour) -> M07 (nighttime neighborhood ->
 * hero illuminated window) is ONE continuous 3D camera & lighting journey with
 * zero cross-fade, zero teleport, and zero scale switch.
 */

export const TOWN_SEED = 13007;

export const STREET_EXCLUSION_BOUNDS = {
  /** Shared with ThanjavurCity so random city blocks never overlap the hero street */
  minX: 20,
  maxX: 56,
  minZ: -66,
  maxZ: -34,
} as const;

export const HERO_HOUSE_CONFIG = {
  position: [38.0, 0.0, -54.0] as Readonly<[number, number, number]>,
  width: 6.4,
  depth: 4.8,
  groundFloorHeight: 2.8,
  upperFloorHeight: 2.6,
  upperOffsetZ: -0.2,
  windowWidth: 1.55,
  windowHeight: 1.15,
  windowLocalX: 0.0,
  /** Relative to ground y = 0 */
  windowLocalY: 4.32,
  /** Relative to house center z = -54 (flush with upper-floor front wall) */
  windowLocalZ: 1.93,
} as const;

export interface SleepingTownQualityCounts {
  houses: number;
  trees: number;
  palms: number;
  streetlights: number;
  stars: number;
  enableWindowLight: boolean;
  enableWindowHalo: boolean;
}

export const SLEEPING_TOWN_COUNTS: Record<QualityTier, SleepingTownQualityCounts> = {
  high: {
    houses: 22,
    trees: 36,
    palms: 18,
    streetlights: 8,
    stars: 220,
    enableWindowLight: true,
    enableWindowHalo: true,
  },
  balanced: {
    houses: 18,
    trees: 26,
    palms: 14,
    streetlights: 6,
    stars: 160,
    enableWindowLight: true,
    enableWindowHalo: true,
  },
  lite: {
    houses: 14,
    trees: 18,
    palms: 10,
    streetlights: 5,
    stars: 120,
    enableWindowLight: false,
    enableWindowHalo: true,
  },
};

export const HERO_WINDOW_LOCAL_POS: Readonly<[number, number, number]> = [
  HERO_HOUSE_CONFIG.position[0] + HERO_HOUSE_CONFIG.windowLocalX,
  HERO_HOUSE_CONFIG.position[1] + HERO_HOUSE_CONFIG.windowLocalY,
  HERO_HOUSE_CONFIG.position[2] + HERO_HOUSE_CONFIG.windowLocalZ,
];

/**
 * Reusable M07 final camera handoff (relative to THANJAVUR_ORIGIN) framing the
 * warm illuminated upper-floor window — ready for M08 (Entering the Window).
 */
export const M07_CAMERA_HANDOFF = {
  position: [
    HERO_WINDOW_LOCAL_POS[0] + 0.55,
    HERO_WINDOW_LOCAL_POS[1] + 0.25,
    HERO_WINDOW_LOCAL_POS[2] + 7.8,
  ] as Readonly<[number, number, number]>,
  target: [
    HERO_WINDOW_LOCAL_POS[0],
    HERO_WINDOW_LOCAL_POS[1] - 0.05,
    HERO_WINDOW_LOCAL_POS[2],
  ] as Readonly<[number, number, number]>,
  windowLocalPosition: HERO_WINDOW_LOCAL_POS,
  fov: 35,
} as const;

/**
 * Returns the hero illuminated window's exact world-space coordinates for M08.
 */
export function getHeroWindowWorldTarget(): [number, number, number] {
  return [
    THANJAVUR_ORIGIN[0] + HERO_WINDOW_LOCAL_POS[0],
    THANJAVUR_ORIGIN[1] + HERO_WINDOW_LOCAL_POS[1],
    THANJAVUR_ORIGIN[2] + HERO_WINDOW_LOCAL_POS[2],
  ];
}
