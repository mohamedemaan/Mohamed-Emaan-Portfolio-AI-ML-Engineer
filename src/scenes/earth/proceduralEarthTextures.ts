import * as THREE from 'three';
import { createSeededRandom, UNIVERSE_MASTER_SEED } from '../universe/prng';

/**
 * Deterministic procedural equirectangular Earth texture generator (ZERO external
 * downloads, compact resolution tuned for 8 GB laptops).
 *
 * Produces three synchronized maps matching Three.js SphereGeometry UVs:
 * - `dayMap`   : Deep ocean gradient, coastal turquoise shelves, simplified
 *                procedural continents (Africa, Arabia, Eurasia, India, SE Asia,
 *                East Asia, Australia, Americas, polar ice) + organic terrain noise.
 * - `nightMap` : Warm golden city-light clusters & coastal illumination concentrated
 *                over Europe, Arabia, India, East/SE Asia, and global hubs.
 * - `cloudMap` : Separate soft swirling atmospheric cloud bands & alpha mask.
 *
 * Note: Continent outlines are stylized procedural approximations for cinematic
 * rendering, not authoritative political boundaries or satellite imagery.
 */

export interface ProceduralEarthTextureSet {
  dayMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  dispose: () => void;
}

type LonLatPoint = readonly [number, number];

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function tracePolygon(
  ctx: CanvasRenderingContext2D,
  points: readonly LonLatPoint[],
  width: number,
  height: number
): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(lonToX(points[0][0], width), latToY(points[0][1], height));
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(lonToX(points[i][0], width), latToY(points[i][1], height));
  }
  ctx.closePath();
}

