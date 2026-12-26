import * as THREE from 'three';
import {
  EARTH_VISUAL_CONFIG,
  latLonToLocalUnitVector,
} from '../earth/earthConfig';

/**
 * M04 — India / Scene 10 configuration.
 *
 * Reuses `latLonToLocalUnitVector` and `EARTH_VISUAL_CONFIG` from M03 so all
 * geographical coordinates share the exact same Three.js SphereGeometry frame.
 * Values below are approximate targeting coordinates, not administrative boundaries.
 */

export const INDIA_PATCH_BOUNDS = {
  minLon: 58.0,
  maxLon: 102.0,
  minLat: 2.0,
  maxLat: 38.0,
  /** Radius sits just above Earth's surface (1.003) and well below clouds (1.019) */
  radiusFactor: 1.0035,
} as const;

export const INDIA_GEO_TARGETS = {
  centerLatDeg: 21.8,
  centerLonDeg: 79.0,
  tamilNaduLatDeg: 11.1,
  tamilNaduLonDeg: 78.66,
} as const;

export const INDIA_LOCAL_NORMAL = latLonToLocalUnitVector(
  INDIA_GEO_TARGETS.centerLatDeg,
  INDIA_GEO_TARGETS.centerLonDeg,
  new THREE.Vector3()
);

export const INDIA_EAST_LOCAL = new THREE.Vector3(0, 1, 0)
  .cross(INDIA_LOCAL_NORMAL)
  .normalize();

export const INDIA_NORTH_LOCAL = new THREE.Vector3()
  .copy(INDIA_LOCAL_NORMAL)
  .cross(INDIA_EAST_LOCAL)
  .normalize();

export const TN_LOCAL_NORMAL = latLonToLocalUnitVector(
  INDIA_GEO_TARGETS.tamilNaduLatDeg,
  INDIA_GEO_TARGETS.tamilNaduLonDeg,
  new THREE.Vector3()
);

/**
 * Reusable M04 final camera handoff state prepared for future M05 (Scene 11 — Tamil Nadu).
 */
export const M04_CAMERA_HANDOFF = {
  /** Steep orbital top-down distance factor (in Earth radii) framing full peninsula cleanly */
  distanceFactor: 1.56,
  /** Minimal southern tilt keeps crisp depth without hiding Northern India */
  southOffsetFactor: 0.04,
  eastOffsetFactor: 0.0,
  targetNorthOffsetFactor: -0.02,
  fov: 38,
} as const;

/**
 * Computes Tamil Nadu's live world-space surface anchor for future M05 (Scene 11).
 * Writes into caller-owned `out` to avoid per-frame allocations.
 */
export function getTamilNaduWorldTarget(
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  out: THREE.Vector3
): THREE.Vector3 {
  out.copy(TN_LOCAL_NORMAL).applyQuaternion(earthWorldQuat);
  out.multiplyScalar(EARTH_VISUAL_CONFIG.radius).add(earthWorldPos);
  return out;
}
