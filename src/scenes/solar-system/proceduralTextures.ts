import * as THREE from 'three';
import { createSeededRandom, UNIVERSE_MASTER_SEED } from '../universe/prng';
import type { PlanetConfig, PlanetRingConfig } from './planetConfig';

/**
 * Lightweight, zero-download procedural CanvasTexture generators for the Sun,
 * eight planets, and planetary ring systems.
 *
 * Uses compact resolutions (256x128 for smaller bodies, 512x256 for hero bodies)
 * so total GPU memory stays tiny on 8 GB laptops while delivering recognizable
 * astronomical detail (Jupiter bands, Earth oceans/clouds, Saturn rings, etc.).
 */

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * c);
  const g = Math.round(a[1] + (b[1] - a[1]) * c);
  const bl = Math.round(a[2] + (b[2] - a[2]) * c);
  return `rgb(${r},${g},${bl})`;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function createSunSurfaceTexture(): THREE.CanvasTexture | null {
  const canvas = makeCanvas(512, 256);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 4001);
  ctx.fillStyle = '#FFC83D';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft solar granulation cells & incandescent plasma flares
  for (let i = 0; i < 900; i++) {
    const x = rng() * canvas.width;
    const y = rng() * canvas.height;
    const r = 4 + rng() * 22;
    const roll = rng();
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (roll < 0.36) {
      grad.addColorStop(0, 'rgba(255, 252, 224, 0.55)');
      grad.addColorStop(1, 'rgba(255, 210, 80, 0)');
    } else if (roll < 0.72) {
      grad.addColorStop(0, 'rgba(255, 138, 22, 0.45)');
      grad.addColorStop(1, 'rgba(255, 138, 22, 0)');
    } else {
      grad.addColorStop(0, 'rgba(218, 72, 8, 0.36)');
      grad.addColorStop(1, 'rgba(218, 72, 8, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createPlanetTexture(
  planet: PlanetConfig,
  seedOffset: number
): THREE.CanvasTexture | null {
  const isHero =
    planet.id === 'earth' || planet.id === 'jupiter' || planet.id === 'saturn';
  const width = isHero ? 512 : 256;
  const height = isHero ? 256 : 128;
  const canvas = makeCanvas(width, height);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 5000 + seedOffset * 131);
  const base = parseHex(planet.baseColor);
  const secondary = parseHex(planet.secondaryColor);
  const accent = parseHex(planet.accentColor ?? planet.baseColor);

  ctx.fillStyle = planet.baseColor;
  ctx.fillRect(0, 0, width, height);

  if (planet.textureKind === 'banded') {
    const bandCount = planet.id === 'jupiter' ? 28 : 20;
    for (let i = 0; i < bandCount; i++) {
      const y = (i / bandCount) * height;
      const h = (height / bandCount) * (0.75 + rng() * 0.9);
      const t = rng();
      const color =
        t < 0.38
          ? mixRgb(base, accent, 0.45 + rng() * 0.45)
          : t < 0.78
          ? mixRgb(base, secondary, 0.35 + rng() * 0.55)
          : mixRgb(secondary, base, rng() * 0.3);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.65 + rng() * 0.3;
      ctx.fillRect(0, y, width, h);
    }

    // Subtle turbulent atmospheric streaks
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 65; i++) {
      const y = rng() * height;
      const x = rng() * width;
      const w = 30 + rng() * 110;
      const h = 1.5 + rng() * 4.5;
      ctx.fillStyle = rng() > 0.45 ? planet.accentColor ?? '#f5ead6' : planet.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle Great Red Spot on Jupiter
    if (planet.id === 'jupiter') {
      ctx.globalAlpha = 0.72;
      const spotX = width * 0.56;
      const spotY = height * 0.62;
      const spotGrad = ctx.createRadialGradient(spotX, spotY, 2, spotX, spotY, 26);
      spotGrad.addColorStop(0, '#C85A32');
      spotGrad.addColorStop(0.6, '#A3482B');
      spotGrad.addColorStop(1, 'rgba(163,72,43,0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.ellipse(spotX, spotY, 28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (planet.textureKind === 'earth') {
    // Rich deep ocean gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#1B4978');
    oceanGrad.addColorStop(0.18, '#134A8E');
    oceanGrad.addColorStop(0.5, '#0F3D7A');
    oceanGrad.addColorStop(0.82, '#134A8E');
    oceanGrad.addColorStop(1, '#1B4978');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    // Stylized continental landmasses (clustered organic blobs)
    const landClusters = [
      { cx: 0.24, cy: 0.36, rx: 0.08, ry: 0.14 },
      { cx: 0.31, cy: 0.64, rx: 0.06, ry: 0.14 },
      { cx: 0.56, cy: 0.34, rx: 0.14, ry: 0.12 },
      { cx: 0.55, cy: 0.58, rx: 0.08, ry: 0.14 },
      { cx: 0.72, cy: 0.36, rx: 0.12, ry: 0.14 },
      { cx: 0.82, cy: 0.68, rx: 0.07, ry: 0.08 },
    ];
    for (const c of landClusters) {
      for (let i = 0; i < 28; i++) {
        const px = (c.cx + (rng() - 0.5) * c.rx * 1.9) * width;
        const py = (c.cy + (rng() - 0.5) * c.ry * 1.9) * height;
        const r = 6 + rng() * 18;
        ctx.fillStyle =
          rng() > 0.34
            ? mixRgb(secondary, [74, 132, 74], rng() * 0.55)
            : mixRgb([168, 146, 104], [122, 114, 82], rng() * 0.6);
        ctx.globalAlpha = 0.72 + rng() * 0.22;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 1.25, r * 0.8, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Polar ice caps
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = '#E8F1FA';
    ctx.fillRect(0, 0, width, height * 0.075);
    ctx.fillRect(0, height * 0.925, width, height * 0.075);

    // Swirling cloud bands
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#F8FBFF';
    for (let i = 0; i < 90; i++) {
      const x = rng() * width;
      const y = height * 0.1 + rng() * height * 0.8;
      const w = 18 + rng() * 72;
      const h = 3 + rng() * 9;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.5, h * 0.5, (rng() - 0.5) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (planet.textureKind === 'mars') {
    for (let i = 0; i < 120; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const r = 4 + rng() * 20;
      ctx.fillStyle = rng() > 0.42 ? mixRgb(base, secondary, rng() * 0.85) : mixRgb(base, accent, rng() * 0.5);
      ctx.globalAlpha = 0.4 + rng() * 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.4, r * 0.85, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Faint polar frost
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#F2E7DC';
    ctx.fillRect(0, 0, width, height * 0.045);
    ctx.globalAlpha = 1;
  } else if (planet.textureKind === 'cloudy' || planet.textureKind === 'ice') {
    for (let i = 0; i < 20; i++) {
      const y = (i / 20) * height;
      const h = (height / 20) * (1.0 + rng() * 0.8);
      ctx.fillStyle = rng() > 0.45 ? mixRgb(base, accent, rng() * 0.5) : mixRgb(base, secondary, rng() * 0.55);
      ctx.globalAlpha = 0.45 + rng() * 0.3;
      ctx.fillRect(0, y, width, h);
    }
    for (let i = 0; i < 42; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const w = 24 + rng() * 88;
      const h = 3 + rng() * 8;
      ctx.fillStyle = planet.accentColor ?? planet.baseColor;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Rocky cratered body (Mercury)
    for (let i = 0; i < 110; i++) {
      const x = rng() * width;
      const y = rng() * height;
      const r = 2 + rng() * 10;
      ctx.fillStyle = mixRgb(base, secondary, 0.3 + rng() * 0.7);
      ctx.globalAlpha = 0.38 + rng() * 0.35;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createRingTexture(ring: PlanetRingConfig): THREE.CanvasTexture | null {
  const canvas = makeCanvas(256, 4);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cA = parseHex(ring.tint);
  const cB = parseHex(ring.secondaryTint);

  for (let x = 0; x < 256; x++) {
    const t = x / 255;
    // Radial edge fade so rings feather naturally at inner & outer edges
    const edgeFade = Math.min(1, t / 0.08) * Math.min(1, (1 - t) / 0.08);
    // Concentric ringlets
    const wave = 0.55 + 0.32 * Math.sin(t * 48) + 0.13 * Math.cos(t * 112);
    // Cassini division gap on Saturn
    const cassini =
      ring.hasCassiniGap && t > 0.58 && t < 0.67
        ? 0.08
        : ring.hasCassiniGap && t > 0.28 && t < 0.31
        ? 0.42
        : 1.0;

    const alpha = Math.max(0, Math.min(1, edgeFade * wave * cassini * ring.opacity));
    const mixVal = 0.5 + 0.5 * Math.sin(t * 24);
    const r = Math.round(cA[0] + (cB[0] - cA[0]) * mixVal);
    const g = Math.round(cA[1] + (cB[1] - cA[1]) * mixVal);
    const b = Math.round(cA[2] + (cB[2] - cA[2]) * mixVal);

    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
