export interface ZeroGravityMotionConfig {
  personStatic: true;
  backgroundStatic: true;
  typographyStatic: true;
  cameraLocked: true;
  logoCount: 6;
  scaleMin: number;
  scaleMax: number;
  respectReducedMotion: true;
}

export const OVERVIEW_MOTION_CONFIG: ZeroGravityMotionConfig = {
  personStatic: true,
  backgroundStatic: true,
  typographyStatic: true,
  cameraLocked: true,
  logoCount: 6,
  scaleMin: 0.985,
  scaleMax: 1.018,
  respectReducedMotion: true,
};
