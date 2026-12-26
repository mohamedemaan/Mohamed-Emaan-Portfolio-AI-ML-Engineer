import * as THREE from 'three';
import { EARTH_VISUAL_CONFIG, latLonToLocalUnitVector } from '../earth/earthConfig';
import { createSeededRandom, UNIVERSE_MASTER_SEED } from '../universe/prng';
import { INDIA_PATCH_BOUNDS } from './indiaConfig';

/**
 * Strategy B — Lightweight localized India detail enhancement mounted directly
 * on the existing Earth globe (zero external downloads, zero second Earth).
 *
 * Generates:
 * 1. A curved spherical patch geometry aligned precisely to Earth's sphere UVs
 *    across 58°E..102°E, 2°N..38°N.
 * 2. A crisp deterministic procedural night-lights texture inspired by scene10.jpg:
 *    deep midnight-navy landmass, near-black Arabian Sea / Bay of Bengal,
 *    golden-amber urban hubs, highway filament network, and smaller settlements.
 *
 * Note: Coastlines and lights are stylized procedural approximations, not
 * authoritative political boundaries or satellite imagery.
 */

type LonLat = readonly [number, number];

function lonToU(lon: number): number {
  return (lon - INDIA_PATCH_BOUNDS.minLon) / (INDIA_PATCH_BOUNDS.maxLon - INDIA_PATCH_BOUNDS.minLon);
}

function latToV(lat: number): number {
  return (lat - INDIA_PATCH_BOUNDS.minLat) / (INDIA_PATCH_BOUNDS.maxLat - INDIA_PATCH_BOUNDS.minLat);
}

function traceLonLat(
  ctx: CanvasRenderingContext2D,
  pts: readonly LonLat[],
  width: number,
  height: number
): void {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(lonToU(pts[0][0]) * width, (1 - latToV(pts[0][1])) * height);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(lonToU(pts[i][0]) * width, (1 - latToV(pts[i][1])) * height);
  }
  ctx.closePath();
}

// Refined stylized Indian subcontinent + Sri Lanka silhouette
const INDIA_MAINLAND: readonly LonLat[] = [
  [68.2, 23.6], [69.0, 22.8], [69.1, 22.2], [70.3, 22.8], [71.1, 24.4],
  [70.2, 25.4], [69.6, 26.8], [70.6, 28.1], [72.2, 29.8], [73.9, 31.0],
  [74.7, 32.6], [73.8, 34.4], [75.2, 35.8], [77.6, 35.4], [79.2, 33.4],
  [78.8, 31.2], [80.6, 29.8], [82.6, 28.1], [85.0, 26.9], [87.9, 26.8],
  [88.6, 27.6], [89.8, 26.9], [91.6, 27.8], [94.2, 28.8], [96.6, 28.0],
  [97.1, 26.5], [95.2, 25.4], [94.3, 23.5], [92.8, 22.0], [92.2, 23.8],
  [90.2, 25.1], [89.1, 22.6], [88.9, 21.7], [87.4, 21.4], [86.5, 20.1],
  [84.9, 19.1], [83.3, 17.7], [82.2, 16.5], [80.9, 15.8], [80.2, 13.4],
  [79.9, 11.4], [79.4, 10.2], [78.9, 9.2], [77.6, 8.1], [76.9, 8.5],
  [76.2, 9.9], [75.5, 11.8], [74.6, 13.9], [73.9, 15.6], [73.2, 17.3],
  [72.8, 19.1], [72.6, 21.1], [72.0, 21.7], [70.6, 20.7], [69.0, 22.0],
  [68.3, 23.0],
];

const SRI_LANKA: readonly LonLat[] = [
  [80.0, 9.7], [80.8, 9.2], [81.8, 7.8], [81.5, 6.4], [80.6, 5.9],
  [79.9, 6.8], [79.7, 8.4],
];

// Subtle neighboring landmasses (Pakistan, Afghanistan, Nepal/Tibet edge, Bangladesh, Myanmar edge)
const SURROUNDING_LAND: readonly LonLat[] = [
  [58.0, 25.4], [62.0, 25.2], [66.5, 25.2], [68.2, 23.6], [69.1, 22.2],
  [71.1, 24.4], [70.6, 28.1], [73.9, 31.0], [74.7, 32.6], [75.2, 35.8],
  [79.2, 33.4], [80.6, 29.8], [85.0, 26.9], [88.6, 27.6], [91.6, 27.8],
  [96.6, 28.0], [97.1, 26.5], [94.3, 23.5], [92.3, 20.8], [94.2, 17.8],
  [97.8, 15.5], [102.0, 14.0], [102.0, 38.0], [58.0, 38.0],
];