// Simplified stylized continent polygons in [lonDeg, latDeg]
const CONTINENTS: ReadonlyArray<{
  points: readonly LonLatPoint[];
  kind: 'desert' | 'temperate' | 'tropical' | 'tundra' | 'india' | 'ice';
}> = [
  // North America
  {
    kind: 'temperate',
    points: [
      [-168, 66], [-140, 70], [-115, 72], [-88, 70], [-65, 62], [-55, 50],
      [-68, 44], [-75, 36], [-81, 25], [-90, 29], [-97, 26], [-96, 18],
      [-84, 10], [-78, 8], [-86, 14], [-96, 15], [-106, 22], [-114, 30],
      [-123, 38], [-125, 49], [-140, 60], [-162, 56],
    ],
  },
  // Greenland
  {
    kind: 'ice',
    points: [
      [-52, 60], [-42, 62], [-22, 70], [-18, 80], [-42, 83], [-68, 78], [-58, 68],
    ],
  },
  // South America
  {
    kind: 'tropical',
    points: [
      [-78, 9], [-62, 10], [-50, 1], [-36, -6], [-38, -16], [-48, -28],
      [-58, -38], [-68, -54], [-74, -50], [-72, -32], [-71, -18], [-81, -4],
    ],
  },
  // Africa
  {
    kind: 'desert',
    points: [
      [-17, 15], [-15, 28], [-6, 35], [10, 37], [25, 32], [33, 31],
      [42, 12], [51, 11], [41, -2], [40, -14], [32, -26], [24, -34],
      [18, -34], [14, -22], [11, -6], [8, 4], [-5, 5], [-13, 8],
    ],
  },
  // Europe
  {
    kind: 'temperate',
    points: [
      [-9, 37], [-9, 43], [-2, 48], [6, 52], [10, 56], [5, 62], [18, 70],
      [32, 68], [44, 65], [46, 50], [38, 46], [29, 41], [22, 37], [16, 40],
      [12, 44], [4, 43], [-2, 36],
    ],
  },
  // Arabian Peninsula
  {
    kind: 'desert',
    points: [
      [35, 30], [42, 31], [48, 29], [56, 25], [59, 22], [53, 16],
      [44, 13], [41, 16], [38, 22],
    ],
  },
  // Eurasia (broad main landmass curving around India)
  {
    kind: 'temperate',
    points: [
      [28, 41], [42, 44], [46, 50], [44, 65], [68, 72], [105, 74],
      [142, 71], [174, 66], [162, 56], [142, 52], [136, 44], [128, 36],
      [121, 32], [122, 24], [114, 22], [108, 16], [104, 10], [100, 14],
      [96, 17], [92, 22], [89, 22], [80, 29], [72, 29], [66, 25],
      [58, 26], [48, 30], [36, 36],
    ],
  },
  // Indian Subcontinent (explicit recognizable peninsula for Scenes 08-09)
  {
    kind: 'india',
    points: [
      [68, 24], [72, 31], [77, 35], [82, 30], [88, 27], [94, 28],
      [97, 25], [92, 21], [89, 22], [86, 20], [82, 16], [80, 13],
      [79.5, 9.5], [77.5, 8.1], [76.2, 9.8], [74.6, 14.5], [72.9, 19.0],
      [72.6, 21.8], [70.2, 20.8], [68.9, 22.8],
    ],
  },
  // Sri Lanka
  {
    kind: 'tropical',
    points: [
      [79.8, 9.6], [81.2, 8.6], [81.7, 7.0], [80.6, 6.0], [79.8, 7.1],
    ],
  },
  // Malay Peninsula & SE Asia islands (Stylized Sumatra, Java, Borneo, Sulawesi, Philippines)
  {
    kind: 'tropical',
    points: [
      [98.5, 11.5], [101, 13], [103.5, 10], [104, 1.5], [102, 2], [99.5, 7],
    ],
  },
  {
    kind: 'tropical',
    points: [
      [95.5, 5.2], [100, 3], [104, -1.5], [105.5, -5.8], [102, -4], [97, 1.5],
    ],
  },
  {
    kind: 'tropical',
    points: [
      [106, -6], [114.5, -8.3], [114, -7], [106.5, -5.5],
    ],
  },
  {
    kind: 'tropical',
    points: [
      [109, 2], [115, 6], [118.5, 2], [116, -3.5], [111, -3], [108.5, 0],
    ],
  },
  {
    kind: 'tropical',
    points: [
      [120, 18.5], [122.5, 16], [126, 7.5], [123, 6.5], [120, 13],
    ],
  },
  // Japan
  {
    kind: 'temperate',
    points: [
      [130, 31], [134, 34], [140, 36], [144, 44], [141, 45], [136, 37], [131, 33],
    ],
  },
  // Australia
  {
    kind: 'desert',
    points: [
      [114, -22], [122, -17], [136, -12], [142, -11], [150, -21], [153, -28],
      [149, -37], [140, -38], [132, -32], [122, -34], [114, -32],
    ],
  },
  // Antarctica
  {
    kind: 'ice',
    points: [
      [-180, -72], [-120, -74], [-60, -68], [0, -71], [60, -69],
      [120, -67], [180, -72], [180, -90], [-180, -90],
    ],
  },
];

