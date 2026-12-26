import { useEffect, useState } from 'react';
import cleanBaseImg from '../../../../assets-work/portfolio reference images and videos/portfolio reference images & video/AI_ML Engineer in a Futuristic Grid.png';
import staticPosterImg from '../../../../assets-work/portfolio reference images and videos/portfolio reference images & video/1000467017-ezremove.png';
import { FloatingLogo } from './FloatingLogo';
import { OVERVIEW_LOGO_ANCHORS } from './logoAnchors';
import { ExtractedLogoMap, getExtractedOverviewLogos } from './logoExtractor';

export interface OverviewStageProps {
  isVisible: boolean;
  reducedMotion: boolean;
}

export function OverviewStage({ isVisible, reducedMotion }: OverviewStageProps) {
  const [logos, setLogos] = useState<ExtractedLogoMap | null>(null);
  const [extractionFailed, setExtractionFailed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let active = true;
    getExtractedOverviewLogos()
      .then((map) => {
        if (active) setLogos(map);
      })
      .catch(() => {
        if (active) setExtractionFailed(true);
      });
    return () => {
      active = false;
    };
  }, [reducedMotion]);

  if (reducedMotion || extractionFailed) {
    return (
      <>
        <img
          src={staticPosterImg}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="overview__ambient-bg"
        />
        <div data-overview-stage="static-fallback" className="overview__stage">
          <img
            src={staticPosterImg}
            alt="Mohamed Emaan A — AI / ML Engineer surrounded by Python, Power symbol, Jupyter, TensorFlow, VS Code, and GitHub"
            draggable={false}
            className="overview__bg"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <img
        src={cleanBaseImg}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        className="overview__ambient-bg"
      />
      <div data-overview-stage="zero-gravity" className="overview__stage">
        {/* Static clean base: original portrait, AI/ML ENGINEER typography, quotes, perspective grid & lighting */}
        <img
          src={cleanBaseImg}
          alt="Mohamed Emaan A — AI / ML Engineer"
          draggable={false}
          decoding="async"
          className="overview__bg"
        />

        {/* Six independent zero-gravity floating technology logos */}
        {logos &&
          OVERVIEW_LOGO_ANCHORS.map((anchor) => (
            <FloatingLogo
              key={anchor.id}
              anchor={anchor}
              src={logos[anchor.id]}
              isVisible={isVisible}
              reducedMotion={reducedMotion}
            />
          ))}
      </div>
    </>
  );
}
