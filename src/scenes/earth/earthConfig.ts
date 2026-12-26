import * as THREE from 'three';

/**
 * M03 — Earth Approach & Asia configuration (Scenes 07–09).
 *
 * Uses the exact same Earth radius (`0.88`) and orbital position as M02's
 * solar-system Earth so there is strictly ONE Earth entity across the entire
 * journey (Option A — zero duplicate Earth mesh, zero cross-fade pop).
 */

export const EARTH_VISUAL_CONFIG = {
  /** Radius matches PLANET_CONFIGS[2] (Earth) in M02 */
  radius: 0.88,
  /** Cloud shell radius multiplier (separate animated shell above surface) */
  cloudRadiusFactor: 1.019,
  /** Additive Fresnel atmosphere shell radius multiplier */
  atmosphereRadiusFactor: 1.14,
  /** Subtle ambient blue atmosphere tint (Scenes 07-09) */
  atmosphereDayColor: '#4EB8FF',
  atmosphereHorizonColor: '#1E88E5',
  /** Golden illuminated coastline / city-light tint (Scenes 07 & 09) */
  cityLightColor: '#FFC45A',
  /** Target latitude/longitude over South Asia / India for Scene 09 & future M04 */
  asiaFocusLatDeg: 21.5,
  asiaFocusLonDeg: 78.5,
  /** Slow artistic cloud drift relative to surface (rad/s) */
  cloudDriftSpeed: 0.012,
} as const;

/**
 * Converts equirectangular (latDeg, lonDeg) coordinates matching Three.js
 * SphereGeometry default UV mapping (`u = (lonDeg + 180) / 360`,
 * `v = (latDeg + 90) / 180`) into a local unit surface normal.
 */
export function latLonToLocalUnitVector(
  latDeg: number,
  lonDeg: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const phi = (lonDeg + 180) * (Math.PI / 180);
  const theta = (90 - latDeg) * (Math.PI / 180);
  const sinTheta = Math.sin(theta);
  return out.set(
    -Math.cos(phi) * sinTheta,
    Math.cos(theta),
    Math.sin(phi) * sinTheta
  );
}

/**
 * Unit local-space direction vector pointing straight out of South Asia / India
 * on the procedural Earth globe. Used by M03 camera choreography and exported
 * for future M04 (Scene 10 — India).
 */
export const ASIA_LOCAL_NORMAL = latLonToLocalUnitVector(
  EARTH_VISUAL_CONFIG.asiaFocusLatDeg,
  EARTH_VISUAL_CONFIG.asiaFocusLonDeg,
  new THREE.Vector3()
);

/**
 * Slightly east/north tangent helper for orienting the horizon cleanly in Scene 09.
 */
export const ASIA_EAST_LOCAL = new THREE.Vector3(0, 1, 0)
  .cross(ASIA_LOCAL_NORMAL)
  .normalize();

export const ASIA_NORTH_LOCAL = new THREE.Vector3()
  .copy(ASIA_LOCAL_NORMAL)
  .cross(ASIA_EAST_LOCAL)
  .normalize();

/**
 * Reusable M03 final handoff descriptor (relative to Earth center & Asia frame)
 * prepared for future M04 — Scene 10 (India).
 */
export const M03_CAMERA_HANDOFF = {
  /** Distance from Earth center along ASIA_LOCAL_NORMAL (in Earth radii) */
  distanceFactor: 1.68,
  /** Slight southward offset so the curved Asian horizon arches across the top */
  southOffsetFactor: 0.48,
  /** Subtle eastward framing */
  eastOffsetFactor: 0.04,
  /** Look-at target pulled slightly north along Asia toward India */
  targetNorthOffsetFactor: 0.06,
  fov: 40,
} as const;

/**
 * Helper computing the Asia-region world-space anchor position on Earth's surface
 * for future M04 (Scene 10 — India). Caller provides `out` to avoid allocations.
 */
export function getAsiaWorldTarget(
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  out: THREE.Vector3
): THREE.Vector3 {
  out.copy(ASIA_LOCAL_NORMAL).applyQuaternion(earthWorldQuat);
  out.multiplyScalar(EARTH_VISUAL_CONFIG.radius).add(earthWorldPos);
  return out;
}
