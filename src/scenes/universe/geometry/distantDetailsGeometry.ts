import * as THREE from 'three';
import {
  createSeededRandom,
  randGaussian,
  randRange,
  UNIVERSE_MASTER_SEED,
} from '../prng';
import type { UniverseQualityConfig } from '../types';

export interface DistantGalaxyDescriptor {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  geometry: THREE.BufferGeometry;
}

export interface DistantDetailsSet {
  galaxies: DistantGalaxyDescriptor[];
  dispose: () => void;
}

const DISTANT_PLACEMENTS: ReadonlyArray<{
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  tintA: string;
  tintB: string;
  arms: number;
}> = [
  {
    position: [-34, 15, -48],
    rotation: [0.95, 0.4, -0.5],
    scale: 1.0,
    tintA: '#DBEAFE',
    tintB: '#8B5CF6',
    arms: 2,
  },
  {
    position: [40, -12, -56],
    rotation: [1.18, -0.35, 0.72],
    scale: 0.78,
    tintA: '#FEF3C7',
    tintB: '#60A5FA',
    arms: 3,
  },
  {
    position: [12, 26, -64],
    rotation: [0.62, 0.88, -0.25],
    scale: 0.62,
    tintA: '#E9D5FF',
    tintB: '#6366F1',
    arms: 2,
  },
];

export function buildDistantCelestialDetails(
  config: UniverseQualityConfig
): DistantDetailsSet {
  const count = Math.min(config.distantGalaxies, DISTANT_PLACEMENTS.length);
  const galaxies: DistantGalaxyDescriptor[] = [];

  for (let g = 0; g < count; g++) {
    const spec = DISTANT_PLACEMENTS[g];
    const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 7000 + g * 97);
    const starCount = config.distantGalaxyStars;

    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const brightness = new Float32Array(starCount);
    const hero = new Float32Array(starCount);

    const colA = new THREE.Color(spec.tintA);
    const colB = new THREE.Color(spec.tintB);
    const work = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const arm = i % spec.arms;
      const r = Math.pow(rng(), 1.35) * 6.5;
      const theta = (arm / spec.arms) * Math.PI * 2 + r * 0.58 + randGaussian(rng, 0, 0.42);
      const i3 = i * 3;
      positions[i3] = Math.cos(theta) * r;
      positions[i3 + 1] = randGaussian(rng, 0, 0.35 * Math.exp(-r * 0.25) + 0.08);
      positions[i3 + 2] = Math.sin(theta) * r;

      const t = Math.min(1, r / 6.5);
      work.copy(colA).lerp(colB, t);
      colors[i3] = work.r;
      colors[i3 + 1] = work.g;
      colors[i3 + 2] = work.b;

      sizes[i] = randRange(rng, 0.85, 2.55) * (1 - t * 0.35);
      phases[i] = rng() * 10.0;
      brightness[i] = randRange(rng, 0.16, 0.52) * (1 - t * 0.45);
      hero[i] = 0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
    geometry.setAttribute('aHero', new THREE.BufferAttribute(hero, 1));
    geometry.computeBoundingSphere();

    galaxies.push({
      position: spec.position,
      rotation: spec.rotation,
      scale: spec.scale,
      geometry,
    });
  }

  return {
    galaxies,
    dispose: () => {
      for (const g of galaxies) {
        g.geometry.dispose();
      }
    },
  };
}
