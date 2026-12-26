import * as THREE from 'three';
import type { QualityTier } from '../../lib/scrollStore';
import type { UniverseMutableStore, UniverseQualityConfig } from './types';

/**
 * Adaptive quality presets tuned for smooth rendering on low-memory CPUs/iGPUs
 * (specifically AMD Athlon / 8GB RAM / Windows 11) while still delivering rich
 * cinematic density on capable desktop GPUs.
 *
 * Notice we intentionally avoid multi-pass post-processing (EffectComposer / bloom FBOs)
 * and rely on mathematically smooth analytical glow sprites + additive blending.
 */
export const UNIVERSE_QUALITY_PRESETS: Record<QualityTier, UniverseQualityConfig> = {
  high: {
    tier: 'high',
    label: 'Cinematic',
    dpr: [1, 1.5],
    antialias: true,
    farStars: 2600,
    midStars: 1300,
    heroStars: 260,
    galaxyStars: 12000,
    coreStars: 2800,
    dustParticles: 2800,
    emissionKnots: 680,
    nebulaLayers: 4,
    nebulaOctaves: 3,
    travelDust: 1600,
    travelStars: 1800,
    travelNebulaLayers: 4,
    distantGalaxies: 3,
    distantGalaxyStars: 360,
    enableParallax: true,
    maxPointSize: 40,
    estimatedDrawCalls: 17,
  },
  balanced: {
    tier: 'balanced',
    label: 'Balanced',
    dpr: [1, 1.35],
    antialias: false,
    farStars: 1600,
    midStars: 820,
    heroStars: 170,
    galaxyStars: 7600,
    coreStars: 1700,
    dustParticles: 1650,
    emissionKnots: 400,
    nebulaLayers: 3,
    nebulaOctaves: 3,
    travelDust: 950,
    travelStars: 1100,
    travelNebulaLayers: 3,
    distantGalaxies: 2,
    distantGalaxyStars: 220,
    enableParallax: true,
    maxPointSize: 34,
    estimatedDrawCalls: 14,
  },
  lite: {
    tier: 'lite',
    label: 'Performance',
    dpr: [1, 1],
    antialias: false,
    farStars: 860,
    midStars: 440,
    heroStars: 100,
    galaxyStars: 4000,
    coreStars: 950,
    dustParticles: 820,
    emissionKnots: 190,
    nebulaLayers: 2,
    nebulaOctaves: 2,
    travelDust: 480,
    travelStars: 560,
    travelNebulaLayers: 2,
    distantGalaxies: 2,
    distantGalaxyStars: 130,
    enableParallax: false,
    maxPointSize: 28,
    estimatedDrawCalls: 10,
  },
};

/**
 * Configurable scroll runway height (in viewport height units) across M01-M08:
 * M01 (0.00-0.134) -> M02 (0.113-0.233) -> M03 (0.218-0.352) ->
 * M04 (0.337-0.447) -> M05 (0.429-0.537) -> M06 (0.512-0.654) ->
 * M07 (0.654-0.812) -> M08 (0.812-1.00).
 */
export const UNIVERSE_SCROLL_RUNWAY_VH = 3520;

/**
 * Normalized scroll band boundaries for M01 (0.00 -> 0.134) inside the continuous
 * single-canvas cinematic journey.
 */
export const M01_SCROLL_BANDS = {
  /** Pure starfield depth glide (Scene 01) */
  starsEnd: 0.03,
  /** Spiral galaxy emerges smoothly (Scene 02) */
  galaxyEnterStart: 0.021,
  galaxyEnterEnd: 0.047,
  /** Spiral galaxy sweeps into full framed hero view before dissolving */
  galaxyFadeStart: 0.079,
  galaxyFadeEnd: 0.111,
  /** Diagonal magenta-purple nebula travel corridor (Scene 03) */
  travelEnterStart: 0.07,
  travelEnterEnd: 0.099,
  /** Smooth dissolve from Scene 03 magenta nebula into M02 Solar System */
  exitFadeStart: 0.114,
  exitFadeEnd: 0.134,
} as const;

/**
 * Shared mutable store read directly inside R3F useFrame loops so continuous
 * scroll scrubbing, pointer parallax, and intro timing never trigger React re-renders.
 */
export const universeStore: UniverseMutableStore = {
  scrollProgress: 0,
  introTime: 0,
  introSkipped: false,
  replayToken: 0,
  activeAct: 'darkness',
  ready: false,
  pointerX: 0,
  pointerY: 0,
  reducedMotion: false,
  earthWorldPos: [12.77, 0, -89.81],
  earthWorldQuat: [0, 0, 0, 1],
};

/**
 * Galaxy structural constants shared across geometry, dust, nebula, and camera rigs.
 */
export const GALAXY_CONSTANTS = {
  outerRadius: 12.8,
  coreRadius: 2.3,
  armCount: 4,
  twistFactor: 2.75,
  tiltX: 0.28,
  tiltZ: -0.19,
  barLength: 2.4,
  verticalThicknessCore: 1.15,
  verticalThicknessDisk: 0.28,
} as const;

/**
 * Local-space anchor coordinates inside the spiral galaxy group for Scene 02: Solar System.
 */
export const SOLAR_SYSTEM_ANCHOR: Readonly<[number, number, number]> = [5.8, 0.22, 4.9];

const _worldAnchorVec = new THREE.Vector3(
  SOLAR_SYSTEM_ANCHOR[0],
  SOLAR_SYSTEM_ANCHOR[1],
  SOLAR_SYSTEM_ANCHOR[2]
).applyEuler(new THREE.Euler(GALAXY_CONSTANTS.tiltX, 0, GALAXY_CONSTANTS.tiltZ, 'XYZ'));

/**
 * Exact world-space anchor coordinates matching the tilted SpiralGalaxy group,
 * used by the camera rig so Scene 01's final framing locks directly onto the
 * outer-arm star system ready for Scene 02 handoff.
 */
export const SOLAR_SYSTEM_WORLD_ANCHOR: Readonly<[number, number, number]> = [
  _worldAnchorVec.x,
  _worldAnchorVec.y,
  _worldAnchorVec.z,
];
