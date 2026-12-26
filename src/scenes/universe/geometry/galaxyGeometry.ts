import * as THREE from 'three';
import {
  createSeededRandom,
  randGaussian,
  randRange,
  UNIVERSE_MASTER_SEED,
} from '../prng';
import { GALAXY_CONSTANTS } from '../qualityPresets';
import type { UniverseQualityConfig } from '../types';

export interface GalaxyGeometrySet {
  stars: THREE.BufferGeometry;
  core: THREE.BufferGeometry;
  dust: THREE.BufferGeometry;
  knots: THREE.BufferGeometry;
  dispose: () => void;
}

function attachAttributes(
  positions: Float32Array,
  colors: Float32Array,
  sizes: Float32Array,
  alphas: Float32Array,
  phases: Float32Array,
  radii: Float32Array
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a realistic 4-arm barred logarithmic spiral galaxy with:
 * - Warm-white to luminous sapphire-blue inner core bulge
 * - Distinct spiral arms + subtle inter-arm field scatter
 * - Blue, royal indigo, purple & violet interstellar dust clouds
 * - Ionized H-II star-forming emission knots tracing spiral ridges
 */
export function buildSpiralGalaxyGeometries(
  config: UniverseQualityConfig
): GalaxyGeometrySet {
  const {
    outerRadius,
    coreRadius,
    armCount,
    twistFactor,
    barLength,
    verticalThicknessCore,
    verticalThicknessDisk,
  } = GALAXY_CONSTANTS;

  // Color anchors aligned with reference scene2.jpg:
  // luminous warm-white/peach core -> dusty rose, pink, mauve & magenta-purple arms
  // with subtle outer blue-violet halo wisps.
  const coreHot = new THREE.Color('#FFF8F2');
  const corePeach = new THREE.Color('#FFD4C2');
  const innerRose = new THREE.Color('#E889AA');
  const midMauve = new THREE.Color('#C0649C');
  const armMagenta = new THREE.Color('#A23D86');
  const armPurple = new THREE.Color('#7B3A91');
  const outerVioletBlue = new THREE.Color('#8BA4F8');
  const deepDustPlum = new THREE.Color('#4A1942');
  const deepDustViolet = new THREE.Color('#581C87');
  const knotPink = new THREE.Color('#F472B6');
  const knotLilac = new THREE.Color('#C084FC');
  const knotIceBlue = new THREE.Color('#93C5FD');
  const workColor = new THREE.Color();

  // ---------------------------------------------------------------------------
  // 1. Main spiral galaxy star field
  // ---------------------------------------------------------------------------
  const starRng = createSeededRandom(UNIVERSE_MASTER_SEED + 1101);
  const starCount = config.galaxyStars;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  const sSize = new Float32Array(starCount);
  const sAlpha = new Float32Array(starCount);
  const sPhase = new Float32Array(starCount);
  const sRadius = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    // 12% loose outer halo / inter-arm scatter for natural astronomical realism
    const isHalo = starRng() < 0.12;
    const armIndex = i % armCount;
    const isPrimaryArm = armIndex % 2 === 0;

    const u = Math.pow(starRng(), isHalo ? 0.95 : 1.38);
    const radius = isHalo
      ? randRange(starRng, 0.8, outerRadius * 1.18)
      : 0.45 + u * (outerRadius - 0.45);

    const armBaseAngle = (armIndex / armCount) * Math.PI * 2;
    // Slight asymmetry between primary and secondary arms
    const twist =
      Math.log(1 + radius * 1.15) * twistFactor + (isPrimaryArm ? 0 : 0.12);

    // Gaussian scatter perpendicular to the spiral arm ridge
    const spreadScale = isHalo
      ? 1.9
      : (0.14 + (radius / outerRadius) * 0.42) * (isPrimaryArm ? 0.88 : 1.22);
    const angleScatter = randGaussian(starRng, 0, spreadScale);
    const radialJitter = randGaussian(starRng, 0, 0.16 + radius * 0.045);

    const finalR = Math.max(0.15, radius + radialJitter);
    const theta = armBaseAngle + twist + angleScatter;

    const heightFactor = Math.exp(-finalR / (coreRadius * 1.95));
    const sigmaY = isHalo
      ? 0.95 + (1 - finalR / outerRadius) * 0.9
      : verticalThicknessDisk + heightFactor * verticalThicknessCore * 0.58;

    const i3 = i * 3;
    sPos[i3] = Math.cos(theta) * finalR;
    sPos[i3 + 1] = randGaussian(starRng, 0, sigmaY);
    sPos[i3 + 2] = Math.sin(theta) * finalR;

    const normR = Math.min(1, finalR / outerRadius);
    if (normR < 0.22) {
      workColor.copy(coreHot).lerp(corePeach, normR / 0.22);
    } else if (normR < 0.54) {
      const t = (normR - 0.22) / 0.32;
      workColor.copy(corePeach).lerp(isPrimaryArm ? innerRose : midMauve, t);
    } else if (normR < 0.82) {
      const t = (normR - 0.54) / 0.28;
      workColor
        .copy(isPrimaryArm ? midMauve : armMagenta)
        .lerp(starRng() > 0.38 ? armPurple : armMagenta, t * 0.9);
    } else {
      const t = (normR - 0.82) / 0.18;
      workColor
        .copy(armPurple)
        .lerp(starRng() > 0.55 ? outerVioletBlue : knotLilac, t * 0.72);
    }

    const colorJitter = randRange(starRng, 0.86, 1.14);
    sCol[i3] = Math.min(1, workColor.r * colorJitter);
    sCol[i3 + 1] = Math.min(1, workColor.g * colorJitter);
    sCol[i3 + 2] = Math.min(1, workColor.b * colorJitter);

    const sizePow = Math.pow(starRng(), 2.35);
    sSize[i] = (isHalo ? 0.55 : 0.72) + sizePow * (normR < 0.3 ? 2.6 : 2.1);
    sAlpha[i] =
      (isHalo ? randRange(starRng, 0.16, 0.45) : randRange(starRng, 0.34, 0.92)) *
      (1.0 - normR * 0.32);
    sPhase[i] = starRng() * 10.0;
    sRadius[i] = finalR;
  }

  const stars = attachAttributes(sPos, sCol, sSize, sAlpha, sPhase, sRadius);

  // ---------------------------------------------------------------------------
  // 2. Dense luminous galactic core & subtle barred bulge
  // ---------------------------------------------------------------------------
  const coreRng = createSeededRandom(UNIVERSE_MASTER_SEED + 2202);
  const coreCount = config.coreStars;
  const cPos = new Float32Array(coreCount * 3);
  const cCol = new Float32Array(coreCount * 3);
  const cSize = new Float32Array(coreCount);
  const cAlpha = new Float32Array(coreCount);
  const cPhase = new Float32Array(coreCount);
  const cRadius = new Float32Array(coreCount);

  const barCos = Math.cos(0.45);
  const barSin = Math.sin(0.45);

  for (let i = 0; i < coreCount; i++) {
    const isBar = coreRng() < 0.38;
    let x: number;
    let y: number;
    let z: number;

    if (isBar) {
      const bx = randGaussian(coreRng, 0, barLength * 0.58);
      const bz = randGaussian(coreRng, 0, barLength * 0.22);
      x = bx * barCos - bz * barSin;
      z = bx * barSin + bz * barCos;
      y = randGaussian(coreRng, 0, verticalThicknessCore * 0.32);
    } else {
      const r = Math.pow(coreRng(), 1.85) * coreRadius * 1.45;
      const theta = coreRng() * Math.PI * 2;
      x = Math.cos(theta) * r;
      z = Math.sin(theta) * r;
      y = randGaussian(coreRng, 0, verticalThicknessCore * (0.48 * Math.exp(-r * 0.42) + 0.14));
    }

    const r = Math.sqrt(x * x + z * z);
    const norm = Math.min(1, r / (coreRadius * 1.45));
    const i3 = i * 3;
    cPos[i3] = x;
    cPos[i3 + 1] = y;
    cPos[i3 + 2] = z;

    if (norm < 0.35) {
      workColor.copy(coreHot).lerp(corePeach, norm / 0.35);
    } else {
      workColor.copy(corePeach).lerp(innerRose, (norm - 0.35) / 0.65);
    }
    cCol[i3] = workColor.r;
    cCol[i3 + 1] = workColor.g;
    cCol[i3 + 2] = workColor.b;

    cSize[i] = 1.05 + Math.pow(coreRng(), 1.9) * 3.1 * (1 - norm * 0.4);
    cAlpha[i] = (0.45 + (1 - norm) * 0.48) * randRange(coreRng, 0.72, 1.0);
    cPhase[i] = coreRng() * 10.0;
    cRadius[i] = r;
  }

  const core = attachAttributes(cPos, cCol, cSize, cAlpha, cPhase, cRadius);

  // ---------------------------------------------------------------------------
  // 3. Soft cosmic dust cloud particles (blue, indigo, purple & violet)
  // ---------------------------------------------------------------------------
  const dustRng = createSeededRandom(UNIVERSE_MASTER_SEED + 3303);
  const dustCount = config.dustParticles;
  const dPos = new Float32Array(dustCount * 3);
  const dCol = new Float32Array(dustCount * 3);
  const dSize = new Float32Array(dustCount);
  const dAlpha = new Float32Array(dustCount);
  const dPhase = new Float32Array(dustCount);
  const dRadius = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const armIndex = i % armCount;
    const u = Math.pow(dustRng(), 0.92);
    const radius = 1.35 + u * (outerRadius * 1.02 - 1.35);
    const baseAngle = (armIndex / armCount) * Math.PI * 2;
    // Slight leading offset mimics dark/ionized interstellar dust lanes
    const twist = Math.log(1 + radius * 1.15) * twistFactor + 0.16;
    const spread = randGaussian(dustRng, 0, 0.24 + (radius / outerRadius) * 0.45);
    const theta = baseAngle + twist + spread;

    const i3 = i * 3;
    dPos[i3] = Math.cos(theta) * radius;
    dPos[i3 + 1] = randGaussian(dustRng, 0, 0.38 + (radius / outerRadius) * 0.35);
    dPos[i3 + 2] = Math.sin(theta) * radius;

    const mixT = dustRng();
    if (mixT < 0.4) {
      workColor.copy(deepDustPlum).lerp(armMagenta, dustRng() * 0.82);
    } else if (mixT < 0.78) {
      workColor.copy(deepDustViolet).lerp(armPurple, dustRng() * 0.8);
    } else {
      workColor.copy(midMauve).lerp(armMagenta, dustRng() * 0.72);
    }

    dCol[i3] = workColor.r;
    dCol[i3 + 1] = workColor.g;
    dCol[i3 + 2] = workColor.b;

    dSize[i] = randRange(dustRng, 4.2, 10.5);
    const radialFade = 1.0 - Math.min(1, radius / (outerRadius * 1.08)) * 0.45;
    dAlpha[i] = randRange(dustRng, 0.055, 0.14) * radialFade;
    dPhase[i] = dustRng() * 10.0;
    dRadius[i] = radius;
  }

  const dust = attachAttributes(dPos, dCol, dSize, dAlpha, dPhase, dRadius);

  // ---------------------------------------------------------------------------
  // 4. H-II star-forming ionized emission knots along outer spiral arms
  // ---------------------------------------------------------------------------
  const knotRng = createSeededRandom(UNIVERSE_MASTER_SEED + 4404);
  const knotCount = config.emissionKnots;
  const kPos = new Float32Array(knotCount * 3);
  const kCol = new Float32Array(knotCount * 3);
  const kSize = new Float32Array(knotCount);
  const kAlpha = new Float32Array(knotCount);
  const kPhase = new Float32Array(knotCount);
  const kRadius = new Float32Array(knotCount);

  for (let i = 0; i < knotCount; i++) {
    const armIndex = i % armCount;
    const radius = randRange(knotRng, 2.2, outerRadius * 0.88);
    const baseAngle = (armIndex / armCount) * Math.PI * 2;
    const twist = Math.log(1 + radius * 1.15) * twistFactor;
    const theta = baseAngle + twist + randGaussian(knotRng, 0, 0.14);

    const i3 = i * 3;
    kPos[i3] = Math.cos(theta) * radius;
    kPos[i3 + 1] = randGaussian(knotRng, 0, 0.22);
    kPos[i3 + 2] = Math.sin(theta) * radius;

    const knotRoll = knotRng();
    if (knotRoll < 0.52) {
      workColor.copy(innerRose).lerp(knotPink, knotRng() * 0.8);
    } else if (knotRoll < 0.82) {
      workColor.copy(armPurple).lerp(knotLilac, knotRng() * 0.75);
    } else {
      workColor.copy(outerVioletBlue).lerp(knotIceBlue, knotRng() * 0.55);
    }
    kCol[i3] = workColor.r;
    kCol[i3 + 1] = workColor.g;
    kCol[i3 + 2] = workColor.b;

    kSize[i] = randRange(knotRng, 2.6, 6.2);
    kAlpha[i] = randRange(knotRng, 0.16, 0.36);
    kPhase[i] = knotRng() * 10.0;
    kRadius[i] = radius;
  }

  const knots = attachAttributes(kPos, kCol, kSize, kAlpha, kPhase, kRadius);

  return {
    stars,
    core,
    dust,
    knots,
    dispose: () => {
      stars.dispose();
      core.dispose();
      dust.dispose();
      knots.dispose();
    },
  };
}
