import * as THREE from 'three';
import { EARTH_VISUAL_CONFIG, latLonToLocalUnitVector } from '../earth/earthConfig';
import { createSeededRandom, UNIVERSE_MASTER_SEED } from '../universe/prng';
import { TN_PATCH_BOUNDS } from './tamilNaduConfig';

/**
 * Lightweight curved spherical patch for Scene 11 — Tamil Nadu (reference: scene11.png).
 *
 * Crisp procedural night-lights rendering:
 * - Obsidian Bay of Bengal / Arabian Sea / Indian Ocean
 * - Subtle dark neighboring landmasses (Kerala, Karnataka, Andhra, northern Sri Lanka)
 * - Stylized Tamil Nadu outline with delicate glowing silver-warm edge
 * - High-density golden/warm-white settlement web & highway filaments
 * - Prominent cities (no text labels): Chennai, Coimbatore, Tiruppur, Erode,
 *   Salem, Vellore, Hosur, Trichy, Thanjavur, Neyveli, Madurai, Thoothukudi,
 *   Tirunelveli, Nagercoil / Kanyakumari.
 */

type LonLat = readonly [number, number];

function lonToU(lon: number): number {
  return (lon - TN_PATCH_BOUNDS.minLon) / (TN_PATCH_BOUNDS.maxLon - TN_PATCH_BOUNDS.minLon);
}

function latToV(lat: number): number {
  return (lat - TN_PATCH_BOUNDS.minLat) / (TN_PATCH_BOUNDS.maxLat - TN_PATCH_BOUNDS.minLat);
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

// Stylized Tamil Nadu silhouette matching scene11.png
const TAMIL_NADU_POLY: readonly LonLat[] = [
  [80.32, 13.52], [80.28, 13.06], [80.18, 12.6], [79.88, 12.05],
  [79.84, 11.4], [79.86, 10.78], [79.86, 10.3], [79.35, 10.32],
  [79.16, 9.95], [79.22, 9.28], [78.82, 9.18], [78.32, 8.95],
  [78.18, 8.72], [78.08, 8.38], [77.56, 8.08], [77.22, 8.3],
  [77.2, 8.85], [77.26, 9.48], [77.12, 9.92], [76.96, 10.32],
  [76.62, 10.82], [76.3, 11.18], [76.28, 11.55], [76.68, 11.72],
  [77.18, 11.78], [77.48, 12.12], [77.68, 12.68], [77.9, 12.82],
  [78.36, 12.78], [78.82, 12.92], [79.22, 13.18], [79.62, 13.28],
  [79.96, 13.56],
];

// Subtle neighboring land context (so TN sits naturally inside Southern India)
const NEIGHBORING_LAND: readonly LonLat[] = [
  [74.6, 14.4], [80.25, 14.4], [80.32, 13.52], [79.96, 13.56],
  [79.62, 13.28], [79.22, 13.18], [78.82, 12.92], [78.36, 12.78],
  [77.9, 12.82], [77.68, 12.68], [77.48, 12.12], [77.18, 11.78],
  [76.68, 11.72], [76.28, 11.55], [76.3, 11.18], [76.62, 10.82],
  [76.96, 10.32], [77.12, 9.92], [77.26, 9.48], [77.2, 8.85],
  [77.22, 8.3], [77.56, 8.08], [76.9, 8.45], [76.22, 9.94],
  [75.55, 11.82], [74.6, 13.9],
];

// Northern Sri Lanka peeking cleanly across the Palk Strait
const NORTH_SRI_LANKA: readonly LonLat[] = [
  [79.88, 9.8], [80.35, 9.65], [81.05, 8.9], [81.52, 7.65],
  [81.1, 7.2], [79.85, 7.2], [79.72, 8.55], [79.88, 9.4],
];

// Key TN & nearby urban hubs [lon, lat, glowScale, brightness, tint]
const TN_HUBS: ReadonlyArray<[number, number, number, number, 'warm' | 'white' | 'gold']> = [
  [80.27, 13.08, 2.35, 1.0, 'white'], // 0 Chennai (dominant NE hub)
  [79.13, 12.92, 0.92, 0.84, 'warm'], // 1 Vellore
  [77.83, 12.74, 0.88, 0.84, 'warm'], // 2 Hosur
  [78.15, 11.66, 1.12, 0.9, 'white'], // 3 Salem
  [77.72, 11.34, 0.96, 0.86, 'warm'], // 4 Erode
  [77.34, 11.11, 1.02, 0.88, 'warm'], // 5 Tiruppur
  [76.96, 11.01, 1.38, 0.95, 'white'], // 6 Coimbatore
  [78.7, 10.79, 1.18, 0.92, 'white'], // 7 Tiruchirappalli (Trichy)
  [79.14, 10.79, 1.05, 0.94, 'gold'], // 8 Thanjavur (next scene focal point)
  [79.48, 11.61, 0.9, 0.86, 'warm'], // 9 Neyveli
  [78.12, 9.93, 1.34, 0.95, 'white'], // 10 Madurai
  [78.13, 8.76, 0.86, 0.82, 'warm'], // 11 Thoothukudi
  [77.76, 8.71, 0.95, 0.86, 'white'], // 12 Tirunelveli
  [77.43, 8.18, 0.82, 0.8, 'warm'], // 13 Nagercoil / Kanyakumari
  [79.82, 11.94, 0.88, 0.84, 'warm'], // 14 Puducherry / Cuddalore
  [79.38, 10.96, 0.72, 0.78, 'gold'], // 15 Kumbakonam / Cauvery Delta
  [78.8, 10.38, 0.68, 0.72, 'warm'], // 16 Pudukkottai
  [77.98, 10.37, 0.78, 0.78, 'warm'], // 17 Dindigul
  [78.44, 12.23, 0.72, 0.72, 'warm'], // 18 Tiruvannamalai
];

// Delicate spiderweb highway filaments connecting TN urban hubs (matching scene11.png)
const TN_LINKS: ReadonlyArray<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
  [0, 14], [14, 9], [9, 15], [15, 8], [8, 7], [7, 17], [17, 10],
  [10, 11], [10, 12], [12, 11], [12, 13], [10, 6], [17, 5],
  [3, 7], [3, 18], [18, 1], [18, 14], [0, 18], [7, 16], [16, 10],
  [8, 16], [1, 3], [4, 7], [9, 7], [14, 1],
];

