import { CINEMATIC_ASSEMBLY_CONFIG, getStepDurationSeconds } from '../../cursor/assemblyTiming';
import { CursorChoreographyStep, CursorId } from '../../cursor/cursorTypes';

/**
 * Authoritative configuration for the Opening Black Screen multi-cursor assembly.
 * Explicitly synced to the portfolio's global `0.75x` playbackRate.
 */
export const OPENING_ASSEMBLY_CONFIG = {
  playbackRate: CINEMATIC_ASSEMBLY_CONFIG.playbackRate, // 0.75
  desktopCursorCount: 8,
  mobileCursorCount: 5,
  maxConcurrentCursors: 10,
  staggerMs: 220, // Smooth staggered wave totaling ~5.2s at 0.75x (within 4-7s target)
  initialBlackPauseSec: 0.3 / CINEMATIC_ASSEMBLY_CONFIG.playbackRate, // 0.40s intentional black pause
  carryElements: true,
  parallelPlacement: true,
} as const;

export const DESKTOP_HEADING_CHUNKS = [
  { id: 'opening-word-scroll', text: 'Scroll' },
  { id: 'opening-word-screen', text: 'the screen' },
  { id: 'opening-word-better', text: 'for a better' },
  { id: 'opening-word-exp', text: 'experience' },
] as const;

export const COMPACT_HEADING_CHUNKS = [
  { id: 'opening-mob-switch', text: 'Switch to desktop view' },
  { id: 'opening-mob-scroll', text: 'and scroll the screen' },
  { id: 'opening-mob-better', text: 'for a better experience' },
] as const;

export const DESKTOP_OPENING_TEXT = 'Scroll the screen for a better experience';
export const COMPACT_OPENING_TEXT =
  'Switch to desktop view and scroll the screen for a better experience';

/**
 * Distinct colored cursor choreography steps reusing existing `CURSOR_AGENTS`
 * palette (`#22D3EE`, `#EC4899`, `#10B981`, `#3B82F6`, `#F43F5E`, `#14B8A6`, `#A78BFA`, `#F59E0B`).
 */
export const DESKTOP_OPENING_STEPS: CursorChoreographyStep[] = [
  {
    id: 'opening-badge',
    preferredCursorId: 'cursor-04', // Pink (#EC4899)
    sectionId: 'hero',
    targetId: 'opening-badge',
    preset: 'badge',
    entryFrom: { nx: -0.62, ny: -0.35 },
    exitTo: { nx: -0.34, ny: -0.38 },
    carriedLabel: '3D EXPERIENCE',
    ghostVariant: 'button',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-word-scroll',
    preferredCursorId: 'cursor-02', // Cyan (#22D3EE)
    sectionId: 'hero',
    targetId: 'opening-word-scroll',
    preset: 'heading',
    entryFrom: { nx: -0.68, ny: -0.14 },
    exitTo: { nx: -0.36, ny: -0.22 },
    carriedLabel: 'Scroll',
    ghostVariant: 'text',
    soundId: 'cursor-pickup',
  },
  {
    id: 'opening-word-screen',
    preferredCursorId: 'cursor-05', // Emerald (#10B981)
    sectionId: 'hero',
    targetId: 'opening-word-screen',
    preset: 'heading',
    entryFrom: { nx: -0.45, ny: -0.32 },
    exitTo: { nx: -0.15, ny: -0.34 },
    carriedLabel: 'the screen',
    ghostVariant: 'text',
    soundId: 'cursor-pickup',
  },
  {
    id: 'opening-word-better',
    preferredCursorId: 'cursor-01', // Electric Blue (#3B82F6)
    sectionId: 'hero',
    targetId: 'opening-word-better',
    preset: 'heading',
    entryFrom: { nx: 0.56, ny: -0.26 },
    exitTo: { nx: 0.28, ny: -0.32 },
    carriedLabel: 'for a better',
    ghostVariant: 'text',
    soundId: 'cursor-snap',
  },
  {
    id: 'opening-word-exp',
    preferredCursorId: 'cursor-14', // Rose (#F43F5E)
    sectionId: 'hero',
    targetId: 'opening-word-exp',
    preset: 'heading',
    entryFrom: { nx: 0.66, ny: 0.08 },
    exitTo: { nx: 0.36, ny: -0.12 },
    carriedLabel: 'experience',
    ghostVariant: 'text',
    soundId: 'cursor-snap',
    showAlignmentGuide: true,
  },
  {
    id: 'opening-mouse-icon',
    preferredCursorId: 'cursor-09', // Teal (#14B8A6)
    sectionId: 'hero',
    targetId: 'opening-mouse-icon',
    preset: 'badge',
    entryFrom: { nx: -0.52, ny: 0.32 },
    exitTo: { nx: -0.28, ny: 0.36 },
    carriedLabel: 'Scroll Cue',
    ghostVariant: 'node',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-scroll-label',
    preferredCursorId: 'cursor-10', // Lavender (#A78BFA)
    sectionId: 'hero',
    targetId: 'opening-scroll-label',
    preset: 'badge',
    entryFrom: { nx: 0.42, ny: 0.34 },
    exitTo: { nx: 0.22, ny: 0.38 },
    carriedLabel: 'SCROLL DOWN',
    ghostVariant: 'text',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-down-arrow',
    preferredCursorId: 'cursor-06', // Amber (#F59E0B)
    sectionId: 'hero',
    targetId: 'opening-down-arrow',
    preset: 'badge',
    entryFrom: { nx: 0.24, ny: 0.46 },
    exitTo: { nx: 0.14, ny: 0.44 },
    carriedLabel: 'Down Arrow',
    ghostVariant: 'node',
    soundId: 'section-complete',
  },
];

