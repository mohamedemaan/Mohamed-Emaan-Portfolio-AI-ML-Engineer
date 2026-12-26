import type { QualityTier } from '../../lib/scrollStore';

/**
 * M06 — Thanjavur (Scene 12) configuration.
 *
 * Placed in its own local city coordinate frame at THANJAVUR_ORIGIN so building
 * and temple geometry operate cleanly at comfortable world scale without float
 * precision issues or near-plane collapse on the distant Earth sphere.
 */

export const THANJAVUR_ORIGIN: Readonly<[number, number, number]> = [0, 0, -280];

export const THANJAVUR_TERRAIN_SIZE = {
  width: 380,
  depth: 360,
} as const;

export const TEMPLE_COMPOUND_BOUNDS = {
  /** Keep city buildings and dense random trees clear of the temple plaza */
  minX: -30,
  maxX: 30,
  minZ: -16,
  maxZ: 22,
} as const;

export interface ThanjavurQualityCounts {
  buildings: number;
  trees: number;
  palms: number;
}

export const THANJAVUR_COUNTS_BY_TIER: Record<QualityTier, ThanjavurQualityCounts> = {
  high: { buildings: 520, trees: 260, palms: 52 },
  balanced: { buildings: 340, trees: 180, palms: 38 },
  lite: { buildings: 210, trees: 115, palms: 26 },
};

/**
 * Color palette matched directly to reference scene12.jpg (golden-hour daylight).
 */
export const THANJAVUR_PALETTE = {
  skyTop: '#7EAEC6',
  skyMid: '#C7DAE0',
  skyHorizon: '#F3DFC2',
  fogColor: '#E0D5C1',
  sunColor: '#FFE4B8',
  hemiSky: '#DCEAF2',
  hemiGround: '#5A6242',
  sandstoneMain: '#C78A62',
  sandstoneDark: '#9E6848',
  sandstoneTrim: '#D9A67D',
  goldFinial: '#E8B85B',
  courtyardFloor: '#BE987C',
  moatWater: '#3F5D4A',
  foliageColors: ['#2F5E30', '#3E7336', '#4D8039', '#254C28', '#56803C'],
  buildingColors: [
    '#EAE0CE', // warm cream
    '#D8C8B2', // pale beige
    '#E8D3C2', // soft sand
    '#F0EBE1', // chalk white
    '#D9A58C', // terracotta wash
    '#DEC2BA', // muted rose-pink
    '#A8C2CE', // soft South Indian sky-blue
    '#C4CCA8', // pale sage
    '#E2CFA0', // muted ochre
  ],
} as const;

/**
 * Reusable M06 final camera handoff (relative to THANJAVUR_ORIGIN) framing
 * Brihadeeswarar Temple and the surrounding residential town — ready for M07
 * (Scene 13 — Sleeping Town day-to-night transition).
 */
export const M06_CAMERA_HANDOFF = {
  position: [2.0, 22.0, 56.0] as Readonly<[number, number, number]>,
  target: [0.0, 4.0, -2.0] as Readonly<[number, number, number]>,
  fov: 40,
} as const;

/**
 * Target coordinates inside the Thanjavur neighborhood reserved for future M07
 * (Scene 13 — Sleeping Town residential descent).
 */
export function getSleepingTownWorldTarget(): [number, number, number] {
  return [
    THANJAVUR_ORIGIN[0] + 24.0,
    THANJAVUR_ORIGIN[1] + 2.0,
    THANJAVUR_ORIGIN[2] - 24.0,
  ];
}
