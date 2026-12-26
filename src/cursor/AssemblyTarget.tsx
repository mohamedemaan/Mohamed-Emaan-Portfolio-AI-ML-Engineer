import { ReactNode, useSyncExternalStore } from 'react';
import { SectionId } from '../data/portfolioData';
import { sectionAssemblyStore } from './sectionAssemblyStore';

interface AssemblyTargetProps {
  sectionId: SectionId;
  targetId: string;
  children: ReactNode;
  className?: string;
  as?: 'div' | 'span' | 'article';
  /** Bypass assembly hiding (e.g. after user clicks a UI filter tab) */
  bypass?: boolean;
}

const subscribe = (cb: () => void) => sectionAssemblyStore.subscribe(cb);
const getVersion = () => sectionAssemblyStore.getVersion();

export function useTargetPlaced(sectionId: SectionId, targetId: string): boolean {
  useSyncExternalStore(subscribe, getVersion);
  const state = sectionAssemblyStore.getTargetReveal(sectionId, targetId).state;
  return state === 'placing' || state === 'settled';
}

export function useSectionProgressMeta(sectionId: SectionId) {
  useSyncExternalStore(subscribe, getVersion);
  return sectionAssemblyStore.getSectionRuntime(sectionId);
}

/**
 * Synchronizes an individual DOM element's visibility and final settle motion
 * directly with the sequential 0.25x cursor choreography queue.
 * Preserves layout geometry (no display: none) so future sections stay empty
 * without shifting scroll heights or target coordinates.
 */
export function AssemblyTarget({
  sectionId,
  targetId,
  children,
  className = '',
  as = 'div',
  bypass = false,
}: AssemblyTargetProps) {
  useSyncExternalStore(subscribe, getVersion);

  const reveal = bypass
    ? { state: 'settled' as const, opacity: 1, offsetX: 0, offsetY: 0, scale: 1 }
    : sectionAssemblyStore.getTargetReveal(sectionId, targetId);

  const Tag = as;
  const isSettled = reveal.state === 'settled';
  const isInteractive = reveal.state === 'placing' || isSettled;

  return (
    <Tag
      data-cursor-target={targetId}
      data-assembly-state={reveal.state}
      className={className}
      style={
        isSettled
          ? undefined
          : {
              opacity: reveal.opacity,
              transform: `translate3d(${reveal.offsetX}px, ${reveal.offsetY}px, 0) scale(${reveal.scale})`,
              pointerEvents: isInteractive ? 'auto' : 'none',
              willChange: reveal.state === 'placing' ? 'transform, opacity' : undefined,
            }
      }
    >
      {children}
    </Tag>
  );
}
