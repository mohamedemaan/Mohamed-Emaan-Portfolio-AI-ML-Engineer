import * as THREE from 'three';
import { EARTH_VISUAL_CONFIG } from '../earth/earthConfig';
import {
  M05_CAMERA_HANDOFF,
  TN_CENTER_LOCAL_NORMAL,
  TN_EAST_LOCAL,
  TN_NORTH_LOCAL,
} from './tamilNaduConfig';

/**
 * M05 — Tamil Nadu (Scene 11) scroll bands & camera transition evaluator.
 *
 * Smoothly zooms from M04 India into Tamil Nadu while preserving Earth's
 * curvature and preparing a reusable handoff for future M06 (Scene 12 — Thanjavur).
 */

export const M05_SCROLL_BANDS = {
  /** Smooth cross-fade from Scene 10 India into Scene 11 Tamil Nadu */
  tnEnterStart: 0.429,
  tnEnterEnd: 0.486,
  /** Final Tamil Nadu framing held cleanly until M06 atmospheric descent */
  tnFullStart: 0.486,
} as const;

const _tnWorld = new THREE.Vector3();
const _eastWorld = new THREE.Vector3();
const _northWorld = new THREE.Vector3();
const _s11Pos = new THREE.Vector3();
const _s11Target = new THREE.Vector3();

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Blends the live M04 India camera smoothly down toward Tamil Nadu relative
 * to Earth's live world position and quaternion.
 */
export function applyM05TamilNaduCamera(
  tnReveal: number,
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  if (tnReveal <= 0.0005) return baseFov;

  const R = EARTH_VISUAL_CONFIG.radius;

  _tnWorld.copy(TN_CENTER_LOCAL_NORMAL).applyQuaternion(earthWorldQuat).normalize();
  _eastWorld.copy(TN_EAST_LOCAL).applyQuaternion(earthWorldQuat).normalize();
  _northWorld.copy(TN_NORTH_LOCAL).applyQuaternion(earthWorldQuat).normalize();

  _s11Pos
    .copy(earthWorldPos)
    .addScaledVector(_tnWorld, R * M05_CAMERA_HANDOFF.distanceFactor)
    .addScaledVector(_northWorld, -R * M05_CAMERA_HANDOFF.southOffsetFactor)
    .addScaledVector(_eastWorld, R * M05_CAMERA_HANDOFF.eastOffsetFactor);

  _s11Target
    .copy(earthWorldPos)
    .addScaledVector(_tnWorld, R * 1.005)
    .addScaledVector(_northWorld, R * M05_CAMERA_HANDOFF.targetNorthOffsetFactor);

  const blend = easeInOutCubic(tnReveal);
  outPos[0] = outPos[0] + (_s11Pos.x - outPos[0]) * blend;
  outPos[1] = outPos[1] + (_s11Pos.y - outPos[1]) * blend;
  outPos[2] = outPos[2] + (_s11Pos.z - outPos[2]) * blend;

  outTarget[0] = outTarget[0] + (_s11Target.x - outTarget[0]) * blend;
  outTarget[1] = outTarget[1] + (_s11Target.y - outTarget[1]) * blend;
  outTarget[2] = outTarget[2] + (_s11Target.z - outTarget[2]) * blend;

  return baseFov + (M05_CAMERA_HANDOFF.fov - baseFov) * blend;
}
