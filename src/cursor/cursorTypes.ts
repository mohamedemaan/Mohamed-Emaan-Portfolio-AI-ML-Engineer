import { SectionId } from '../data/portfolioData';
import { SoundCueId } from '../lib/soundEngine';
import { TargetTimingPreset } from './assemblyTiming';

export type CursorId =
  | 'cursor-01'
  | 'cursor-02'
  | 'cursor-03'
  | 'cursor-04'
  | 'cursor-05'
  | 'cursor-06'
  | 'cursor-07'
  | 'cursor-08'
  | 'cursor-09'
  | 'cursor-10'
  | 'cursor-11'
  | 'cursor-12'
  | 'cursor-13'
  | 'cursor-14'
  | 'cursor-15';

export type SectionAssemblyState = 'idle' | 'armed' | 'assembling' | 'paused' | 'completed';

export type AssemblyTargetState =
  | 'hidden'
  | 'staged'
  | 'picked'
  | 'carrying'
  | 'placing'
  | 'settled';

export type CursorAction =
  | 'enter'
  | 'approach'
  | 'hover'
  | 'select'
  | 'pickup'
  | 'attach'
  | 'carry'
  | 'align'
  | 'place'
  | 'settle'
  | 'snap'
  | 'click'
  | 'release'
  | 'pause'
  | 'exit';

export type CursorState =
  | 'IDLE'
  | 'ENTERING'
  | 'APPROACHING'
  | 'PICKING_UP'
  | 'ATTACHING'
  | 'CARRYING'
  | 'PLACING'
  | 'SETTLING'
  | 'RELEASING'
  | 'PAUSED'
  | 'EXITING'
  | 'COMPLETE';

export type CarriedGhostVariant = 'text' | 'image' | 'button' | 'card' | 'border' | 'node';

export interface CursorAgentConfig {
  id: CursorId;
  index: number;
  color: string;
  glowColor: string;
  label: string;
  role: string;
  scale: number;
  trail: boolean;
  glow: boolean;
}

export interface NormalizedOffset {
  nx: number;
  ny: number;
}

export interface CursorChoreographyStep {
  id: string;
  preferredCursorId: CursorId;
  sectionId: SectionId;
  targetId: string;
  preset: TargetTimingPreset;
  entryFrom: NormalizedOffset;
  exitTo: NormalizedOffset;
  carriedLabel: string;
  ghostVariant: CarriedGhostVariant;
  soundId?: SoundCueId;
  showAlignmentGuide?: boolean;
}

export interface CursorJob {
  jobId: string;
  cursorId: CursorId;
  targetId: string;
  step: CursorChoreographyStep;
  elapsedSec: number;
  durationSec: number;
}

export interface MeasuredTargetRect {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

export interface TargetRevealSnapshot {
  state: AssemblyTargetState;
  opacity: number;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface ActiveCursorVisual {
  agent: CursorAgentConfig;
  job: CursorJob;
  state: CursorState;
  x: number;
  y: number;
  trailPoints: { x: number; y: number }[];
  opacity: number;
  scale: number;
  showGhost: boolean;
  ghostText: string;
  ghostVariant: CarriedGhostVariant;
  ghostWidth: number;
  ghostHeight: number;
  showSelectionBox: boolean;
  selectionWidth: number;
  selectionHeight: number;
  showGuide: boolean;
  guideX: number;
  guideY: number;
  snapRippleProgress: number;
  labelVisible: boolean;
}