export function createTamilNaduPatchGeometry(
  lonSegments = 28,
  latSegments = 28
): THREE.BufferGeometry {
  const { minLon, maxLon, minLat, maxLat, radiusFactor } = TN_PATCH_BOUNDS;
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
      // CCW outward normal (EAST x NORTH = +OUT)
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

export function createTamilNaduNightTexture(size = 512): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 11111);

  // Ultra-dark obsidian sea background (Bay of Bengal right, Arabian Sea left)
  ctx.fillStyle = '#02050B';
  ctx.fillRect(0, 0, size, size);

  // Subtle neighboring land context (muted deep slate)
  traceLonLat(ctx, NEIGHBORING_LAND, size, size);
  ctx.fillStyle = '#060A16';
  ctx.fill();

  traceLonLat(ctx, NORTH_SRI_LANKA, size, size);
  ctx.fillStyle = '#070C1A';
  ctx.fill();

  // Main Tamil Nadu silhouette fill
  ctx.save();
  traceLonLat(ctx, TAMIL_NADU_POLY, size, size);
  ctx.fillStyle = '#0B1226';
  ctx.fill();
  ctx.clip();

  // Subtle Cauvery Delta atmospheric sheen around Thanjavur
  const deltaX = lonToU(79.14) * size;
  const deltaY = (1 - latToV(10.82)) * size;
  const deltaGrad = ctx.createRadialGradient(deltaX, deltaY, 2, deltaX, deltaY, size * 0.12);
  deltaGrad.addColorStop(0, 'rgba(24, 52, 68, 0.42)');
  deltaGrad.addColorStop(1, 'rgba(11, 18, 38, 0)');
  ctx.fillStyle = deltaGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle dark Western Ghats shadow belt along western edge
  const ghatsGrad = ctx.createLinearGradient(lonToU(76.2) * size, 0, lonToU(77.7) * size, 0);
  ghatsGrad.addColorStop(0, 'rgba(2, 4, 10, 0.55)');
  ghatsGrad.addColorStop(1, 'rgba(11, 18, 38, 0)');
  ctx.fillStyle = ghatsGrad;
  ctx.fillRect(0, 0, size, size);

  // Crisp fine golden/warm-white settlement specks across Tamil Nadu
  for (let i = 0; i < 560; i++) {
    const lon = 76.4 + rng() * 3.85;
    const lat = 8.15 + rng() * 5.25;
    const px = lonToU(lon) * size;
    const py = (1 - latToV(lat)) * size;
    const r = 0.45 + Math.pow(rng(), 2.4) * (size * 0.0038);
    const alpha = 0.24 + rng() * 0.68;
    const roll = rng();
    ctx.fillStyle =
      roll > 0.62
        ? `rgba(255, 245, 224, ${alpha.toFixed(3)})`
        : roll > 0.28
        ? `rgba(255, 214, 138, ${alpha.toFixed(3)})`
        : `rgba(255, 174, 88, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Delicate spiderweb highway filaments connecting Tamil Nadu hubs
  ctx.lineCap = 'round';
  for (const [a, b] of TN_LINKS) {
    const hA = TN_HUBS[a];
    const hB = TN_HUBS[b];
    const ax = lonToU(hA[0]) * size;
    const ay = (1 - latToV(hA[1])) * size;
    const bx = lonToU(hB[0]) * size;
    const by = (1 - latToV(hB[1])) * size;
    const mx = (ax + bx) * 0.5 + (rng() - 0.5) * size * 0.025;
    const my = (ay + by) * 0.5 + (rng() - 0.5) * size * 0.025;

    ctx.strokeStyle = 'rgba(255, 206, 128, 0.22)';
    ctx.lineWidth = Math.max(1.0, size * 0.0028);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 244, 214, 0.42)';
    ctx.lineWidth = Math.max(0.5, size * 0.0012);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
  }

  // Luminous crisp city hubs (matching scene11.png energy; zero text labels)
  for (const [lon, lat, scale, bright, tint] of TN_HUBS) {
    const cx = lonToU(lon) * size;
    const cy = (1 - latToV(lat)) * size;
    const rOuter = size * 0.024 * scale;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rOuter);
    if (tint === 'white') {
      grad.addColorStop(0.0, `rgba(255, 255, 250, ${(0.98 * bright).toFixed(3)})`);
      grad.addColorStop(0.24, `rgba(255, 224, 178, ${(0.64 * bright).toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(232, 162, 108, ${(0.16 * bright).toFixed(3)})`);
      grad.addColorStop(1.0, 'rgba(232, 162, 108, 0)');
    } else if (tint === 'gold') {
      grad.addColorStop(0.0, `rgba(255, 248, 214, ${(1.0 * bright).toFixed(3)})`);
      grad.addColorStop(0.3, `rgba(255, 198, 86, ${(0.72 * bright).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(218, 128, 32, ${(0.22 * bright).toFixed(3)})`);
      grad.addColorStop(1.0, 'rgba(218, 128, 32, 0)');
    } else {
      grad.addColorStop(0.0, `rgba(255, 244, 212, ${(0.92 * bright).toFixed(3)})`);
      grad.addColorStop(0.3, `rgba(255, 198, 104, ${(0.52 * bright).toFixed(3)})`);
      grad.addColorStop(1.0, 'rgba(232, 142, 48, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate silver-warm Tamil Nadu outline evoking scene11.png
  traceLonLat(ctx, TAMIL_NADU_POLY, size, size);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
  ctx.lineWidth = Math.max(1.0, size * 0.0022);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