// Major Indian & neighboring city hubs [lon, lat, radiusPxScale, brightness]
const INDIA_HUBS: ReadonlyArray<[number, number, number, number]> = [
  [77.21, 28.61, 1.85, 1.0], // Delhi NCR
  [72.87, 19.07, 1.45, 0.95], // Mumbai
  [77.59, 12.97, 1.25, 0.92], // Bengaluru
  [80.27, 13.08, 1.15, 0.9], // Chennai
  [78.48, 17.38, 1.18, 0.88], // Hyderabad
  [88.36, 22.57, 1.32, 0.92], // Kolkata
  [72.57, 23.02, 1.1, 0.86], // Ahmedabad
  [73.85, 18.52, 0.95, 0.82], // Pune
  [75.78, 26.91, 0.95, 0.84], // Jaipur
  [80.94, 26.84, 1.02, 0.86], // Lucknow
  [80.33, 26.44, 0.9, 0.8], // Kanpur
  [85.13, 25.59, 0.9, 0.8], // Patna
  [79.08, 21.14, 0.86, 0.78], // Nagpur
  [75.85, 22.71, 0.84, 0.78], // Indore
  [72.83, 21.17, 0.88, 0.82], // Surat
  [76.95, 11.01, 0.82, 0.78], // Coimbatore
  [79.13, 10.78, 0.76, 0.8], // Thanjavur
  [78.68, 10.79, 0.74, 0.76], // Tiruchirappalli
  [78.11, 9.92, 0.78, 0.76], // Madurai
  [76.26, 9.93, 0.84, 0.8], // Kochi
  [83.21, 17.68, 0.8, 0.76], // Visakhapatnam
  [85.82, 20.29, 0.78, 0.74], // Bhubaneswar
  [91.73, 26.14, 0.76, 0.74], // Guwahati
  [74.87, 31.63, 0.82, 0.78], // Amritsar
  [76.77, 30.73, 0.82, 0.78], // Chandigarh
  [77.41, 23.25, 0.8, 0.76], // Bhopal
  [79.86, 6.92, 0.82, 0.78], // Colombo (Sri Lanka)
  [67.0, 24.86, 1.05, 0.84], // Karachi
  [74.35, 31.52, 0.95, 0.84], // Lahore
  [90.41, 23.81, 0.95, 0.82], // Dhaka
];

// Stylized golden highway/corridor connections between hub indices
const CORRIDOR_LINKS: ReadonlyArray<[number, number]> = [
  [0, 8], [8, 6], [6, 14], [14, 1], [1, 7], [7, 4], [4, 2], [2, 3],
  [3, 16], [16, 17], [17, 18], [16, 15], [15, 19], [18, 19],
  [0, 9], [9, 10], [10, 11], [11, 5], [5, 21], [21, 20], [20, 3],
  [0, 12], [12, 4], [12, 13], [13, 6], [13, 25], [25, 0],
  [0, 24], [24, 23], [5, 22], [5, 29], [1, 12], [2, 15], [4, 20],
  [18, 26], [23, 28], [27, 6],
];

