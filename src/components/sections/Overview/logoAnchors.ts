export type OverviewLogoId =
  | 'python'
  | 'power'
  | 'jupyter'
  | 'tensorflow'
  | 'vscode'
  | 'github';

export interface OverviewLogoAnchor {
  id: OverviewLogoId;
  label: string;
  side: 'left' | 'right';
  shape: 'rounded-square' | 'circle';
  /** Normalized center X (0..1) from master composition (1000467017-ezremove.png) */
  cx: number;
  /** Normalized center Y (0..1) from master composition (1000467017-ezremove.png) */
  cy: number;
  /** Normalized box width relative to 16:9 stage width */
  widthNorm: number;
  /** Normalized box height relative to 16:9 stage height */
  heightNorm: number;
  /** Base tilt angle matching Image 01 composition (degrees) */
  baseTiltDeg: number;
  /** Local vertical drift amplitude (px at 1440px desktop stage, scaled proportionally via cqw/px) */
  driftYNorm: number;
  /** Local horizontal drift amplitude */
  driftXNorm: number;
  /** Rotation swing around baseTiltDeg (degrees) */
  rotSwingDeg: number;
  /** Cycle duration in seconds (4.5s - 7.5s) */
  durationSec: number;
  /** Negative animation delay in seconds for independent phase offsets */
  phaseDelaySec: number;
  /** Grid coordinates [row, col] inside Neon 3D Developer Icons Grid.png (2x3 grid) */
  gridCell: [number, number];
}

export const OVERVIEW_LOGO_ANCHORS: OverviewLogoAnchor[] = [
  {
    id: 'python',
    label: 'Python',
    side: 'left',
    shape: 'rounded-square',
    cx: 0.3134,
    cy: 0.4061,
    widthNorm: 0.118,
    heightNorm: 0.2098,
    baseTiltDeg: -16,
    driftYNorm: 0.013,
    driftXNorm: 0.0038,
    rotSwingDeg: 2.8,
    durationSec: 5.4,
    phaseDelaySec: 0,
    gridCell: [0, 0],
  },
  {
    id: 'power',
    label: 'Power symbol',
    side: 'left',
    shape: 'rounded-square',
    cx: 0.174,
    cy: 0.625,
    widthNorm: 0.106,
    heightNorm: 0.188,
    baseTiltDeg: 18,
    driftYNorm: 0.012,
    driftXNorm: 0.0042,
    rotSwingDeg: 3.0,
    durationSec: 6.4,
    phaseDelaySec: -1.7,
    gridCell: [1, 2],
  },
  {
    id: 'jupyter',
    label: 'Jupyter',
    side: 'left',
    shape: 'rounded-square',
    cx: 0.305,
    cy: 0.808,
    widthNorm: 0.08,
    heightNorm: 0.142,
    baseTiltDeg: -5,
    driftYNorm: 0.014,
    driftXNorm: 0.0034,
    rotSwingDeg: 2.5,
    durationSec: 4.9,
    phaseDelaySec: -2.9,
    gridCell: [1, 1],
  },
  {
    id: 'tensorflow',
    label: 'TensorFlow',
    side: 'right',
    shape: 'circle',
    cx: 0.684,
    cy: 0.335,
    widthNorm: 0.114,
    heightNorm: 0.2027,
    baseTiltDeg: -3,
    driftYNorm: 0.0125,
    driftXNorm: 0.0038,
    rotSwingDeg: 2.4,
    durationSec: 6.1,
    phaseDelaySec: -1.1,
    gridCell: [0, 1],
  },
  {
    id: 'vscode',
    label: 'Visual Studio Code',
    side: 'right',
    shape: 'rounded-square',
    cx: 0.8384,
    cy: 0.4623,
    widthNorm: 0.084,
    heightNorm: 0.149,
    baseTiltDeg: 8,
    driftYNorm: 0.0115,
    driftXNorm: 0.0034,
    rotSwingDeg: 3.0,
    durationSec: 5.2,
    phaseDelaySec: -3.4,
    gridCell: [0, 2],
  },
  {
    id: 'github',
    label: 'GitHub',
    side: 'right',
    shape: 'rounded-square',
    cx: 0.742,
    cy: 0.736,
    widthNorm: 0.107,
    heightNorm: 0.1902,
    baseTiltDeg: -12,
    driftYNorm: 0.013,
    driftXNorm: 0.004,
    rotSwingDeg: 2.8,
    durationSec: 6.9,
    phaseDelaySec: -4.2,
    gridCell: [1, 0],
  },
];
