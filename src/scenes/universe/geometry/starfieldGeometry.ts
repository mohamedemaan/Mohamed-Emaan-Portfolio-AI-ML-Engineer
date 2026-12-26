import * as THREE from 'three';
import {
  createSeededRandom,
  randRange,
  randSphereDirection,
  UNIVERSE_MASTER_SEED,
} from '../prng';
import type { UniverseQualityConfig } from '../types';

export type StarLayerName = 'far' | 'mid' | 'hero';

export interface StarfieldLayerSet {
  far: THREE.BufferGeometry;
  mid: THREE.BufferGeometry;
  hero: THREE.BufferGeometry;
  dispose: () => void;
}

/** Realistic blackbody-inspired stellar spectral palette matching scene 1.jpg. */
const SPECTRAL_PALETTE: ReadonlyArray<{ weight: number; hex: string }> = [
  { weight: 0.22, hex: '#9EC5FF' }, // O/B crisp blue-white stars
  { weight: 0.26, hex: '#CFE4FF' }, // B/A pale ice blue
  { weight: 0.27, hex: '#F8FBFF' }, // A/F pure crisp white
  { weight: 0.11, hex: '#FFE6BF' }, // F/G soft warm gold-ivory
  { weight: 0.08, hex: '#FFC778' }, // K occasional warm golden giants
  { weight: 0.06, hex: '#C6B8FF' }, // faint cool violet-tinted distant scatter
];

function pickSpectralColor(r: number, out: THREE.Color): THREE.Color {
  let acc = 0;
  for (let i = 0; i < SPECTRAL_PALETTE.length; i++) {
    acc += SPECTRAL_PALETTE[i].weight;
    if (r <= acc) {
      return out.set(SPECTRAL_PALETTE[i].hex);
    }
  }
  return out.set('#F3F7FF');
}

function buildStarLayer(
  count: number,
  seed: number,
  minRadius: number,
  maxRadius: number,
  minSize: number,
  maxSize: number,
  minBrightness: number,
  maxBrightness: number,
  heroFactor: number
): THREE.BufferGeometry {
  const rng = createSeededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const brightnesses = new Float32Array(count);
  const heroFlags = new Float32Array(count);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const dir = randSphereDirection(rng);
    // Slight radial clustering for natural depth stratification
    const t = Math.pow(rng(), 0.72);
    const radius = minRadius + (maxRadius - minRadius) * t;

    const i3 = i * 3;
    positions[i3] = dir[0] * radius;
    positions[i3 + 1] = dir[1] * radius;
    positions[i3 + 2] = dir[2] * radius;

    pickSpectralColor(rng(), tmpColor);
    const lumVariance = randRange(rng, 0.78, 1.15);
    colors[i3] = Math.min(1, tmpColor.r * lumVariance);
    colors[i3 + 1] = Math.min(1, tmpColor.g * lumVariance);
    colors[i3 + 2] = Math.min(1, tmpColor.b * lumVariance);

    // Power-law size distribution: mostly pinpoints, rare luminous standouts
    const sizeWeight = Math.pow(rng(), 2.4);
    sizes[i] = minSize + (maxSize - minSize) * sizeWeight;
    phases[i] = rng() * 10.0;
    brightnesses[i] = minBrightness + (maxBrightness - minBrightness) * Math.pow(rng(), 1.35);
    heroFlags[i] = heroFactor > 0 && rng() > 0.35 ? heroFactor : heroFactor * 0.45;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
  geometry.setAttribute('aHero', new THREE.BufferAttribute(heroFlags, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export function buildStarfieldLayers(config: UniverseQualityConfig): StarfieldLayerSet {
  const far = buildStarLayer(
    config.farStars,
    UNIVERSE_MASTER_SEED + 101,
    58,
    125,
    0.55,
    1.55,
    0.26,
    0.72,
    0.0
  );

  const mid = buildStarLayer(
    config.midStars,
    UNIVERSE_MASTER_SEED + 202,
    28,
    68,
    0.85,
    2.55,
    0.42,
    0.92,
    0.18
  );

  const hero = buildStarLayer(
    config.heroStars,
    UNIVERSE_MASTER_SEED + 303,
    16,
    54,
    1.85,
    4.6,
    0.68,
    1.0,
    1.0
  );

  return {
    far,
    mid,
    hero,
    dispose: () => {
      far.dispose();
      mid.dispose();
      hero.dispose();
    },
  };
}
