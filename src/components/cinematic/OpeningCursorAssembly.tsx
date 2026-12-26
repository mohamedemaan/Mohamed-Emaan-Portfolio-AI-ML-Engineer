import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Monitor } from 'lucide-react';
import { CURSOR_AGENTS } from '../../cursor/cursorConfig';
import { CursorAgent } from '../../cursor/CursorAgent';
import { evaluateCursorJob, evaluateJobTargetReveal } from '../../cursor/cursorStateMachine';
import {
  ActiveCursorVisual,
  CursorJob,
  MeasuredTargetRect,
  TargetRevealSnapshot,
} from '../../cursor/cursorTypes';
import {
  COMPACT_HEADING_CHUNKS,
  COMPACT_OPENING_STEPS,
  COMPACT_OPENING_TEXT,
  DESKTOP_HEADING_CHUNKS,
  DESKTOP_OPENING_STEPS,
  DESKTOP_OPENING_TEXT,
  OPENING_ASSEMBLY_CONFIG,
  getOpeningMaxConcurrent,
  getOpeningStepDuration,
} from './openingCursorTimeline';

export interface OpeningCursorAssemblyProps {
  isCompactDevice: boolean;
  reducedMotion: boolean;
}

const SETTLED_REVEAL: TargetRevealSnapshot = {
  state: 'settled',
  opacity: 1,
  offsetX: 0,
  offsetY: 0,
  scale: 1,
};

const HIDDEN_REVEAL: TargetRevealSnapshot = {
  state: 'hidden',
  opacity: 0,
  offsetX: 0,
  offsetY: 10,
  scale: 0.985,
};

interface AssemblyFrameState {
  visuals: ActiveCursorVisual[];
  reveals: Record<string, TargetRevealSnapshot>;
  completed: boolean;
}

