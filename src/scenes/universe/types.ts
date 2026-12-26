import type { QualityTier } from '../../lib/scrollStore';

export type UniverseActId =
  | 'darkness'
  | 'first-light'
  | 'spiral-reveal'
  | 'galaxy-travel'
  | 'solar-reveal'
  | 'orbit-depth'
  | 'solar-travel'
  | 'earth-reveal'
  | 'earth-approach'
  | 'asia-horizon'
  | 'india-night'
  | 'tamil-nadu'
  | 'thanjavur'
  | 'sleeping-town'
  | 'window-entry';

export interface UniverseQualityConfig {
  tier: QualityTier;
  label: string;
  dpr: [number, number];
  antialias: boolean;
  /** Far deep-space background star count */
  farStars: number;
  /** Mid-depth parallax star count */
  midStars: number;
  /** Bright foreground hero stars with spectral diffraction glints */
  heroStars: number;
  /** Main spiral galaxy star particles */
  galaxyStars: number;
  /** Core bulge dense warm-blue stars */
  coreStars: number;
  /** Cosmic dust cloud particles along spiral arms */
  dustParticles: number;
  /** H-II ionized emission knot particles */
  emissionKnots: number;
  /** Number of procedural fBM nebula layers */
  nebulaLayers: number;
  /** fBM noise octaves inside GLSL nebula shader (2-4) */
  nebulaOctaves: number;
  /** Scene 03 diagonal nebula travel dust cloud count */
  travelDust: number;
  /** Scene 03 foreground/midground parallax star count */
  travelStars: number;
  /** Scene 03 diagonal fBM nebula ribbon plane count */
  travelNebulaLayers: number;
  /** Number of distant micro-galaxies */
  distantGalaxies: number;
  /** Particles per distant galaxy */
  distantGalaxyStars: number;
  /** Whether subtle pointer parallax & twinkling are fully enabled */
  enableParallax: boolean;
  /** Max point sprite size in pixels to bound GPU fill rate */
  maxPointSize: number;
  /** Approximate draw call count for telemetry / HUD */
  estimatedDrawCalls: number;
}

export interface UniverseActState {
  act: UniverseActId;
  actLabel: string;
  actIndex: number;
  /** 0 → 1 normalized progress inside the Universe scroll sequence */
  scrollProgress: number;
  /** 0 → 1 opening reveal multiplier (darkness → full cosmos) */
  revealFactor: number;
  /** 0 → 1 starfield visibility (Scene 01) */
  starsReveal: number;
  /** 0 → 1 nebula & dust visibility */
  nebulaReveal: number;
  /** 0 → 1 spiral galaxy visibility (Scene 02) */
  galaxyReveal: number;
  /** 0 → 1 glowing core flare emphasis */
  coreGlowReveal: number;
  /** 0 → 1 galaxy travel corridor intensity (Scene 03) */
  travelReveal: number;
  /** 0 → 1 solar system reveal intensity (M02: Scenes 04-06) */
  solarReveal: number;
  /** 0 → 1 Earth close-up camera focus (M03: Scenes 07-09) */
  earthFocus: number;
  /** 0 → 1 Asia golden geographical glow & horizon framing (Scene 09) */
  asiaGlow: number;
  /** 0 → 1 India night-lights detail & steep orbital camera blend (M04: Scene 10) */
  indiaReveal: number;
  /** 0 → 1 Tamil Nadu night-lights detail & camera zoom (M05: Scene 11) */
  tnReveal: number;
  /** 0 or 1 Thanjavur aerial city visibility switch under cloud mist (M06: Scene 12) */
  thanjavurReveal: number;
  /** 0 → 1 continuous golden-hour -> evening -> dusk -> blue-hour -> night (M07) */
  nightProgress: number;
  /** 0 → 1 hero upper-floor window warm glow (M07: Scene 13) */
  windowGlow: number;
  /** 0 → 1 hero window pane & mullion fade right before crossing plane (M08) */
  paneFade: number;
  /** 0 → 1 hollow interior room threshold reveal (M08: Scene 14) */
  interiorReveal: number;
  /** 0 → 1 M01 galaxy/nebula dissolve into M02 Solar System */
  exitFade: number;
  /** Camera position in world space */
  cameraPosition: [number, number, number];
  /** Camera look-at target in world space */
  cameraTarget: [number, number, number];
  /** Camera field of view in degrees */
  cameraFov: number;
}

export interface UniverseMutableStore {
  /** Scroll progress strictly inside Scene 01 (#universe), clamped [0, 1] */
  scrollProgress: number;
  /** Smoothed intro elapsed time in seconds */
  introTime: number;
  /** Whether user skipped opening darkness animation */
  introSkipped: boolean;
  /** Monotonic counter incremented to trigger replay from darkness */
  replayToken: number;
  /** Active act for lightweight UI updates */
  activeAct: UniverseActId;
  /** True once WebGL scene rendered first frame */
  ready: boolean;
  /** Pointer X normalized [-1, 1] */
  pointerX: number;
  /** Pointer Y normalized [-1, 1] */
  pointerY: number;
  /** True while user prefers reduced motion */
  reducedMotion: boolean;
  /** Live Earth world position published by Planet.tsx for M03 camera tracking */
  earthWorldPos: [number, number, number];
  /** Live Earth world quaternion (x,y,z,w) published by Planet.tsx */
  earthWorldQuat: [number, number, number, number];
}

export interface UniverseSceneProps {
  qualityTier: QualityTier;
  /** Optional explicit override for reduced motion (defaults to media query) */
  reducedMotion?: boolean;
  /** Called once when the scene initializes */
  onReady?: () => void;
  /** Called when the active cinematic act changes */
  onActChange?: (act: UniverseActId) => void;
}
