import * as THREE from 'three';
import {
  EARTH_VISUAL_CONFIG,
  latLonToLocalUnitVector,
} from '../earth/earthConfig';

/**
 * M05 — Tamil Nadu (Scene 11) configuration.
 *
 * Reuses `latLonToLocalUnitVector` and `EARTH_VISUAL_CONFIG` from M03 so the
 * curved Tamil Nadu detail patch locks cleanly onto the exact same Earth sphere.
 * Coordinates below are approximate targeting values, not administrative borders.
 */

export const TN_PATCH_BOUNDS = {
  minLon: 74.6,
  maxLon: 82.0,
  minLat: 7.2,
  maxLat: 14.4,
  /** Sits cleanly above India patch (1.0035) and below cloud shell (1.019) */
  radiusFactor: 1.0052,
} as const;

export const TN_GEO_TARGETS = {
  centerLatDeg: 10.95,
  centerLonDeg: 78.65,
  thanjavurLatDeg: 10.787,
  thanjavurLonDeg: 79.138,
} as const;

export const TN_CENTER_LOCAL_NORMAL = latLonToLocalUnitVector(
  TN_GEO_TARGETS.centerLatDeg,
  TN_GEO_TARGETS.centerLonDeg,
  new THREE.Vector3()
);

export const TN_EAST_LOCAL = new THREE.Vector3(0, 1, 0)
  .cross(TN_CENTER_LOCAL_NORMAL)
  .normalize();

export const TN_NORTH_LOCAL = new THREE.Vector3()
  .copy(TN_CENTER_LOCAL_NORMAL)
  .cross(TN_EAST_LOCAL)
  .normalize();

export const THANJAVUR_LOCAL_NORMAL = latLonToLocalUnitVector(
  TN_GEO_TARGETS.thanjavurLatDeg,
  TN_GEO_TARGETS.thanjavurLonDeg,
  new THREE.Vector3()
);

/**
 * Reusable M05 final camera handoff prepared for future M06 (Scene 12 — Thanjavur).
 */
export const M05_CAMERA_HANDOFF = {
  /** Steep curved-globe altitude tightly framing Tamil Nadu (scene11.png) */
  distanceFactor: 1.155,
  southOffsetFactor: 0.01,
  eastOffsetFactor: 0.0,
  targetNorthOffsetFactor: 0.0,
  fov: 33,
} as const;

/**
 * Computes Thanjavur's live world-space anchor on Earth's surface for future M06.
 * Writes into caller-owned `out` to avoid per-frame allocations.
 */
export function getThanjavurWorldTarget(
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  out: THREE.Vector3
): THREE.Vector3 {
  out.copy(THANJAVUR_LOCAL_NORMAL).applyQuaternion(earthWorldQuat);
  out.multiplyScalar(EARTH_VISUAL_CONFIG.radius).add(earthWorldPos);
  return out;
}