export function OpeningCursorAssembly({
  isCompactDevice,
  reducedMotion,
}: OpeningCursorAssemblyProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measuredRectsRef = useRef<Map<string, MeasuredTargetRect>>(new Map());
  const [frameState, setFrameState] = useState<AssemblyFrameState>({
    visuals: [],
    reveals: {},
    completed: reducedMotion,
  });

  const steps = useMemo(
    () => (isCompactDevice ? COMPACT_OPENING_STEPS : DESKTOP_OPENING_STEPS),
    [isCompactDevice]
  );

  const headingChunks = isCompactDevice ? COMPACT_HEADING_CHUNKS : DESKTOP_HEADING_CHUNKS;
  const fullHeadingText = isCompactDevice ? COMPACT_OPENING_TEXT : DESKTOP_OPENING_TEXT;

  const measureTargets = useCallback(() => {
    const root = containerRef.current;
    if (!root) return;
    const map = new Map<string, MeasuredTargetRect>();
    const nodes = root.querySelectorAll<HTMLElement>('[data-opening-target]');
    nodes.forEach((el) => {
      const id = el.getAttribute('data-opening-target');
      if (!id) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      map.set(id, {
        id,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        centerX: rect.left + rect.width * 0.5,
        centerY: rect.top + rect.height * 0.5,
      });
    });
    measuredRectsRef.current = map;
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      const allSettled: Record<string, TargetRevealSnapshot> = {};
      for (const s of steps) allSettled[s.targetId] = SETTLED_REVEAL;
      setFrameState({ visuals: [], reveals: allSettled, completed: true });
      return undefined;
    }

    let rafId = 0;
    let lastMs = 0;
    let elapsedSec = 0;
    let staggerTimerSec = 0;
    let completed = false;

    const pending = [...steps];
    const activeJobs: CursorJob[] = [];
    const settledSet = new Set<string>();
    const maxConcurrent = getOpeningMaxConcurrent(isCompactDevice);
    const staggerSec = OPENING_ASSEMBLY_CONFIG.staggerMs / 1000;

    // Initial layout measurement cleanly outside the frame loop
    const rafMeasure = window.requestAnimationFrame(() => {
      measureTargets();
    });

    const onResize = () => measureTargets();
    window.addEventListener('resize', onResize, { passive: true });
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(() => measureTargets()).catch(() => {});
    }

    const tick = (nowMs: number) => {
      if (document.hidden) {
        lastMs = nowMs;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const rawDt = lastMs === 0 ? 1 / 60 : (nowMs - lastMs) / 1000;
      lastMs = nowMs;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      elapsedSec += dt;

      if (elapsedSec >= OPENING_ASSEMBLY_CONFIG.initialBlackPauseSec) {
        // Dispatch new staggered concurrent jobs respecting maxConcurrent cursor pool
        staggerTimerSec += dt;
        const busyCursors = new Set(activeJobs.map((j) => j.cursorId));

        if (pending.length > 0 && activeJobs.length < maxConcurrent && staggerTimerSec >= staggerSec) {
          const nextIdx = pending.findIndex((s) => !busyCursors.has(s.preferredCursorId));
          if (nextIdx !== -1) {
            const [step] = pending.splice(nextIdx, 1);
            activeJobs.push({
              jobId: `opening::${step.targetId}`,
              cursorId: step.preferredCursorId,
              targetId: step.targetId,
              step,
              elapsedSec: 0,
              durationSec: getOpeningStepDuration(step, isCompactDevice),
            });
            staggerTimerSec = 0;
          }
        }
      }

      const nextReveals: Record<string, TargetRevealSnapshot> = {};
      for (const s of steps) {
        nextReveals[s.targetId] = settledSet.has(s.targetId) ? SETTLED_REVEAL : HIDDEN_REVEAL;
      }

      const nextVisuals: ActiveCursorVisual[] = [];
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (measuredRectsRef.current.size === 0) {
        measureTargets();
      }

      for (let i = activeJobs.length - 1; i >= 0; i--) {
        const job = activeJobs[i];
        job.elapsedSec += dt;
        const reveal = evaluateJobTargetReveal(job);
        nextReveals[job.step.targetId] = reveal;

        const targetRect = measuredRectsRef.current.get(job.step.targetId);
        if (targetRect) {
          const baseAgent = CURSOR_AGENTS[job.cursorId];
          const sizedAgent = isCompactDevice
            ? { ...baseAgent, scale: baseAgent.scale * 0.84 }
            : baseAgent;
          const evaluated = evaluateCursorJob(sizedAgent, job, targetRect, vw, vh);
          if (evaluated) {
            nextVisuals.push(evaluated);
          }
        }

        if (job.elapsedSec >= job.durationSec) {
          settledSet.add(job.step.targetId);
          nextReveals[job.step.targetId] = SETTLED_REVEAL;
          activeJobs.splice(i, 1);
        }
      }

      completed = pending.length === 0 && activeJobs.length === 0;
      setFrameState({ visuals: nextVisuals, reveals: nextReveals, completed });

      if (!completed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafMeasure);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [isCompactDevice, measureTargets, reducedMotion, steps]);

  const getRevealStyle = (targetId: string) => {
    const rev = frameState.reveals[targetId] ?? (reducedMotion ? SETTLED_REVEAL : HIDDEN_REVEAL);
    if (rev.state === 'settled') return undefined;
    return {
      opacity: rev.opacity,
      transform: `translate3d(${rev.offsetX}px, ${rev.offsetY}px, 0) scale(${rev.scale})`,
      willChange: rev.state === 'placing' ? ('transform, opacity' as const) : undefined,
    };
  };

  const getRevealStateAttr = (targetId: string) =>
    frameState.reveals[targetId]?.state ?? (reducedMotion ? 'settled' : 'hidden');

  return (
    <div
      ref={containerRef}
      data-testid="intro-start-prompt"
      data-assembly-playback={OPENING_ASSEMBLY_CONFIG.playbackRate}
      data-assembly-complete={frameState.completed ? 'true' : 'false'}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
    >
      {/* Badge assembled as its own cursor target */}
      <div
        data-opening-target="opening-badge"
        data-assembly-state={getRevealStateAttr('opening-badge')}
        style={getRevealStyle('opening-badge')}
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-[#040711]/75 px-3.5 py-1 font-mono-hud text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-sky-300/90 backdrop-blur-md shadow-[0_0_24px_rgba(56,189,248,0.16)]"
      >
        {isCompactDevice && (
          <Monitor className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
        )}
        <span>Mohamed Emaan A • 3D Experience</span>
      </div>

      {/* Single accessible label for screen readers; visual words assemble individually */}
      <p
        aria-label={fullHeadingText}
        className="max-w-2xl font-display text-2xl sm:text-3xl md:text-4xl font-semibold leading-snug drop-shadow-[0_0_28px_rgba(56,189,248,0.18)] flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-1"
      >
        {headingChunks.map((chunk) => (
          <span
            key={chunk.id}
            aria-hidden="true"
            data-opening-target={chunk.id}
            data-assembly-state={getRevealStateAttr(chunk.id)}
            style={getRevealStyle(chunk.id)}
            className="inline-block text-gradient-hero"
          >
            {chunk.text}
          </span>
        ))}
      </p>

      {/* Scroll cue elements assembled independently by distinct colored cursors */}
      <div className="mt-7 flex flex-col items-center gap-2.5">
        <span
          data-opening-target="opening-mouse-icon"
          data-assembly-state={getRevealStateAttr('opening-mouse-icon')}
          style={getRevealStyle('opening-mouse-icon')}
          className="flex h-10 w-6 items-start justify-center rounded-full border border-sky-400/40 bg-slate-950/60 p-1.5 backdrop-blur-sm shadow-[0_0_20px_rgba(56,189,248,0.16)]"
        >
          <motion.span
            animate={
              frameState.completed && !reducedMotion
                ? { y: [0, 12, 0], opacity: [1, 0.25, 1] }
                : { y: 0, opacity: 1 }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-2 w-1 rounded-full bg-sky-300"
          />
        </span>

        <div className="inline-flex items-center gap-1.5 font-mono-hud text-[10px] uppercase tracking-[0.24em] text-slate-400">
          <span
            data-opening-target="opening-scroll-label"
            data-assembly-state={getRevealStateAttr('opening-scroll-label')}
            style={getRevealStyle('opening-scroll-label')}
            className="inline-block"
          >
            Scroll Down
          </span>
          <span
            data-opening-target="opening-down-arrow"
            data-assembly-state={getRevealStateAttr('opening-down-arrow')}
            style={getRevealStyle('opening-down-arrow')}
            className="inline-flex items-center"
          >
            <motion.span
              animate={frameState.completed && !reducedMotion ? { y: [0, 4, 0] } : { y: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="h-3 w-3 text-sky-400" aria-hidden="true" />
            </motion.span>
          </span>
        </div>
      </div>

      {/* Reused multi-colored cursor layer (`cursor-01`..`cursor-14`) */}
      {!reducedMotion && frameState.visuals.length > 0 && (
        <div
          aria-hidden="true"
          data-testid="opening-cursor-layer"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        >
          {frameState.visuals.map((visual) => (
            <CursorAgent key={visual.job.jobId} visual={visual} />
          ))}
        </div>
      )}
    </div>
  );
}