// City light hubs [lonDeg, latDeg, spreadLon, spreadLat, density, intensity]
const CITY_HUBS: ReadonlyArray<[number, number, number, number, number, number]> = [
  // India — dense northern Indo-Gangetic plain, western & southern coastal hubs, Thanjavur/TN
  [77.2, 28.6, 5.5, 2.2, 75, 1.0], // Delhi / North India
  [82.5, 26.2, 5.0, 2.0, 58, 0.92], // UP / Bihar
  [88.4, 22.6, 2.8, 2.2, 34, 0.85], // Kolkata / Bengal
  [72.9, 19.1, 2.2, 3.0, 36, 0.88], // Mumbai / Gujarat
  [78.5, 17.4, 3.0, 2.4, 30, 0.8], // Hyderabad / Deccan
  [77.6, 13.0, 2.8, 2.2, 34, 0.86], // Bengaluru
  [80.2, 13.1, 1.4, 1.8, 28, 0.92], // Chennai / TN coast
  [79.1, 10.8, 1.8, 1.6, 26, 0.9], // Thanjavur / Central-South TN
  [76.3, 10.0, 1.2, 2.0, 20, 0.78], // Kerala coast
  [73.2, 23.0, 2.8, 2.0, 28, 0.82], // Ahmedabad / Rajasthan
  // Arabia, Persian Gulf, Nile
  [55.3, 25.2, 3.5, 2.0, 28, 0.86],
  [46.7, 24.7, 3.8, 2.5, 22, 0.78],
  [31.2, 30.0, 2.2, 3.2, 36, 0.94],
  // Europe
  [4.0, 49.0, 11.0, 5.5, 95, 0.96],
  [12.5, 42.5, 5.0, 3.8, 42, 0.88],
  [29.0, 41.0, 4.0, 2.5, 30, 0.82],
  [37.6, 55.7, 4.5, 3.0, 34, 0.84],
  // East & Southeast Asia
  [116.4, 39.9, 6.0, 4.0, 62, 0.92],
  [121.5, 31.2, 5.5, 3.8, 66, 0.95],
  [113.3, 23.1, 4.0, 2.4, 48, 0.9],
  [139.7, 35.7, 4.0, 3.2, 46, 0.94],
  [127.0, 37.5, 2.2, 1.8, 26, 0.88],
  [100.5, 13.8, 3.0, 2.5, 24, 0.78],
  [103.8, 1.4, 2.4, 1.8, 24, 0.84],
  [107.0, -6.5, 4.0, 1.5, 28, 0.78],
  // Americas & others (visible during globe rotation)
  [-74.0, 40.7, 8.5, 4.5, 72, 0.92],
  [-87.6, 41.9, 7.0, 4.0, 50, 0.82],
  [-118.2, 34.1, 4.0, 4.5, 44, 0.86],
  [-46.6, -23.5, 4.5, 4.0, 34, 0.8],
];

function createCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

