import iconsGridUrl from '../../../../assets-work/portfolio reference images and videos/portfolio reference images & video/Neon 3D Developer Icons Grid.png';
import { OVERVIEW_LOGO_ANCHORS, OverviewLogoAnchor, OverviewLogoId } from './logoAnchors';

export type ExtractedLogoMap = Record<OverviewLogoId, string>;

let cachedLogosPromise: Promise<ExtractedLogoMap> | null = null;

interface SourceTileGeometry {
  cx: number;
  cy: number;
  halfW: number;
  halfH: number;
}

/**
 * Calibrated tile geometry in the 1536x1024 `Neon 3D Developer Icons Grid.png` sheet.
 * Coordinates hug the outer cyan 3D bezel rim to eliminate the surrounding dark blur halo.
 */
const SOURCE_TILE_GEOMETRY: Record<OverviewLogoId, SourceTileGeometry> = {
  python: { cx: 294.5, cy: 261.5, halfW: 171.5, halfH: 174.5 },
  tensorflow: { cx: 765, cy: 267.5, halfW: 181, halfH: 181 },
  vscode: { cx: 1235, cy: 260, halfW: 175.5, halfH: 175.5 },
  github: { cx: 296, cy: 702.5, halfW: 178, halfH: 179.5 },
  jupyter: { cx: 763.5, cy: 703, halfW: 177.5, halfH: 179.5 },
  power: { cx: 1232.5, cy: 702, halfW: 177.5, halfH: 180 },
};

function roundedBoxSdf(
  x: number,
  y: number,
  halfW: number,
  halfH: number,
  radius: number
): number {
  const qx = Math.abs(x) - (halfW - radius);
  const qy = Math.abs(y) - (halfH - radius);
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - radius;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load logo source: ${src}`));
    img.src = src;
  });
}

function extractSingleTile(
  fullData: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  anchor: OverviewLogoAnchor
): string {
  const scaleX = srcW / 1536;
  const scaleY = srcH / 1024;
  const geom = SOURCE_TILE_GEOMETRY[anchor.id];

  const cx = geom.cx * scaleX;
  const cy = geom.cy * scaleY;
  const halfW = geom.halfW * scaleX;
  const halfH = geom.halfH * scaleY;
  const cornerRadius =
    anchor.shape === 'circle'
      ? Math.min(halfW, halfH)
      : Math.min(halfW, halfH) * 0.34;

  const pad = 2;
  const outW = Math.ceil(halfW * 2 + pad * 2);
  const outH = Math.ceil(halfH * 2 + pad * 2);
  const cropX0 = Math.max(0, Math.round(cx - outW * 0.5));
  const cropY0 = Math.max(0, Math.round(cy - outH * 0.5));
  const copyW = Math.min(outW, srcW - cropX0);
  const copyH = Math.min(outH, srcH - cropY0);

  const out = document.createElement('canvas');
  out.width = copyW;
  out.height = copyH;
  const oCtx = out.getContext('2d');
  if (!oCtx) return iconsGridUrl;

  const outImg = oCtx.createImageData(copyW, copyH);
  const cData = outImg.data;
  const localCx = cx - cropX0;
  const localCy = cy - cropY0;

  for (let y = 0; y < copyH; y++) {
    const srcRowOffset = (cropY0 + y) * srcW + cropX0;
    for (let x = 0; x < copyW; x++) {
      const sIdx = (srcRowOffset + x) * 4;
      const dIdx = (y * copyW + x) * 4;
      const dx = x - localCx;
      const dy = y - localCy;
      const sdf =
        anchor.shape === 'circle'
          ? Math.hypot(dx / halfW, dy / halfH) * Math.min(halfW, halfH) -
            Math.min(halfW, halfH)
          : roundedBoxSdf(dx, dy, halfW, halfH, cornerRadius);

      const alpha = Math.max(0, Math.min(1, 0.5 - sdf / 2.0));
      cData[dIdx] = fullData[sIdx];
      cData[dIdx + 1] = fullData[sIdx + 1];
      cData[dIdx + 2] = fullData[sIdx + 2];
      cData[dIdx + 3] = Math.round(alpha * 255);
    }
  }

  oCtx.putImageData(outImg, 0, 0);
  return out.toDataURL('image/png');
}

export async function getExtractedOverviewLogos(): Promise<ExtractedLogoMap> {
  if (cachedLogosPromise) return cachedLogosPromise;

  cachedLogosPromise = (async () => {
    const gridImg = await loadImage(iconsGridUrl);
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = gridImg.naturalWidth;
    srcCanvas.height = gridImg.naturalHeight;
    const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('2D canvas context unavailable for logo extraction');
    }
    ctx.drawImage(gridImg, 0, 0);
    // Single full-sheet readback avoids repeated GPU readback overhead and browser warnings
    const fullData = ctx.getImageData(
      0,
      0,
      srcCanvas.width,
      srcCanvas.height
    ).data;

    const map = {} as ExtractedLogoMap;
    for (const anchor of OVERVIEW_LOGO_ANCHORS) {
      map[anchor.id] = extractSingleTile(
        fullData,
        srcCanvas.width,
        srcCanvas.height,
        anchor
      );
    }
    return map;
  })();

  return cachedLogosPromise;
}
