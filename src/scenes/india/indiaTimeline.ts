import * as THREE from 'three';
import { EARTH_VISUAL_CONFIG } from '../earth/earthConfig';
import {
  INDIA_EAST_LOCAL,
  INDIA_LOCAL_NORMAL,
  INDIA_NORTH_LOCAL,
  M04_CAMERA_HANDOFF,
} from './indiaConfig';

/**
 * M04 — India (Scene 10) scroll bands & camera transition evaluator.
 *
 * Smoothly transitions from Scene 09's curved Asia horizon into a steep
 * orbital night-lights view centered on the Indian subcontinent (scene10.jpg),
 * leaving a reusable handoff prepared for future M05 (Scene 11 — Tamil Nadu).
 */

export const M04_SCROLL_BANDS = {
  /** Smooth cross-fade from Scene 09 Asia horizon into Scene 10 India */
  indiaEnterStart: 0.337,
  indiaEnterEnd: 0.395,
  /** Full Scene 10 India composition held cleanly until M05 Tamil Nadu zoom */
  indiaFullStart: 0.395,
} as const;

const _indiaWorld = new THREE.Vector3();
const _eastWorld = new THREE.Vector3();
const _northWorld = new THREE.Vector3();
const _s10Pos = new THREE.Vector3();
const _s10Target = new THREE.Vector3();

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Blends the live M03 camera output smoothly toward Scene 10's steep overhead
 * Indian subcontinent frame relative to Earth's live world transform.
 */
export function applyM04IndiaCamera(
  indiaReveal: number,
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  if (indiaReveal <= 0.0005) return baseFov;

  const R = EARTH_VISUAL_CONFIG.radius;

  _indiaWorld.copy(INDIA_LOCAL_NORMAL).applyQuaternion(earthWorldQuat).normalize();
  _eastWorld.copy(INDIA_EAST_LOCAL).applyQuaternion(earthWorldQuat).normalize();
  _northWorld.copy(INDIA_NORTH_LOCAL).applyQuaternion(earthWorldQuat).normalize();

  _s10Pos
    .copy(earthWorldPos)
    .addScaledVector(_indiaWorld, R * M04_CAMERA_HANDOFF.distanceFactor)
    .addScaledVector(_northWorld, -R * M04_CAMERA_HANDOFF.southOffsetFactor)
    .addScaledVector(_eastWorld, R * M04_CAMERA_HANDOFF.eastOffsetFactor);

  _s10Target
    .copy(earthWorldPos)
    .addScaledVector(_indiaWorld, R * 0.99)
    .addScaledVector(_northWorld, R * M04_CAMERA_HANDOFF.targetNorthOffsetFactor);

  const blend = easeInOutCubic(indiaReveal);
  outPos[0] = outPos[0] + (_s10Pos.x - outPos[0]) * blend;
  outPos[1] = outPos[1] + (_s10Pos.y - outPos[1]) * blend;
  outPos[2] = outPos[2] + (_s10Pos.z - outPos[2]) * blend;

  outTarget[0] = outTarget[0] + (_s10Target.x - outTarget[0]) * blend;
  outTarget[1] = outTarget[1] + (_s10Target.y - outTarget[1]) * blend;
  outTarget[2] = outTarget[2] + (_s10Target.z - outTarget[2]) * blend;

  return baseFov + (M04_CAMERA_HANDOFF.fov - baseFov) * blend;
}
