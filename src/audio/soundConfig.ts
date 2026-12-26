import { SoundCueId } from '../lib/soundEngine';

export interface SoundAssignment {
  cue: SoundCueId;
  category:
    | 'ambience'
    | 'cursor'
    | 'selection'
    | 'carry'
    | 'placement'
    | 'typography'
    | 'image'
    | 'transition'
    | 'finale';
  description: string;
  cooldownMs: number;
}

export const SOUND_ASSIGNMENT_MATRIX: SoundAssignment[] = [
  { cue: 'cursor-enter', category: 'cursor', description: 'Soft airy whoosh on cursor arrival', cooldownMs: 420 },
  { cue: 'cursor-select', category: 'selection', description: 'Crisp digital tick on target selection', cooldownMs: 260 },
  { cue: 'cursor-pickup', category: 'selection', description: 'Soft tactile click when picking up element', cooldownMs: 280 },
  { cue: 'cursor-carry', category: 'carry', description: 'Subtle low-pass motion shimmer while carrying', cooldownMs: 520 },
  { cue: 'cursor-snap', category: 'placement', description: 'Satisfying magnetic snap on placement', cooldownMs: 240 },
  { cue: 'image-focus', category: 'image', description: 'Soft optical focus sweep on image reveal', cooldownMs: 480 },
  { cue: 'border-draw', category: 'transition', description: 'Light harmonic sweep for border/timeline draw', cooldownMs: 450 },
  { cue: 'section-complete', category: 'finale', description: 'Gentle ambient chime on section completion', cooldownMs: 1200 },
  { cue: 'finale-resolve', category: 'finale', description: 'Harmonic chord resolve on Contact finale', cooldownMs: 1800 },
];
