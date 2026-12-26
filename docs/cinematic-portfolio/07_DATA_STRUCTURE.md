# 07 — Data Structure & Centralized Configuration

## Purpose
Document all authoritative TypeScript interfaces, centralized content exports, cursor choreography types, and Overview anchor/motion schemas.

## 1. Centralized Content Store (`src/data/portfolioData.ts`)

All biographical details, links, phone numbers, skills, projects, internships, education, and certifications live in a single source-of-truth file.

```ts
export type SectionId =
  | 'hero'
  | 'about'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'contact';

export interface CameraWaypoint {
  position: [number, number, number];
  target: [number, number, number];
  waveAmplitude: number;
  accentShift: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  category: 'AI / ML' | 'Full-Stack AI' | 'Decision Systems';
  liveUrl?: string;
  repoUrl?: string;
  metrics: { label: string; value: string }[];
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  category: string;
  accent: 'cyan' | 'indigo' | 'emerald';
  items: string[];
}
```

### Derived Profile Action Config (`PROFILE_ACTIONS`)
Reuses `CANDIDATE_PROFILE` (`linkedin`, `github`, `phone`) plus `import.meta.env.BASE_URL` for `resume/Mohamed_Emaan_Final_HR_Resume.pdf`:
- `PROFILE_ACTIONS.linkedin` -> `https://linkedin.com/in/mohamed-emaan-05b829408` (`label: 'LinkedIn'`)
- `PROFILE_ACTIONS.github` -> `https://github.com/mohamedemaan` (`label: 'GitHub'`)
- `PROFILE_ACTIONS.resume` -> `${normalizedBaseUrl}resume/Mohamed_Emaan_Final_HR_Resume.pdf` (`filename: 'Mohamed_Emaan_Final_HR_Resume.pdf'`)
- `PROFILE_ACTIONS.phone` -> `tel:+919566973429` (`display: '+91 95669 73429'`)

## 2. Hero Overview Anchors (`src/components/sections/Overview/logoAnchors.ts`)

```ts
export type OverviewLogoId = 'python' | 'power' | 'jupyter' | 'tensorflow' | 'vscode' | 'github';

export interface OverviewLogoAnchor {
  id: OverviewLogoId;
  label: string;
  side: 'left' | 'right';
  shape: 'rounded-square' | 'circle';
  cx: number;
  cy: number;
  widthNorm: number;
  heightNorm: number;
  baseTiltDeg: number;
  driftYNorm: number;
  driftXNorm: number;
  rotSwingDeg: number;
  durationSec: number;
  phaseDelaySec: number;
  gridCell: [number, number];
}
```

## 3. Cursor Assembly Data Structures (`src/cursor/cursorTypes.ts`)
- `CursorId`: `'cursor-01'` through `'cursor-15'`
- `SectionAssemblyState`: `'idle' | 'assembling' | 'paused' | 'completed'`
- `AssemblyTargetState`: `'hidden' | 'picked' | 'carrying' | 'placing' | 'settled'`
- `CursorChoreographyStep`: `{ id, preferredCursorId, sectionId, targetId, preset, entryFrom, exitTo, carriedLabel, ghostVariant, soundId, showAlignmentGuide? }`

## 4. Validation & Content Update Rules
1. Never duplicate `phone`, `email`, `linkedin`, `github`, or `resume` paths outside `portfolioData.ts`.
2. Any new item added with an `<AssemblyTarget targetId="..." />` wrapper **must** have a unique corresponding entry in `SECTION_CHOREOGRAPHY[sectionId]` (`cursorChoreography.ts`) so `sectionAssemblyStore` does not leave an unscheduled hidden element.
