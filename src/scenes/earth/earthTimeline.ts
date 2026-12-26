import * as THREE from 'three';
import {
  ASIA_EAST_LOCAL,
  ASIA_LOCAL_NORMAL,
  ASIA_NORTH_LOCAL,
  EARTH_VISUAL_CONFIG,
  M03_CAMERA_HANDOFF,
} from './earthConfig';

/**
 * M03 scroll bands & dynamic Earth-tracking camera evaluator (Scenes 07–09).
 *
 * All temporary vectors live at module scope so `useFrame` allocates zero objects.
 * Because Earth orbits dynamically around the Sun, M03 blends smoothly from the
 * M02 Solar System camera into Earth's live world position and Asia-facing frame.
 */

export const M03_SCROLL_BANDS = {
  /** Smooth transition from M02 final frame toward Scene 07 Earth Reveal */
  earthEnterStart: 0.218,
  earthEnterEnd: 0.254,
  /** Scene 07: Earth Reveal — left-biased half-lit globe (scene7.jpg) */
  scene07End: 0.27,
  /** Scene 08: Earth Approach — larger globe revealing continents & Asia (scene8.jpg) */
  scene08End: 0.312,
  /** Scene 09: Entering Asia — curved horizon with golden illumination (scene9.jpg) */
  scene09End: 0.352,
  asiaGlowStart: 0.298,
  asiaGlowEnd: 0.337,
} as const;

const _asiaWorld = new THREE.Vector3();
const _eastWorld = new THREE.Vector3();
const _northWorld = new THREE.Vector3();
const _toSun = new THREE.Vector3();
const _s7Pos = new THREE.Vector3();
const _s7Target = new THREE.Vector3();
const _s8Pos = new THREE.Vector3();
const _s8Target = new THREE.Vector3();
const _s9Pos = new THREE.Vector3();
const _s9Target = new THREE.Vector3();
const _tempPos = new THREE.Vector3();
const _tempTarget = new THREE.Vector3();
const _sunPos = new THREE.Vector3(0, 0, -96);

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Evaluates M03's camera position, look-at target, and FOV relative to the LIVE
 * Earth world transform, then smoothly blends it onto the caller-owned M01/M02
 * camera outputs (`outPos`, `outTarget`).
 */
export function applyM03EarthCamera(
  scrollProgress: number,
  earthFocus: number,
  earthWorldPos: THREE.Vector3,
  earthWorldQuat: THREE.Quaternion,
  outPos: [number, number, number],
  outTarget: [number, number, number],
  baseFov: number
): number {
  if (earthFocus <= 0.0005) return baseFov;

  const R = EARTH_VISUAL_CONFIG.radius;

  _asiaWorld.copy(ASIA_LOCAL_NORMAL).applyQuaternion(earthWorldQuat).normalize();
  _eastWorld.copy(ASIA_EAST_LOCAL).applyQuaternion(earthWorldQuat).normalize();
  _northWorld.copy(ASIA_NORTH_LOCAL).applyQuaternion(earthWorldQuat).normalize();
  _toSun.copy(_sunPos).sub(earthWorldPos).normalize();

  // Scene 07 (scene7.jpg): Half-lit Earth positioned on the left side of the frame
  // Camera stands ~90° oblique to the Sun direction slightly rotated toward Asia
  _s7Pos
    .copy(_asiaWorld)
    .multiplyScalar(0.55)
    .addScaledVector(_toSun, 0.25)
    .addScaledVector(_eastWorld, 0.8)
    .normalize()
    .multiplyScalar(R * 4.9)
    .add(earthWorldPos);
  // Shift look-at slightly right (+0.18 * east) so Earth sits cleanly left-of-center (scene7.jpg)
  _s7Target.copy(earthWorldPos).addScaledVector(_eastWorld, -R * 0.22);

  // Scene 08 (scene8.jpg): Larger globe showing Asia/Arabia/India, oceans, clouds & sunlight
  _s8Pos
    .copy(_asiaWorld)
    .multiplyScalar(0.92)
    .addScaledVector(_toSun, -0.18)
    .addScaledVector(_eastWorld, -0.22)
    .normalize()
    .multiplyScalar(R * 2.95)
    .add(earthWorldPos);
  _s8Target.copy(earthWorldPos).addScaledVector(_eastWorld, R * 0.14);

  // Scene 09 (scene9.jpg): Sweeping curved horizon centered on South Asia / India
  _s9Pos
    .copy(earthWorldPos)
    .addScaledVector(_asiaWorld, R * M03_CAMERA_HANDOFF.distanceFactor)
    .addScaledVector(_northWorld, -R * M03_CAMERA_HANDOFF.southOffsetFactor)
    .addScaledVector(_eastWorld, R * M03_CAMERA_HANDOFF.eastOffsetFactor);
  _s9Target
    .copy(earthWorldPos)
    .addScaledVector(_asiaWorld, R * 0.96)
    .addScaledVector(_northWorld, R * M03_CAMERA_HANDOFF.targetNorthOffsetFactor);

  // Interpolate smoothly across Scenes 07 -> 08 -> 09
  let fovTarget = 42;
  if (scrollProgress <= M03_SCROLL_BANDS.scene07End) {
    _tempPos.copy(_s7Pos);
    _tempTarget.copy(_s7Target);
    fovTarget = 42;
  } else if (scrollProgress <= M03_SCROLL_BANDS.scene08End) {
    const t = easeInOutCubic(
      (scrollProgress - M03_SCROLL_BANDS.scene07End) /
        (M03_SCROLL_BANDS.scene08End - M03_SCROLL_BANDS.scene07End)
    );
    _tempPos.copy(_s7Pos).lerp(_s8Pos, t);
    _tempTarget.copy(_s7Target).lerp(_s8Target, t);
    fovTarget = 42 - 1.5 * t;
  } else {
    const t = easeInOutCubic(
      (scrollProgress - M03_SCROLL_BANDS.scene08End) /
        Math.max(1e-6, M03_SCROLL_BANDS.scene09End - M03_SCROLL_BANDS.scene08End)
    );
    _tempPos.copy(_s8Pos).lerp(_s9Pos, t);
    _tempTarget.copy(_s8Target).lerp(_s9Target, t);
    fovTarget = 40.5 + (M03_CAMERA_HANDOFF.fov - 40.5) * t;
  }

  // Blend smoothly from M02 solar-system handoff into the live Earth camera frame
  const blend = easeInOutCubic(earthFocus);
  outPos[0] = outPos[0] + (_tempPos.x - outPos[0]) * blend;
  outPos[1] = outPos[1] + (_tempPos.y - outPos[1]) * blend;
  outPos[2] = outPos[2] + (_tempPos.z - outPos[2]) * blend;

  outTarget[0] = outTarget[0] + (_tempTarget.x - outTarget[0]) * blend;
  outTarget[1] = outTarget[1] + (_tempTarget.y - outTarget[1]) * blend;
  outTarget[2] = outTarget[2] + (_tempTarget.z - outTarget[2]) * blend;

  return baseFov + (fovTarget - baseFov) * blend;
}
