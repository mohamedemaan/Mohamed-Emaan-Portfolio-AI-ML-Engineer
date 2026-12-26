import { useEffect, useState, useSyncExternalStore } from 'react';
import { FastForward } from 'lucide-react';
import { CURSOR_AGENTS } from './cursorConfig';
import { CursorAgent } from './CursorAgent';
import { evaluateCursorJob } from './cursorStateMachine';
import { ActiveCursorVisual } from './cursorTypes';
import { sectionAssemblyStore } from './sectionAssemblyStore';
import { measureCursorTargetsInViewport } from './targetRegistry';

interface CursorLayerProps {
  disabled?: boolean;
}

const subscribe = (cb: () => void) => sectionAssemblyStore.subscribe(cb);
const getVersion = () => sectionAssemblyStore.getVersion();

export function CursorLayer({ disabled = false }: CursorLayerProps) {
  useSyncExternalStore(subscribe, getVersion);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => {
      setReducedMotion(mq.matches);
      sectionAssemblyStore.setReducedMotion(mq.matches);
    };
    onMotion();
    mq.addEventListener('change', onMotion);
    return () => mq.removeEventListener('change', onMotion);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleResize = () => {
      sectionAssemblyStore.setViewportWidth(window.innerWidth);
      sectionAssemblyStore.evaluateViewportActivation();
    };

    const handleScroll = () => {
      sectionAssemblyStore.evaluateViewportActivation();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        sectionAssemblyStore.stopClock();
      } else {
        sectionAssemblyStore.evaluateViewportActivation();
      }
    };

    const handleHashChange = () => {
      const hashId = window.location.hash.replace('#', '');
      if (
        hashId === 'hero' ||
        hashId === 'about' ||
        hashId === 'projects' ||
        hashId === 'experience' ||
        hashId === 'certifications' ||
        hashId === 'contact'
      ) {
        sectionAssemblyStore.activateSectionDirect(hashId);
      }
    };

    handleResize();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('visibilitychange', handleVisibility);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            () => {
              sectionAssemblyStore.evaluateViewportActivation();
            },
            { threshold: [0.1, 0.35, 0.5] }
          )
        : null;

    if (observer) {
      for (const id of ['hero', 'about', 'projects', 'experience', 'certifications', 'contact']) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      observer?.disconnect();
      sectionAssemblyStore.stopClock();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  if (disabled || reducedMotion || typeof window === 'undefined') {
    return null;
  }

  const activeId = sectionAssemblyStore.getActiveSection();
  const activeVisuals: ActiveCursorVisual[] = [];
  let isAssembling = false;

  if (activeId) {
    const runtime = sectionAssemblyStore.getSectionRuntime(activeId);
    isAssembling = runtime.state === 'assembling';
    const jobs = sectionAssemblyStore.getActiveJobs(activeId);

    if (jobs.length > 0) {
      const targetIds = jobs.map((j) => j.targetId);
      const rects = measureCursorTargetsInViewport(targetIds);
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      for (const job of jobs) {
        const rect = rects.get(job.targetId);
        if (!rect) continue;
        const agent = CURSOR_AGENTS[job.cursorId];
        const evaluated = evaluateCursorJob(agent, job, rect, vw, vh);
        if (evaluated) {
          activeVisuals.push(evaluated);
        }
      }
    }
  }

  return (
    <>
      {activeVisuals.length > 0 && (
        <div
          aria-hidden="true"
          data-testid="cursor-choreography-layer"
          className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
        >
          {activeVisuals.map((visual) => (
            <CursorAgent key={visual.job.jobId} visual={visual} />
          ))}
        </div>
      )}

      {isAssembling && activeId && (
        <div className="fixed bottom-4 right-4 z-[46]">
          <button
            type="button"
            onClick={() => sectionAssemblyStore.completeSection(activeId)}
            aria-label="Complete current section assembly immediately"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#040711]/85 px-3 py-1.5 font-mono-hud text-[10px] uppercase tracking-wider text-slate-300 backdrop-blur-md hover:border-sky-400/50 hover:text-sky-200 transition-colors cursor-pointer shadow-lg"
          >
            <FastForward className="w-3 h-3 text-sky-400" />
            <span>Reveal Section</span>
          </button>
        </div>
      )}
    </>
  );
}
