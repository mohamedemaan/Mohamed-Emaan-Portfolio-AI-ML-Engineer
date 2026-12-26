/**
 * Authoritative 0.75x Multi-Cursor Cinematic Assembly Timing Configuration.
 * Single clock source — playbackRate is applied once when calculating
 * effective durations from base durations.
 */

export const CINEMATIC_ASSEMBLY_CONFIG = {
  playbackRate: 0.75,
  speedMode: 'cinematic-multi-cursor',
  sequentialPlacement: false,
  sectionScoped: true,
  sectionIsolation: true,
  maxActiveCursors: 15,
  maxConcurrentPlacements: 15,
  preferredActiveCursors: 12,
  minActiveCursors: 5,
  staggerMs: 90,
  smoothPlacement: true,
  allowFutureSectionPreview: false,
  allowParallelPlacement: true,
  autoCompleteWhenSectionVisible: true,
  replayPolicy: 'once-per-session',
} as const;

export type TargetTimingPreset =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'image'
  | 'cardShell'
  | 'button'
  | 'badge'
  | 'accent'
  | 'timelineNode';

/**
 * Base durations in seconds BEFORE dividing by playbackRate (0.75).
 * At 0.75x, effectiveDuration = baseDuration / 0.75 (~1.333x base).
 */
export const BASE_ASSEMBLY_TIMING = {
  sectionEntryDelay: 0.12, // ~0.16s at 0.75x
  cursorEnter: 0.18,       // ~0.24s at 0.75x
  cursorApproach: 0.24,    // ~0.32s at 0.75x
  pickup: 0.22,            // ~0.29s at 0.75x
  attach: 0.12,            // ~0.16s at 0.75x
  carry: 0.85,             // ~1.13s at 0.75x
  placement: 0.35,         // ~0.47s at 0.75x
  settle: 0.25,            // ~0.33s at 0.75x
  release: 0.12,           // ~0.16s at 0.75x
  observationPause: 0.15,  // ~0.20s at 0.75x
  betweenTargets: 0.06,    // ~0.08s at 0.75x
  sectionCompletionHold: 0.25, // ~0.33s at 0.75x
} as const;

export const PRESET_DURATION_SCALE: Record<TargetTimingPreset, number> = {
  heading: 1.08,
  subheading: 0.96,
  paragraph: 1.0,
  image: 1.15,
  cardShell: 0.9,
  button: 0.92,
  badge: 0.78,
  accent: 0.82,
  timelineNode: 0.84,
};

const TOTAL_BASE_UNIT =
  BASE_ASSEMBLY_TIMING.cursorEnter +
  BASE_ASSEMBLY_TIMING.cursorApproach +
  BASE_ASSEMBLY_TIMING.pickup +
  BASE_ASSEMBLY_TIMING.attach +
  BASE_ASSEMBLY_TIMING.carry +
  BASE_ASSEMBLY_TIMING.placement +
  BASE_ASSEMBLY_TIMING.settle +
  BASE_ASSEMBLY_TIMING.release +
  BASE_ASSEMBLY_TIMING.observationPause +
  BASE_ASSEMBLY_TIMING.betweenTargets;

export function getStepDurationSeconds(
  preset: TargetTimingPreset,
  playbackRate: number = CINEMATIC_ASSEMBLY_CONFIG.playbackRate,
  isMobile = false
): number {
  const mobileFactor = isMobile ? 0.82 : 1.0;
  const baseSec = TOTAL_BASE_UNIT * PRESET_DURATION_SCALE[preset] * mobileFactor;
  return baseSec / Math.max(0.1, playbackRate);
}

export function getStaggerSeconds(
  playbackRate: number = CINEMATIC_ASSEMBLY_CONFIG.playbackRate
): number {
  return (CINEMATIC_ASSEMBLY_CONFIG.staggerMs / 1000) / Math.max(0.1, playbackRate);
}

/**
 * Normalized phase boundaries [0..1] inside a single target's trajectory.
 */
export const STEP_PHASE_RATIOS = (() => {
  const t = BASE_ASSEMBLY_TIMING;
  const sum = TOTAL_BASE_UNIT;
  let acc = 0;
  const next = (v: number) => {
    acc += v / sum;
    return acc;
  };
  return {
    enterEnd: next(t.cursorEnter),
    approachEnd: next(t.cursorApproach),
    pickEnd: next(t.pickup),
    attachEnd: next(t.attach),
    carryEnd: next(t.carry),
    placeEnd: next(t.placement),
    settleEnd: next(t.settle),
    releaseEnd: next(t.release),
    pauseEnd: next(t.observationPause),
    end: 1.0,
  };
})();