export const COMPACT_OPENING_STEPS: CursorChoreographyStep[] = [
  {
    id: 'opening-badge',
    preferredCursorId: 'cursor-04', // Pink
    sectionId: 'hero',
    targetId: 'opening-badge',
    preset: 'badge',
    entryFrom: { nx: -0.55, ny: -0.32 },
    exitTo: { nx: -0.28, ny: -0.36 },
    carriedLabel: 'Desktop View',
    ghostVariant: 'button',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-mob-switch',
    preferredCursorId: 'cursor-02', // Cyan
    sectionId: 'hero',
    targetId: 'opening-mob-switch',
    preset: 'heading',
    entryFrom: { nx: -0.58, ny: -0.12 },
    exitTo: { nx: -0.3, ny: -0.2 },
    carriedLabel: 'Switch to desktop view',
    ghostVariant: 'text',
    soundId: 'cursor-pickup',
  },
  {
    id: 'opening-mob-scroll',
    preferredCursorId: 'cursor-05', // Emerald
    sectionId: 'hero',
    targetId: 'opening-mob-scroll',
    preset: 'heading',
    entryFrom: { nx: 0.54, ny: -0.18 },
    exitTo: { nx: 0.28, ny: -0.22 },
    carriedLabel: 'and scroll the screen',
    ghostVariant: 'text',
    soundId: 'cursor-pickup',
  },
  {
    id: 'opening-mob-better',
    preferredCursorId: 'cursor-14', // Rose
    sectionId: 'hero',
    targetId: 'opening-mob-better',
    preset: 'heading',
    entryFrom: { nx: 0.52, ny: 0.14 },
    exitTo: { nx: 0.28, ny: 0.16 },
    carriedLabel: 'for a better experience',
    ghostVariant: 'text',
    soundId: 'cursor-snap',
  },
  {
    id: 'opening-mouse-icon',
    preferredCursorId: 'cursor-09', // Teal
    sectionId: 'hero',
    targetId: 'opening-mouse-icon',
    preset: 'badge',
    entryFrom: { nx: -0.44, ny: 0.32 },
    exitTo: { nx: -0.24, ny: 0.34 },
    carriedLabel: 'Scroll Cue',
    ghostVariant: 'node',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-scroll-label',
    preferredCursorId: 'cursor-04', // Reuses cursor-04 after badge settles cleanly within 5-cursor mobile pool
    sectionId: 'hero',
    targetId: 'opening-scroll-label',
    preset: 'badge',
    entryFrom: { nx: 0.38, ny: 0.36 },
    exitTo: { nx: 0.22, ny: 0.38 },
    carriedLabel: 'SCROLL DOWN',
    ghostVariant: 'text',
    soundId: 'cursor-select',
  },
  {
    id: 'opening-down-arrow',
    preferredCursorId: 'cursor-02',
    sectionId: 'hero',
    targetId: 'opening-down-arrow',
    preset: 'badge',
    entryFrom: { nx: 0.2, ny: 0.44 },
    exitTo: { nx: 0.12, ny: 0.42 },
    carriedLabel: 'Down Arrow',
    ghostVariant: 'node',
    soundId: 'section-complete',
  },
];

export function getOpeningStepDuration(
  step: CursorChoreographyStep,
  isCompactDevice: boolean
): number {
  return getStepDurationSeconds(
    step.preset,
    OPENING_ASSEMBLY_CONFIG.playbackRate,
    isCompactDevice
  );
}

export function getOpeningMaxConcurrent(isCompactDevice: boolean): number {
  return isCompactDevice
    ? OPENING_ASSEMBLY_CONFIG.mobileCursorCount
    : OPENING_ASSEMBLY_CONFIG.desktopCursorCount;
}

export function getOpeningCursorPoolIds(isCompactDevice: boolean): CursorId[] {
  return isCompactDevice
    ? ['cursor-04', 'cursor-02', 'cursor-05', 'cursor-14', 'cursor-09']
    : [
        'cursor-04',
        'cursor-02',
        'cursor-05',
        'cursor-01',
        'cursor-14',
        'cursor-09',
        'cursor-10',
        'cursor-06',
      ];
}
