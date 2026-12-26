/**
 * Deterministic seeded PRNG utilities for reproducible procedural astronomy.
 * Zero external dependencies and zero per-frame allocations.
 */

export const UNIVERSE_MASTER_SEED = 20260101;

export type SeededRandom = () => number;

/**
 * Mulberry32 fast 32-bit deterministic PRNG returning values in [0, 1).
 */
export function createSeededRandom(seed: number): SeededRandom {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a random float in [min, max).
 */
export function randRange(rng: SeededRandom, min: number, max: number): number {
  return min + (max - min) * rng();
}

/**
 * Box-Muller standard normal sample clamped cleanly to avoid extreme outliers.
 */
export function randGaussian(rng: SeededRandom, mean = 0, stdDev = 1): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  const clamped = Math.max(-3.6, Math.min(3.6, z));
  return mean + clamped * stdDev;
}

/**
 * Generates a uniform unit direction vector on the sphere surface.
 */
export function randSphereDirection(rng: SeededRandom): [number, number, number] {
  const u = rng() * 2 - 1;
  const theta = rng() * Math.PI * 2;
  const s = Math.sqrt(Math.max(0, 1 - u * u));
  return [s * Math.cos(theta), u, s * Math.sin(theta)];
}

/**
 * Fast deterministic hash for scalar coordinates (used for arm jitter & clustering).
 */
export function hash2D(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}