export function createProceduralEarthTextures(
  width = 1024,
  height = 512
): ProceduralEarthTextureSet | null {
  const dayCanvas = createCanvas(width, height);
  const nightCanvas = createCanvas(width, height);
  const cloudCanvas = createCanvas(width, height);
  if (!dayCanvas || !nightCanvas || !cloudCanvas) return null;

  const dayCtx = dayCanvas.getContext('2d');
  const nightCtx = nightCanvas.getContext('2d');
  const cloudCtx = cloudCanvas.getContext('2d');
  if (!dayCtx || !nightCtx || !cloudCtx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 31415);

  // ---------------------------------------------------------------------------
  // 1. Day surface: rich deep oceans, shallow coastal glow & continents
  // ---------------------------------------------------------------------------
  const oceanGrad = dayCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0.0, '#102C4F');
  oceanGrad.addColorStop(0.18, '#0D3B6E');
  oceanGrad.addColorStop(0.5, '#072A58');
  oceanGrad.addColorStop(0.82, '#0D3B6E');
  oceanGrad.addColorStop(1.0, '#102C4F');
  dayCtx.fillStyle = oceanGrad;
  dayCtx.fillRect(0, 0, width, height);

  // Subtle oceanic tonal variation
  dayCtx.globalAlpha = 0.22;
  for (let i = 0; i < 160; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const rx = 24 + rng() * 90;
    const ry = 10 + rng() * 38;
    dayCtx.fillStyle = rng() > 0.5 ? '#0F527E' : '#061B3A';
    dayCtx.beginPath();
    dayCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    dayCtx.fill();
  }
  dayCtx.globalAlpha = 1;

  // Shallow turquoise coastal shelves around continents (evokes scene9.jpg)
  dayCtx.lineJoin = 'round';
  for (const c of CONTINENTS) {
    if (c.kind === 'ice') continue;
    tracePolygon(dayCtx, c.points, width, height);
    dayCtx.strokeStyle = 'rgba(28, 128, 168, 0.36)';
    dayCtx.lineWidth = Math.max(4, width * 0.008);
    dayCtx.stroke();
    dayCtx.strokeStyle = 'rgba(56, 178, 198, 0.26)';
    dayCtx.lineWidth = Math.max(2, width * 0.0035);
    dayCtx.stroke();
  }

  // Continent base fills + clipped organic biome texture
  for (const c of CONTINENTS) {
    dayCtx.save();
    tracePolygon(dayCtx, c.points, width, height);
    dayCtx.clip();

    if (c.kind === 'ice') {
      dayCtx.fillStyle = '#DAE8F4';
    } else if (c.kind === 'desert') {
      dayCtx.fillStyle = '#8F7656';
    } else if (c.kind === 'india') {
      dayCtx.fillStyle = '#315C3E';
    } else if (c.kind === 'tropical') {
      dayCtx.fillStyle = '#245238';
    } else {
      dayCtx.fillStyle = '#2F553E';
    }
    dayCtx.fillRect(0, 0, width, height);

    // Organic terrain blotches inside each continent
    const blobCount = c.kind === 'india' ? 75 : c.kind === 'ice' ? 30 : 120;
    for (let i = 0; i < blobCount; i++) {
      const bx = rng() * width;
      const by = rng() * height;
      const r = 6 + rng() * (width * 0.025);
      dayCtx.globalAlpha = 0.26 + rng() * 0.28;
      if (c.kind === 'ice') {
        dayCtx.fillStyle = rng() > 0.5 ? '#EEF5FB' : '#B9CEDF';
      } else if (c.kind === 'desert') {
        dayCtx.fillStyle = rng() > 0.45 ? '#B69A72' : rng() > 0.5 ? '#5E533B' : '#3E5B3A';
      } else if (c.kind === 'india') {
        dayCtx.fillStyle = rng() > 0.42 ? '#4D7344' : rng() > 0.5 ? '#7E724C' : '#264631';
      } else {
        dayCtx.fillStyle = rng() > 0.42 ? '#476A47' : rng() > 0.5 ? '#8C7A58' : '#2B4A38';
      }
      dayCtx.beginPath();
      dayCtx.ellipse(bx, by, r * 1.4, r * 0.9, rng() * Math.PI, 0, Math.PI * 2);
      dayCtx.fill();
    }
    dayCtx.restore();
  }

  // Subtle Sahara & Arabian sunlit sand highlight + Himalayan snow ridge
  dayCtx.globalAlpha = 0.55;
  const saharaGrad = dayCtx.createRadialGradient(
    lonToX(12, width),
    latToY(23, height),
    4,
    lonToX(12, width),
    latToY(23, height),
    width * 0.1
  );
  saharaGrad.addColorStop(0, '#C5A77B');
  saharaGrad.addColorStop(1, 'rgba(197,167,123,0)');
  dayCtx.fillStyle = saharaGrad;
  dayCtx.fillRect(0, 0, width, height);

  const himalayaGrad = dayCtx.createRadialGradient(
    lonToX(86, width),
    latToY(31, height),
    2,
    lonToX(86, width),
    latToY(31, height),
    width * 0.055
  );
  himalayaGrad.addColorStop(0, '#D4D9DC');
  himalayaGrad.addColorStop(0.55, '#998C78');
  himalayaGrad.addColorStop(1, 'rgba(153,140,120,0)');
  dayCtx.fillStyle = himalayaGrad;
  dayCtx.fillRect(0, 0, width, height);
  dayCtx.globalAlpha = 1;

  // ---------------------------------------------------------------------------
  // 2. Night lights & golden coastal illumination (Scenes 07 & 09)
  // ---------------------------------------------------------------------------
  nightCtx.fillStyle = '#000000';
  nightCtx.fillRect(0, 0, width, height);

  // Delicate golden coastline sheen around Asia & India (matching scene9.jpg glow)
  nightCtx.save();
  for (const c of CONTINENTS) {
    if (c.kind === 'ice') continue;
    tracePolygon(nightCtx, c.points, width, height);
    nightCtx.strokeStyle = c.kind === 'india' ? 'rgba(255, 200, 92, 0.55)' : 'rgba(255, 184, 72, 0.22)';
    nightCtx.lineWidth = c.kind === 'india' ? 1.8 : 1.1;
    nightCtx.stroke();
  }
  nightCtx.restore();

  // Warm city-light point clusters
  for (const [lon, lat, sLon, sLat, count, intensity] of CITY_HUBS) {
    const cx = lonToX(lon, width);
    const cy = latToY(lat, height);
    const rx = (sLon / 360) * width;
    const ry = (sLat / 180) * height;

    // Subtle soft urban glow halo + crisp golden city pinpoints (avoid thick orange blobs)
    const halo = nightCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry) * 0.95);
    halo.addColorStop(0, `rgba(255, 224, 148, ${(0.22 * intensity).toFixed(3)})`);
    halo.addColorStop(0.55, `rgba(255, 178, 72, ${(0.08 * intensity).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255, 150, 48, 0)');
    nightCtx.fillStyle = halo;
    nightCtx.beginPath();
    nightCtx.ellipse(cx, cy, rx * 0.95, ry * 0.95, 0, 0, Math.PI * 2);
    nightCtx.fill();

    // Fine city specks
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const d = Math.pow(rng(), 1.5);
      const px = cx + Math.cos(a) * rx * d;
      const py = cy + Math.sin(a) * ry * d;
      const sz = 0.45 + rng() * 0.95;
      const alpha = (0.35 + rng() * 0.65) * intensity;
      nightCtx.fillStyle = rng() > 0.3
        ? `rgba(255, 236, 172, ${alpha.toFixed(3)})`
        : `rgba(255, 196, 102, ${alpha.toFixed(3)})`;
      nightCtx.beginPath();
      nightCtx.arc(px, py, sz, 0, Math.PI * 2);
      nightCtx.fill();
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Separate translucent cloud layer
  // ---------------------------------------------------------------------------
  cloudCtx.clearRect(0, 0, width, height);
  for (let i = 0; i < 420; i++) {
    const x = rng() * width;
    const y = height * 0.08 + rng() * height * 0.84;
    const w = 16 + rng() * (width * 0.095);
    const h = 4 + rng() * (height * 0.032);
    const alpha = 0.08 + rng() * 0.24;
    const angle = (rng() - 0.5) * 0.45;

    const grad = cloudCtx.createRadialGradient(x, y, 0, x, y, w * 0.55);
    grad.addColorStop(0, `rgba(248, 252, 255, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(226, 238, 252, ${(alpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(226, 238, 252, 0)');

    cloudCtx.save();
    cloudCtx.translate(x, y);
    cloudCtx.rotate(angle);
    cloudCtx.scale(1, Math.max(0.28, h / Math.max(1, w)));
    cloudCtx.fillStyle = grad;
    cloudCtx.beginPath();
    cloudCtx.arc(0, 0, w * 0.55, 0, Math.PI * 2);
    cloudCtx.fill();
    cloudCtx.restore();
  }

  // Soft organic wispy equatorial & mid-latitude cloud streaks (no flower petals)
  for (let s = 0; s < 140; s++) {
    const sx = rng() * width;
    const sy = height * 0.1 + rng() * height * 0.8;
    const w = 36 + rng() * (width * 0.14);
    const h = 4 + rng() * (height * 0.018);
    const grad = cloudCtx.createRadialGradient(0, 0, 0, 0, 0, w * 0.5);
    grad.addColorStop(0, `rgba(248, 252, 255, ${(0.06 + rng() * 0.14).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(226, 238, 252, 0)');
    cloudCtx.save();
    cloudCtx.translate(sx, sy);
    cloudCtx.rotate((rng() - 0.5) * 0.28);
    cloudCtx.scale(1, Math.max(0.18, h / Math.max(1, w)));
    cloudCtx.fillStyle = grad;
    cloudCtx.beginPath();
    cloudCtx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
    cloudCtx.fill();
    cloudCtx.restore();
  }

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  dayMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.wrapS = THREE.RepeatWrapping;
  dayMap.anisotropy = 4;
  dayMap.needsUpdate = true;

  const nightMap = new THREE.CanvasTexture(nightCanvas);
  nightMap.colorSpace = THREE.SRGBColorSpace;
  nightMap.wrapS = THREE.RepeatWrapping;
  nightMap.anisotropy = 4;
  nightMap.needsUpdate = true;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.needsUpdate = true;

  return {
    dayMap,
    nightMap,
    cloudMap,
    dispose: () => {
      dayMap.dispose();
      nightMap.dispose();
      cloudMap.dispose();
    },
  };
}
