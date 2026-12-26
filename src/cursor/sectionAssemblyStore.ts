import { SectionId } from '../data/portfolioData';
import { soundEngine } from '../lib/soundEngine';
import {
  BASE_ASSEMBLY_TIMING,
  CINEMATIC_ASSEMBLY_CONFIG,
  getStaggerSeconds,
  getStepDurationSeconds,
} from './assemblyTiming';
import { SECTION_CHOREOGRAPHY } from './cursorChoreography';
import { CURSOR_IDS, getConcurrentCursorCap } from './cursorConfig';
import { evaluateJobTargetReveal } from './cursorStateMachine';
import {
  CursorChoreographyStep,
  CursorId,
  CursorJob,
  SectionAssemblyState,
  TargetRevealSnapshot,
} from './cursorTypes';

export interface SectionRuntimeState {
  sectionId: SectionId;
  state: SectionAssemblyState;
  elapsedSec: number;
  entryDelaySec: number;
  pendingSteps: CursorChoreographyStep[];
  activeJobs: CursorJob[];
  completedTargetIds: Set<string>;
  staggerTimerSec: number;
  totalTargets: number;
}

export interface DebugInspectionSnapshot {
  activeSection: SectionId | null;
  playbackRate: number;
  sectionState: SectionAssemblyState;
  elapsedSec: number;
  activeCursorsCount: number;
  activePlacementsCount: number;
  completedCount: number;
  totalTargets: number;
  maxActiveCap: number;
  activeJobs: { cursorId: CursorId; targetId: string; progress: number }[];
}

const SECTION_IDS: SectionId[] = [
  'hero',
  'about',
  'projects',
  'experience',
  'certifications',
  'contact',
];

const SETTLED_SNAPSHOT: TargetRevealSnapshot = {
  state: 'settled',
  opacity: 1,
  offsetX: 0,
  offsetY: 0,
  scale: 1,
};

const HIDDEN_SNAPSHOT: TargetRevealSnapshot = {
  state: 'hidden',
  opacity: 0,
  offsetX: 0,
  offsetY: 10,
  scale: 0.985,
};

/**
 * Authoritative Multi-Cursor Assembly Scheduler & Section-Scoped State Registry.
 * - Supports 10-15 concurrent colored cursors on Desktop, 6 on Tablet, 4 on Mobile.
 * - Runs at global playbackRate = 0.75 with smooth staggered job dispatches.
 * - Guarantees unique target ownership (no two cursors claim the same target).
 * - Preserves strict section isolation, pause/resume, and once-per-session completion.
 */
class SectionAssemblyStore {
  private sections: Record<SectionId, SectionRuntimeState>;
  private activeSection: SectionId | null = null;
  private reducedMotion = false;
  private viewportWidth = 1440;
  private rafId = 0;
  private lastTickMs = 0;
  private triggeredSounds = new Set<string>();
  private listeners = new Set<() => void>();
  private version = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.viewportWidth = window.innerWidth;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    this.sections = {
      hero: this.createRuntime('hero'),
      about: this.createRuntime('about'),
      projects: this.createRuntime('projects'),
      experience: this.createRuntime('experience'),
      certifications: this.createRuntime('certifications'),
      contact: this.createRuntime('contact'),
    };

