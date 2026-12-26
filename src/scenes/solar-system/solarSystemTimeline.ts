import { SOLAR_SYSTEM_ORIGIN } from './planetConfig';

/**
 * Centralized M02 scroll-band and camera choreography definitions.
 *
 * Normalized global scroll progress across the continuous single-canvas journey:
 *   0.00 -> 0.56 : M01 (Scene 01 Starfield -> Scene 02 Spiral Galaxy -> Scene 03 Galaxy Travel)
 *   0.50 -> 1.00 : M02 (Scene 04 Solar System Reveal -> Scene 05 Orbit Depth -> Scene 06 Travel)
 *
 * The overlap between 0.50 and 0.58 provides a seamless cross-fade with zero hard cut.
 */

export const M02_SCROLL_BANDS = {
  /** Scene 03 magenta nebula parts as the Sun & orbital system emerge ahead */
  solarEnterStart: 0.113,
  solarEnterEnd: 0.144,
  /** Scene 04: Elevated wide Solar System Reveal (reference scene4.jpg) */
  scene04Start: 0.131,
  scene04End: 0.167,
  /** Scene 05: Closer sweeping Planetary Orbit Depth (reference scene5.jpg) */
  scene05Start: 0.167,
  scene05End: 0.197,
  /** Scene 06: Side-angle cinematic gas-giant travel (reference scene6.jpg) */
  scene06Start: 0.197,
  scene06End: 0.226,
} as const;

export interface SolarCameraKeyframe {
  at: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

const [OX, OY, OZ] = SOLAR_SYSTEM_ORIGIN;

/**
 * Continuous camera keyframes for Scenes 04, 05, and 06 (remapped into 0.144 -> 0.233).
 */
export const M02_CAMERA_KEYFRAMES: readonly SolarCameraKeyframe[] = [
  // Scene 04 — Solar System Reveal: elevated 3/4 wide view matching scene4.jpg
  {
    at: 0.144,
    position: [OX - 9.0, OY + 23.5, OZ + 52.0],
    target: [OX + 1.5, OY - 0.8, OZ],
    fov: 46,
  },
  // Scene 05 — Planetary Orbit Depth: sweeping lower-left Sun & curving orbits (scene5.jpg)
  {
    at: 0.18,
    position: [OX - 20.5, OY + 9.2, OZ + 31.0],
    target: [OX + 9.5, OY + 0.4, OZ - 3.0],
    fov: 43,
  },
  // Scene 06 — Cinematic Travel: low side-angle cruising past Jupiter & Saturn toward Sun (scene6.jpg)
  {
    at: 0.213,
    position: [OX - 32.5, OY + 3.6, OZ + 18.0],
    target: [OX + 8.0, OY + 0.2, OZ - 2.0],
    fov: 42,
  },
  // Reusable M02 end state gazing cleanly toward Earth's orbit (handoff into M03 Scene 07)
  {
    at: 0.233,
    position: [OX + 2.8, OY + 2.6, OZ + 22.5],
    target: [OX + 12.6, OY + 0.0, OZ + 6.2],
    fov: 41,
  },
];

/**
 * Exported reusable handoff camera state for future M03 (Scene 07 — Earth Approach).
 */
export const M02_CAMERA_HANDOFF: Readonly<SolarCameraKeyframe> =
  M02_CAMERA_KEYFRAMES[M02_CAMERA_KEYFRAMES.length - 1];
