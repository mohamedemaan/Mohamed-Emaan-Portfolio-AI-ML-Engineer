/**
 * Artistic Solar System configuration for M02 (Scenes 04-06).
 *
 * All radii, orbital distances, and angular speeds are intentionally artistic
 * (not scientific scale) so all eight planets remain visually readable and
 * cinematically composed across Scenes 04, 05, and 06.
 */

export const SOLAR_SYSTEM_ORIGIN: Readonly<[number, number, number]> = [0, 0, -96];

export const SUN_CONFIG = {
  radius: 4.35,
  haloScale: 24.0,
  outerCoronaScale: 38.0,
  coreColor: '#FFFCE8',
  midColor: '#FFC947',
  outerColor: '#E85D04',
  lightColor: '#FFF2D6',
  lightIntensity: 2.9,
} as const;

export interface PlanetRingConfig {
  innerRadiusFactor: number;
  outerRadiusFactor: number;
  opacity: number;
  tint: string;
  secondaryTint: string;
  hasCassiniGap?: boolean;
}

export interface PlanetConfig {
  id:
    | 'mercury'
    | 'venus'
    | 'earth'
    | 'mars'
    | 'jupiter'
    | 'saturn'
    | 'uranus'
    | 'neptune';
  name: string;
  radius: number;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  orbitTiltX?: number;
  /** Subtle artistic angular speed in radians per second */
  orbitSpeed: number;
  /** Starting orbital angle in radians, staged for Scenes 04-06 composition */
  initialAngle: number;
  /** Axial rotation speed in radians per second */
  spinSpeed: number;
  /** Axial tilt in radians */
  axialTilt: number;
  baseColor: string;
  secondaryColor: string;
  accentColor?: string;
  roughness: number;
  metalness?: number;
  atmosphereColor?: string;
  atmosphereIntensity?: number;
  rings?: PlanetRingConfig;
  textureKind: 'rocky' | 'cloudy' | 'earth' | 'mars' | 'banded' | 'ice';
}

export const PLANET_CONFIGS: readonly PlanetConfig[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    radius: 0.42,
    orbitRadiusX: 7.4,
    orbitRadiusZ: 6.9,
    orbitSpeed: 0.036,
    initialAngle: 0.95,
    spinSpeed: 0.08,
    axialTilt: 0.03,
    baseColor: '#9B9088',
    secondaryColor: '#6D6560',
    roughness: 0.92,
    textureKind: 'rocky',
  },
  {
    id: 'venus',
    name: 'Venus',
    radius: 0.72,
    orbitRadiusX: 10.6,
    orbitRadiusZ: 9.8,
    orbitSpeed: 0.026,
    initialAngle: 2.35,
    spinSpeed: -0.04,
    axialTilt: 0.06,
    baseColor: '#E3C391',
    secondaryColor: '#B88454',
    accentColor: '#F5E1BE',
    roughness: 0.78,
    textureKind: 'cloudy',
  },
  {
    id: 'earth',
    name: 'Earth',
    radius: 0.88,
    orbitRadiusX: 14.4,
    orbitRadiusZ: 13.4,
    orbitSpeed: 0.02,
    initialAngle: 0.48,
    spinSpeed: 0.14,
    axialTilt: 0.41,
    baseColor: '#1E5CA8',
    secondaryColor: '#3E8E5A',
    accentColor: '#F4F8FF',
    roughness: 0.62,
    atmosphereColor: '#60A5FA',
    atmosphereIntensity: 0.95,
    textureKind: 'earth',
  },
  {
    id: 'mars',
    name: 'Mars',
    radius: 0.62,
    orbitRadiusX: 18.2,
    orbitRadiusZ: 17.0,
    orbitSpeed: 0.016,
    initialAngle: -0.62,
    spinSpeed: 0.12,
    axialTilt: 0.44,
    baseColor: '#C46842',
    secondaryColor: '#7A3420',
    accentColor: '#E09A6F',
    roughness: 0.88,
    textureKind: 'mars',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    radius: 2.18,
    orbitRadiusX: 25.0,
    orbitRadiusZ: 23.2,
    orbitSpeed: 0.009,
    initialAngle: 2.72,
    spinSpeed: 0.22,
    axialTilt: 0.05,
    baseColor: '#D6B892',
    secondaryColor: '#9C6240',
    accentColor: '#EFE4D2',
    roughness: 0.72,
    textureKind: 'banded',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    radius: 1.78,
    orbitRadiusX: 31.8,
    orbitRadiusZ: 29.4,
    orbitSpeed: 0.0068,
    initialAngle: 3.38,
    spinSpeed: 0.2,
    axialTilt: 0.46,
    baseColor: '#DEC79A',
    secondaryColor: '#B59463',
    accentColor: '#F4E8CC',
    roughness: 0.74,
    rings: {
      innerRadiusFactor: 1.38,
      outerRadiusFactor: 2.58,
      opacity: 0.88,
      tint: '#E8D8B8',
      secondaryTint: '#A99272',
      hasCassiniGap: true,
    },
    textureKind: 'banded',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    radius: 1.18,
    orbitRadiusX: 37.8,
    orbitRadiusZ: 35.0,
    orbitSpeed: 0.0046,
    initialAngle: -1.18,
    spinSpeed: -0.14,
    axialTilt: 1.38,
    baseColor: '#9FD6DE',
    secondaryColor: '#6AA7B5',
    accentColor: '#D4F1F5',
    roughness: 0.68,
    rings: {
      innerRadiusFactor: 1.36,
      outerRadiusFactor: 1.72,
      opacity: 0.34,
      tint: '#B9E3EA',
      secondaryTint: '#6B9CA8',
      hasCassiniGap: false,
    },
    textureKind: 'ice',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    radius: 1.12,
    orbitRadiusX: 43.2,
    orbitRadiusZ: 40.0,
    orbitSpeed: 0.0036,
    initialAngle: -0.26,
    spinSpeed: 0.16,
    axialTilt: 0.49,
    baseColor: '#3566D6',
    secondaryColor: '#1E3A8A',
    accentColor: '#8FB8FF',
    roughness: 0.65,
    atmosphereColor: '#60A5FA',
    atmosphereIntensity: 0.42,
    textureKind: 'ice',
  },
];

export const EARTH_CONFIG = PLANET_CONFIGS[2];

/**
 * Computes a planet's local orbital coordinates relative to SOLAR_SYSTEM_ORIGIN.
 * Written into caller-owned tuple/object to keep `useFrame` GC-free.
 */
export function computePlanetOrbitPosition(
  planet: PlanetConfig,
  elapsedSec: number,
  out: { x: number; y: number; z: number },
  speedMultiplier = 1.0
): void {
  const angle = planet.initialAngle + elapsedSec * planet.orbitSpeed * speedMultiplier;
  const x = Math.cos(angle) * planet.orbitRadiusX;
  const z = Math.sin(angle) * planet.orbitRadiusZ;
  const tilt = planet.orbitTiltX ?? 0;
  out.x = x;
  out.y = Math.sin(angle) * tilt;
  out.z = z;
}

/**
 * Helper exposing Earth's world-space position for future M03 (Scene 07 — Earth Approach).
 */
export function getEarthWorldPosition(
  elapsedSec: number,
  out: { x: number; y: number; z: number },
  speedMultiplier = 1.0
): void {
  computePlanetOrbitPosition(EARTH_CONFIG, elapsedSec, out, speedMultiplier);
  out.x += SOLAR_SYSTEM_ORIGIN[0];
  out.y += SOLAR_SYSTEM_ORIGIN[1];
  out.z += SOLAR_SYSTEM_ORIGIN[2];
}
