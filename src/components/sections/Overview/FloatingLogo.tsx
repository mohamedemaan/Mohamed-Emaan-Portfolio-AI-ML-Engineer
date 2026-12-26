import { CSSProperties } from 'react';
import { OverviewLogoAnchor } from './logoAnchors';
import { OVERVIEW_MOTION_CONFIG } from './motionConfig';

export interface FloatingLogoProps {
  anchor: OverviewLogoAnchor;
  src: string;
  isVisible: boolean;
  reducedMotion: boolean;
}

export function FloatingLogo({
  anchor,
  src,
  isVisible,
  reducedMotion,
}: FloatingLogoProps) {
  const rotA = anchor.baseTiltDeg - anchor.rotSwingDeg * 0.5;
  const rotB = anchor.baseTiltDeg + anchor.rotSwingDeg * 0.5;

  const wrapperStyle: CSSProperties = {
    left: `${(anchor.cx - anchor.widthNorm * 0.5) * 100}%`,
    top: `${(anchor.cy - anchor.heightNorm * 0.5) * 100}%`,
    width: `${anchor.widthNorm * 100}%`,
    height: `${anchor.heightNorm * 100}%`,
  };

  const moverStyle = {
    '--rot-a': `${rotA}deg`,
    '--rot-b': `${rotB}deg`,
    '--drift-x': `${(anchor.driftXNorm * 100).toFixed(3)}cqw`,
    '--drift-y': `${-(anchor.driftYNorm * 100).toFixed(3)}cqh`,
    '--scale-min': String(OVERVIEW_MOTION_CONFIG.scaleMin),
    '--scale-max': String(OVERVIEW_MOTION_CONFIG.scaleMax),
    '--float-duration': `${anchor.durationSec}s`,
    '--float-delay': `${anchor.phaseDelaySec}s`,
    transform: reducedMotion
      ? `rotate(${anchor.baseTiltDeg}deg) scale(1)`
      : undefined,
  } as CSSProperties;

  return (
    <div
      data-overview-logo={anchor.id}
      style={wrapperStyle}
      className="overview__logo-anchor"
    >
      <div
        style={moverStyle}
        className={`overview__logo-mover ${
          !reducedMotion && isVisible ? 'is-floating' : 'is-paused'
        }`}
      >
        <img
          src={src}
          alt={`${anchor.label} logo`}
          draggable={false}
          decoding="async"
          className="overview__logo-img"
        />
      </div>
    </div>
  );
}