export function createIndiaPatchGeometry(
  lonSegments = 36,
  latSegments = 30
): THREE.BufferGeometry {
  const { minLon, maxLon, minLat, maxLat, radiusFactor } = INDIA_PATCH_BOUNDS;
  const r = EARTH_VISUAL_CONFIG.radius * radiusFactor;

  const vertCount = (lonSegments + 1) * (latSegments + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];
  const tmp = new THREE.Vector3();

  let vIdx = 0;
  for (let j = 0; j <= latSegments; j++) {
    const v = j / latSegments;
    const lat = minLat + (maxLat - minLat) * v;
    for (let i = 0; i <= lonSegments; i++) {
      const u = i / lonSegments;
      const lon = minLon + (maxLon - minLon) * u;
      latLonToLocalUnitVector(lat, lon, tmp);

      const i3 = vIdx * 3;
      positions[i3] = tmp.x * r;
      positions[i3 + 1] = tmp.y * r;
      positions[i3 + 2] = tmp.z * r;

      const i2 = vIdx * 2;
      uvs[i2] = u;
      uvs[i2 + 1] = v;
      vIdx++;
    }
  }

  const row = lonSegments + 1;
  for (let j = 0; j < latSegments; j++) {
    for (let i = 0; i < lonSegments; i++) {
      const a = j * row + i;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createIndiaNightTexture(size = 512): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 10101);

  // Near-black midnight Arabian Sea / Bay of Bengal / Indian Ocean
  ctx.fillStyle = '#03060E';
  ctx.fillRect(0, 0, size, size);

  // Subtle surrounding landmasses (darker slate-navy so India stands out cleanly)
  traceLonLat(ctx, SURROUNDING_LAND, size, size);
  ctx.fillStyle = '#0C1226';
  ctx.fill();

  // Deep midnight-navy Indian landmass matching scene10.jpg
  ctx.save();
  traceLonLat(ctx, INDIA_MAINLAND, size, size);
  ctx.fillStyle = '#141D3D';
  ctx.fill();
  ctx.clip();

  // Organic deep-indigo night-terrain shading variation
  for (let i = 0; i < 160; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = size * (0.02 + rng() * 0.06);
    ctx.fillStyle = rng() > 0.5 ? 'rgba(36, 52, 102, 0.28)' : 'rgba(10, 14, 30, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dense fine golden settlement specks distributed strictly inside India
  for (let i = 0; i < 680; i++) {
    const lon = 68.5 + rng() * 27.5;
    const lat = 8.2 + rng() * 26.8;
    const px = lonToU(lon) * size;
    const py = (1 - latToV(lat)) * size;
    const r = 0.45 + Math.pow(rng(), 2.2) * (size * 0.0042);
    const alpha = 0.25 + rng() * 0.65;
    ctx.fillStyle =
      rng() > 0.38
        ? `rgba(255, 224, 152, ${alpha.toFixed(3)})`
        : `rgba(255, 178, 86, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Sri Lanka midnight fill + specks
  ctx.save();
  traceLonLat(ctx, SRI_LANKA, size, size);
  ctx.fillStyle = '#141D3D';
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 28; i++) {
    const px = lonToU(79.8 + rng() * 2.0) * size;
    const py = (1 - latToV(6.0 + rng() * 3.6)) * size;
    ctx.fillStyle = 'rgba(255, 214, 132, 0.68)';
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + rng() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Delicate golden coastline glow outlining the Indian peninsula
  traceLonLat(ctx, INDIA_MAINLAND, size, size);
  ctx.strokeStyle = 'rgba(255, 200, 108, 0.32)';
  ctx.lineWidth = Math.max(1.0, size * 0.0024);
  ctx.stroke();

  traceLonLat(ctx, SRI_LANKA, size, size);
  ctx.strokeStyle = 'rgba(255, 200, 108, 0.28)';
  ctx.lineWidth = Math.max(0.8, size * 0.002);
  ctx.stroke();

  // Glowing golden highway filaments connecting major urban centers
  ctx.lineCap = 'round';
  for (const [a, b] of CORRIDOR_LINKS) {
    const hA = INDIA_HUBS[a];
    const hB = INDIA_HUBS[b];
    const ax = lonToU(hA[0]) * size;
    const ay = (1 - latToV(hA[1])) * size;
    const bx = lonToU(hB[0]) * size;
    const by = (1 - latToV(hB[1])) * size;
    const mx = (ax + bx) * 0.5 + (rng() - 0.5) * size * 0.025;
    const my = (ay + by) * 0.5 + (rng() - 0.5) * size * 0.025;

    ctx.strokeStyle = 'rgba(255, 196, 98, 0.22)';
    ctx.lineWidth = Math.max(1.1, size * 0.003);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 236, 178, 0.36)';
    ctx.lineWidth = Math.max(0.5, size * 0.0012);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
  }

  // Luminous golden-amber city hubs with soft starburst glow
  for (const [lon, lat, scale, bright] of INDIA_HUBS) {
    const cx = lonToU(lon) * size;
    const cy = (1 - latToV(lat)) * size;
    const rOuter = size * 0.022 * scale;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rOuter);
    grad.addColorStop(0.0, `rgba(255, 250, 224, ${(0.95 * bright).toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(255, 206, 108, ${(0.62 * bright).toFixed(3)})`);
    grad.addColorStop(0.65, `rgba(232, 146, 48, ${(0.18 * bright).toFixed(3)})`);
    grad.addColorStop(1.0, 'rgba(232, 146, 48, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