    if (this.reducedMotion) {
      this.completeAllImmediate();
    }
  }

  private createRuntime(sectionId: SectionId): SectionRuntimeState {
    const steps = [...SECTION_CHOREOGRAPHY[sectionId]];
    const entryDelaySec =
      BASE_ASSEMBLY_TIMING.sectionEntryDelay / CINEMATIC_ASSEMBLY_CONFIG.playbackRate;
    return {
      sectionId,
      state: 'idle',
      elapsedSec: 0,
      entryDelaySec,
      pendingSteps: steps,
      activeJobs: [],
      completedTargetIds: new Set<string>(),
      staggerTimerSec: 0,
      totalTargets: steps.length,
    };
  }

  private notify() {
    this.version += 1;
    this.listeners.forEach((cb) => cb());
  }

  subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  getVersion(): number {
    return this.version;
  }

  setReducedMotion(reduced: boolean) {
    if (this.reducedMotion === reduced) return;
    this.reducedMotion = reduced;
    if (reduced) {
      this.completeAllImmediate();
    }
    this.notify();
  }

  setViewportWidth(width: number) {
    if (this.viewportWidth === width) return;
    this.viewportWidth = width;
    const cap = getConcurrentCursorCap(width);
    for (const id of SECTION_IDS) {
      const sec = this.sections[id];
      if (sec.activeJobs.length > cap) {
        const keep = sec.activeJobs.slice(0, cap);
        const overflow = sec.activeJobs.slice(cap);
        sec.activeJobs = keep;
        sec.pendingSteps = [...overflow.map((j) => j.step), ...sec.pendingSteps];
      }
    }
    this.notify();
  }

  completeAllImmediate() {
    for (const id of SECTION_IDS) {
      const sec = this.sections[id];
      for (const step of sec.pendingSteps) {
        sec.completedTargetIds.add(step.targetId);
      }
      for (const job of sec.activeJobs) {
        sec.completedTargetIds.add(job.targetId);
      }
      sec.pendingSteps = [];
      sec.activeJobs = [];
      sec.state = 'completed';
    }
    this.stopClock();
    this.notify();
  }

  completeSection(sectionId: SectionId) {
    const sec = this.sections[sectionId];
    if (sec.state === 'completed') return;
    for (const step of sec.pendingSteps) {
      sec.completedTargetIds.add(step.targetId);
    }
    for (const job of sec.activeJobs) {
      sec.completedTargetIds.add(job.targetId);
    }
    sec.pendingSteps = [];
    sec.activeJobs = [];
    sec.state = 'completed';
    this.notify();
  }

  getActiveSection(): SectionId | null {
    return this.activeSection;
  }

  getSectionRuntime(sectionId: SectionId): SectionRuntimeState {
    return this.sections[sectionId];
  }

  getActiveJobs(sectionId: SectionId): CursorJob[] {
    const sec = this.sections[sectionId];
    return sec.state === 'assembling' ? sec.activeJobs : [];
  }

  evaluateViewportActivation() {
    if (this.reducedMotion || typeof window === 'undefined') return;

    const vh = window.innerHeight || 900;
    let bestId: SectionId | null = null;
    let bestCoverage = 0;

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(vh, rect.bottom);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);
      const minThreshold = Math.min(vh * 0.35, rect.height * 0.35);

      if (visibleHeight >= minThreshold && visibleHeight > bestCoverage) {
        bestCoverage = visibleHeight;
        bestId = id;
      }
    }

    if (bestId !== this.activeSection) {
      // Pause previously assembling section when scrolled away
      if (this.activeSection) {
        const prev = this.sections[this.activeSection];
        if (prev.state === 'assembling') {
          prev.state = 'paused';
        }
      }

      this.activeSection = bestId;
      if (bestId) {
        const next = this.sections[bestId];
        if (next.state === 'idle' || next.state === 'armed' || next.state === 'paused') {
          next.state = 'assembling';
          this.dispatchAvailableJobs(next);
          this.startClock();
        }
      }
      this.notify();
    } else if (bestId && this.sections[bestId].state === 'assembling') {
      this.startClock();
    }
  }

  activateSectionDirect(sectionId: SectionId) {
    if (this.reducedMotion) return;
    if (this.activeSection && this.activeSection !== sectionId) {
      const prev = this.sections[this.activeSection];
      if (prev.state === 'assembling') {
        prev.state = 'paused';
      }
    }
    this.activeSection = sectionId;
    const sec = this.sections[sectionId];
    if (sec.state === 'idle' || sec.state === 'armed' || sec.state === 'paused') {
      sec.state = 'assembling';
      this.dispatchAvailableJobs(sec);
      this.startClock();
    }
    this.notify();
  }

  private pickAvailableCursorId(
    preferred: CursorId,
    usedCursors: Set<CursorId>
  ): CursorId | null {
    if (!usedCursors.has(preferred)) return preferred;
    for (const candidate of CURSOR_IDS) {
      if (!usedCursors.has(candidate)) return candidate;
    }
    return null;
  }

  private dispatchAvailableJobs(sec: SectionRuntimeState) {
    if (sec.elapsedSec < sec.entryDelaySec) return;
    const maxCap = getConcurrentCursorCap(this.viewportWidth);
    const staggerSec = getStaggerSeconds(CINEMATIC_ASSEMBLY_CONFIG.playbackRate);
    const isMobile = this.viewportWidth < 768;

    const usedCursors = new Set<CursorId>(sec.activeJobs.map((j) => j.cursorId));
    const claimedTargets = new Set<string>([
      ...sec.completedTargetIds,
      ...sec.activeJobs.map((j) => j.targetId),
    ]);

    while (
      sec.activeJobs.length < maxCap &&
      sec.pendingSteps.length > 0 &&
      sec.staggerTimerSec <= 0
    ) {
      const nextStep = sec.pendingSteps.shift()!;
      if (claimedTargets.has(nextStep.targetId)) {
        continue;
      }

      const cursorId = this.pickAvailableCursorId(nextStep.preferredCursorId, usedCursors);
      if (!cursorId) {
        sec.pendingSteps.unshift(nextStep);
        break;
      }

      usedCursors.add(cursorId);
      claimedTargets.add(nextStep.targetId);

      const durationSec = getStepDurationSeconds(
        nextStep.preset,
        CINEMATIC_ASSEMBLY_CONFIG.playbackRate,
        isMobile
      );

      sec.activeJobs.push({
        jobId: `${sec.sectionId}:${nextStep.id}`,
        cursorId,
        targetId: nextStep.targetId,
        step: nextStep,
        elapsedSec: 0.001,
        durationSec,
      });

      sec.staggerTimerSec += staggerSec;
    }
  }

  private startClock() {
    if (this.rafId !== 0 || typeof window === 'undefined' || document.hidden) return;
    this.lastTickMs = performance.now();

    const tick = (now: number) => {
      this.rafId = 0;
      if (document.hidden || this.reducedMotion) return;

      const dtSec = Math.min(0.2, Math.max(0.004, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;

      const activeId = this.activeSection;
      if (!activeId) return;

      const sec = this.sections[activeId];
      if (sec.state !== 'assembling') return;

      sec.elapsedSec += dtSec;
      if (sec.staggerTimerSec > 0) {
        sec.staggerTimerSec = Math.max(0, sec.staggerTimerSec - dtSec);
      }

      // Advance all concurrent active jobs independently
      const remainingJobs: CursorJob[] = [];
      for (const job of sec.activeJobs) {
        job.elapsedSec += dtSec;

        if (job.step.soundId) {
          const u = job.elapsedSec / Math.max(0.01, job.durationSec);
          if (u >= 0.48 && !this.triggeredSounds.has(job.jobId)) {
            this.triggeredSounds.add(job.jobId);
            soundEngine.playChoreographyCue(job.step.soundId, 'forward');
          }
        }

        if (job.elapsedSec >= job.durationSec) {
          sec.completedTargetIds.add(job.targetId);
        } else {
          remainingJobs.push(job);
        }
      }
      sec.activeJobs = remainingJobs;

      // Launch newly staggered jobs if slots freed up
      this.dispatchAvailableJobs(sec);

      if (sec.pendingSteps.length === 0 && sec.activeJobs.length === 0) {
        sec.state = 'completed';
        this.notify();
        return;
      }

      this.notify();
      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  stopClock() {
    if (this.rafId !== 0 && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  getTargetReveal(sectionId: SectionId, targetId: string): TargetRevealSnapshot {
    if (this.reducedMotion) return SETTLED_SNAPSHOT;
    const sec = this.sections[sectionId];
    if (sec.state === 'completed' || sec.completedTargetIds.has(targetId)) {
      return SETTLED_SNAPSHOT;
    }
    if (sec.state === 'idle' || sec.state === 'armed') {
      return HIDDEN_SNAPSHOT;
    }

    const activeJob = sec.activeJobs.find((j) => j.targetId === targetId);
    if (activeJob) {
      return evaluateJobTargetReveal(activeJob);
    }

    // Still waiting in pendingSteps or unscheduled
    const isPending = sec.pendingSteps.some((s) => s.targetId === targetId);
    if (isPending) {
      return HIDDEN_SNAPSHOT;
    }

    return sec.elapsedSec >= sec.entryDelaySec ? SETTLED_SNAPSHOT : HIDDEN_SNAPSHOT;
  }

  getDebugSnapshot(): DebugInspectionSnapshot {
    const activeId = this.activeSection;
    const cap = getConcurrentCursorCap(this.viewportWidth);
    if (!activeId) {
      return {
        activeSection: null,
        playbackRate: CINEMATIC_ASSEMBLY_CONFIG.playbackRate,
        sectionState: 'idle',
        elapsedSec: 0,
        activeCursorsCount: 0,
        activePlacementsCount: 0,
        completedCount: 0,
        totalTargets: 0,
        maxActiveCap: cap,
        activeJobs: [],
      };
    }

    const sec = this.sections[activeId];
    const activePlacementsCount = sec.activeJobs.filter((j) => {
      const state = evaluateJobTargetReveal(j).state;
      return state === 'carrying' || state === 'placing';
    }).length;

    return {
      activeSection: activeId,
      playbackRate: CINEMATIC_ASSEMBLY_CONFIG.playbackRate,
      sectionState: sec.state,
      elapsedSec: Number(sec.elapsedSec.toFixed(2)),
      activeCursorsCount: sec.activeJobs.length,
      activePlacementsCount,
      completedCount: sec.completedTargetIds.size,
      totalTargets: sec.totalTargets,
      maxActiveCap: cap,
      activeJobs: sec.activeJobs.map((j) => ({
        cursorId: j.cursorId,
        targetId: j.targetId,
        progress: Number((j.elapsedSec / Math.max(0.01, j.durationSec)).toFixed(2)),
      })),
    };
  }
}

export const sectionAssemblyStore = new SectionAssemblyStore();

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  (window as Window & { __ASSEMBLY_INSPECT__?: () => DebugInspectionSnapshot }).__ASSEMBLY_INSPECT__ =
    () => sectionAssemblyStore.getDebugSnapshot();
}
