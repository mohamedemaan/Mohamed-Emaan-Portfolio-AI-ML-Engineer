import { STEP_PHASE_RATIOS } from './assemblyTiming';
import {
  ActiveCursorVisual,
  CursorAgentConfig,
  CursorJob,
  CursorState,
  MeasuredTargetRect,
  TargetRevealSnapshot,
} from './cursorTypes';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBackGentle(t: number): number {
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

interface Point {
  x: number;
  y: number;
}

function cubicBezierPoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function computeStagingPoints(
  job: CursorJob,
  target: MeasuredTargetRect,
  vw: number,
  vh: number
): { entry: Point; pickup: Point; place: Point; exit: Point } {
  const { step } = job;
  const clampedTargetY = clamp(target.top + Math.min(target.height * 0.28, 22), 28, vh - 28);
  const clampedTargetX = clamp(target.left - 8, 20, vw - 24);
  const place: Point = { x: clampedTargetX, y: clampedTargetY };

  const pickupX = clamp(
    step.entryFrom.nx < 0
      ? Math.max(28, Math.min(vw * 0.16, place.x - 140))
      : Math.min(vw - 36, Math.max(vw * 0.82, place.x + 160)),
    24,
    vw - 24
  );
  const pickupY = clamp(
    place.y + step.entryFrom.ny * Math.min(160, vh * 0.2),
    56,
    vh - 56
  );
  const pickup: Point = { x: pickupX, y: pickupY };

  const entry: Point = {
    x: clamp(pickupX + step.entryFrom.nx * 130, -18, vw + 18),
    y: clamp(pickupY + step.entryFrom.ny * 110, 18, vh - 18),
  };

  const exit: Point = {
    x: clamp(place.x + step.exitTo.nx * vw * 0.22, 14, vw - 14),
    y: clamp(place.y + step.exitTo.ny * vh * 0.2, 14, vh - 14),
  };

  return { entry, pickup, place, exit };
}

/**
 * Evaluates a target element's synchronized reveal state directly from its
 * active CursorJob progress. Keeps element hidden until its assigned cursor
 * reaches placement, then settles smoothly without layout shift.
 */
export function evaluateJobTargetReveal(job: CursorJob): TargetRevealSnapshot {
  const u = clamp(job.elapsedSec / Math.max(0.01, job.durationSec), 0, 1);
  const R = STEP_PHASE_RATIOS;

  if (u < R.approachEnd) {
    return { state: 'hidden', opacity: 0, offsetX: 0, offsetY: 10, scale: 0.985 };
  }
  if (u < R.attachEnd) {
    return { state: 'picked', opacity: 0, offsetX: 0, offsetY: 10, scale: 0.985 };
  }
  if (u < R.carryEnd) {
    return { state: 'carrying', opacity: 0, offsetX: 0, offsetY: 10, scale: 0.985 };
  }
  if (u < R.placeEnd) {
    const local = easeOutCubic((u - R.carryEnd) / (R.placeEnd - R.carryEnd));
    const dirX = job.step.entryFrom.nx < 0 ? -16 : 16;
    return {
      state: 'placing',
      opacity: clamp(local * 1.15, 0, 1),
      offsetX: dirX * (1 - local),
      offsetY: 10 * (1 - local),
      scale: 0.98 + 0.02 * local,
    };
  }
  if (u < R.settleEnd) {
    const local = easeOutBackGentle((u - R.placeEnd) / (R.settleEnd - R.placeEnd));
    return {
      state: 'settled',
      opacity: 1,
      offsetX: 0,
      offsetY: (1 - local) * 3,
      scale: 0.995 + 0.005 * local,
    };
  }

  return { state: 'settled', opacity: 1, offsetX: 0, offsetY: 0, scale: 1 };
}

/**
 * Evaluates a single active cursor job's exact visual state at `0.75x`.
 */
export function evaluateCursorJob(
  agent: CursorAgentConfig,
  job: CursorJob,
  target: MeasuredTargetRect,
  vw: number,
  vh: number
): ActiveCursorVisual | null {
  if (job.elapsedSec <= 0 || job.elapsedSec >= job.durationSec) {
    return null;
  }

  const u = clamp(job.elapsedSec / Math.max(0.01, job.durationSec), 0, 1);
  const R = STEP_PHASE_RATIOS;
  const pts = computeStagingPoints(job, target, vw, vh);

  const samplePos = (tNorm: number): Point => {
    if (tNorm < R.enterEnd) {
      const l = easeOutCubic(tNorm / R.enterEnd);
      return {
        x: pts.entry.x + (pts.pickup.x - pts.entry.x) * 0.45 * l,
        y: pts.entry.y + (pts.pickup.y - pts.entry.y) * 0.45 * l,
      };
    }
    if (tNorm < R.approachEnd) {
      const l = easeInOutCubic((tNorm - R.enterEnd) / (R.approachEnd - R.enterEnd));
      const mid: Point = {
        x: pts.entry.x + (pts.pickup.x - pts.entry.x) * 0.45,
        y: pts.entry.y + (pts.pickup.y - pts.entry.y) * 0.45,
      };
      return {
        x: mid.x + (pts.pickup.x - mid.x) * l,
        y: mid.y + (pts.pickup.y - mid.y) * l,
      };
    }
    if (tNorm < R.attachEnd) {
      return pts.pickup;
    }
    if (tNorm < R.carryEnd) {
      const l = easeInOutCubic((tNorm - R.attachEnd) / (R.carryEnd - R.attachEnd));
      const arc = (agent.index % 2 === 0 ? -1 : 1) * 38;
      const c1: Point = {
        x: pts.pickup.x + (pts.place.x - pts.pickup.x) * 0.35,
        y: pts.pickup.y + arc,
      };
      const c2: Point = {
        x: pts.pickup.x + (pts.place.x - pts.pickup.x) * 0.72,
        y: pts.place.y - arc * 0.5,
      };
      return cubicBezierPoint(pts.pickup, c1, c2, pts.place, l);
    }
    if (tNorm < R.pauseEnd) {
      return pts.place;
    }
    const l = easeInOutCubic((tNorm - R.pauseEnd) / (1 - R.pauseEnd));
    const c1: Point = {
      x: pts.place.x + (pts.exit.x - pts.place.x) * 0.4,
      y: pts.place.y + 16,
    };
    const c2: Point = {
      x: pts.place.x + (pts.exit.x - pts.place.x) * 0.75,
      y: pts.exit.y - 10,
    };
    return cubicBezierPoint(pts.place, c1, c2, pts.exit, l);
  };

  let state: CursorState = 'IDLE';
  let opacity = 1;
  let scale = agent.scale;
  let showGhost = false;
  let showSelectionBox = false;
  let showGuide = false;
  let snapRippleProgress = 0;

  if (u < R.enterEnd) {
    state = 'ENTERING';
    opacity = clamp(u / (R.enterEnd * 0.55), 0, 1);
  } else if (u < R.approachEnd) {
    state = 'APPROACHING';
  } else if (u < R.pickEnd) {
    state = 'PICKING_UP';
    const local = (u - R.approachEnd) / (R.pickEnd - R.approachEnd);
    scale = agent.scale * (1 - 0.1 * Math.sin(local * Math.PI));
    showSelectionBox = true;
  } else if (u < R.attachEnd) {
    state = 'ATTACHING';
    scale = agent.scale * 0.94;
    showSelectionBox = true;
    showGhost = true;
  } else if (u < R.carryEnd) {
    state = 'CARRYING';
    const local = (u - R.attachEnd) / (R.carryEnd - R.attachEnd);
    scale = agent.scale * 0.95;
    showGhost = local < 0.92;
    showGuide = Boolean(job.step.showAlignmentGuide) && local > 0.7;
  } else if (u < R.placeEnd) {
    state = 'PLACING';
    const local = (u - R.carryEnd) / (R.placeEnd - R.carryEnd);
    scale = agent.scale * (local < 0.5 ? 0.9 : 1.03);
    showGuide = Boolean(job.step.showAlignmentGuide);
  } else if (u < R.settleEnd) {
    state = 'SETTLING';
    const local = (u - R.placeEnd) / (R.settleEnd - R.placeEnd);
    snapRippleProgress = clamp(local, 0, 1);
  } else if (u < R.releaseEnd) {
    state = 'RELEASING';
  } else if (u < R.pauseEnd) {
    state = 'PAUSED';
  } else {
    state = 'EXITING';
    const local = (u - R.pauseEnd) / (1 - R.pauseEnd);
    opacity = clamp(1 - (local - 0.15) / 0.85, 0, 1);
  }

  const pos = samplePos(u);
  const trailPoints: Point[] = [];
  if (agent.trail && opacity > 0.25 && state === 'CARRYING') {
    for (const back of [0.018, 0.036]) {
      const pu = u - back;
      if (pu > 0) trailPoints.push(samplePos(pu));
    }
  }

  return {
    agent,
    job,
    state,
    x: pos.x,
    y: pos.y,
    trailPoints,
    opacity,
    scale,
    showGhost,
    ghostText: job.step.carriedLabel,
    ghostVariant: job.step.ghostVariant,
    ghostWidth: Math.min(200, Math.max(88, target.width * 0.38)),
    ghostHeight: Math.min(48, Math.max(26, target.height * 0.32)),
    showSelectionBox,
    selectionWidth: Math.min(210, Math.max(76, target.width * 0.42)),
    selectionHeight: Math.min(58, Math.max(26, target.height * 0.36)),
    showGuide,
    guideX: target.left,
    guideY: target.top,
    snapRippleProgress,
    // Keep concurrent view clean without noisy labels overlapping neighbors
    labelVisible: false,
  };
}
