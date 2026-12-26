import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createSeededRandom,
  randGaussian,
  randRange,
  UNIVERSE_MASTER_SEED,
} from '../prng';
import {
  CORE_HALO_FRAGMENT_SHADER,
  CORE_HALO_VERTEX_SHADER,
  GALAXY_DUST_FRAGMENT_SHADER,
  GALAXY_STAR_FRAGMENT_SHADER,
  GALAXY_STAR_VERTEX_SHADER,
} from '../shaders/galaxyShaders';
import {
  NEBULA_FRAGMENT_SHADER,
  NEBULA_VERTEX_SHADER,
} from '../shaders/nebulaShaders';
import type { UniverseActState, UniverseQualityConfig } from '../types';

interface GalaxyTravelProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

interface TravelNebulaSpec {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  seed: number;
  primary: string;
  secondary: string;
  accent: string;
}

/**
 * Layered diagonal magenta-purple nebula planes matching reference scene3.webp
 * (bottom-left to top-right galactic travel sweep).
 */
const TRAVEL_NEBULA_SPECS: readonly TravelNebulaSpec[] = [
  {
    position: [-2.0, -1.5, -42],
    rotation: [0.06, 0.08, 0.46],
    scale: [64, 34, 1],
    opacity: 0.42,
    seed: 21.3,
    primary: '#3B0764',
    secondary: '#9D174D',
    accent: '#F472B6',
  },
  {
    position: [3.5, 1.8, -32],
    rotation: [-0.04, -0.06, 0.48],
    scale: [48, 24, 1],
    opacity: 0.36,
    seed: 29.7,
    primary: '#4A044E',
    secondary: '#A21CAF',
    accent: '#FBCFE8',
  },
  {
    position: [-5.5, -3.2, -20],
    rotation: [0.05, 0.09, 0.44],
    scale: [36, 20, 1],
    opacity: 0.28,
    seed: 37.1,
    primary: '#581C87',
    secondary: '#BE185D',
    accent: '#E879F9',
  },
  {
    position: [1.5, 1.0, -10],
    rotation: [-0.03, 0.04, 0.5],
    scale: [30, 18, 1],
    opacity: 0.22,
    seed: 44.8,
    primary: '#2E1065',
    secondary: '#86198F',
    accent: '#F9A8D4',
  },
];

function buildTravelGeometries(config: UniverseQualityConfig) {
  const dustRng = createSeededRandom(UNIVERSE_MASTER_SEED + 8101);
  const starRng = createSeededRandom(UNIVERSE_MASTER_SEED + 9202);

  const deepPurple = new THREE.Color('#581C87');
  const magenta = new THREE.Color('#BE185D');
  const orchid = new THREE.Color('#C026D3');
  const softPink = new THREE.Color('#F472B6');
  const brightBlush = new THREE.Color('#FCE7F3');
  const coolBlue = new THREE.Color('#BFDBFE');
  const workColor = new THREE.Color();

  // Diagonal corridor direction (bottom-left -> top-right across XY, deep in -Z)
  const diagAngle = 0.46;
  const cosA = Math.cos(diagAngle);
  const sinA = Math.sin(diagAngle);

  // 1. Midground/background layered magenta dust stream
  const dustCount = config.travelDust;
  const dPos = new Float32Array(dustCount * 3);
  const dCol = new Float32Array(dustCount * 3);
  const dSize = new Float32Array(dustCount);
  const dAlpha = new Float32Array(dustCount);
  const dPhase = new Float32Array(dustCount);
  const dRadius = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const along = randRange(dustRng, -28, 28);
    const across = randGaussian(dustRng, 0, 3.8 + Math.abs(along) * 0.09);
    const z = randRange(dustRng, -52, 4);

    // Slight parallax offset so deeper clouds sweep slightly higher-right
    const depthShift = (-z / 52) * 2.5 - 1.2;
    const x = along * cosA - across * sinA + depthShift * 0.5;
    const y = along * sinA + across * cosA + depthShift * 0.25;

    const i3 = i * 3;
    dPos[i3] = x;
    dPos[i3 + 1] = y;
    dPos[i3 + 2] = z;

    const distFromSpine = Math.min(1, Math.abs(across) / 8.5);
    if (distFromSpine < 0.3) {
      workColor.copy(brightBlush).lerp(softPink, distFromSpine / 0.3);
    } else if (distFromSpine < 0.65) {
      workColor.copy(magenta).lerp(orchid, dustRng());
    } else {
      workColor.copy(deepPurple).lerp(orchid, dustRng() * 0.55);
    }

    dCol[i3] = workColor.r;
    dCol[i3 + 1] = workColor.g;
    dCol[i3 + 2] = workColor.b;

    dSize[i] = randRange(dustRng, 6.5, 16.0);
    dAlpha[i] = randRange(dustRng, 0.06, 0.16) * (1.0 - distFromSpine * 0.55);
    dPhase[i] = dustRng() * 10.0;
    dRadius[i] = Math.abs(across);
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
  dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAlpha, 1));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dPhase, 1));
  dustGeo.setAttribute('aRadius', new THREE.BufferAttribute(dRadius, 1));
  dustGeo.computeBoundingSphere();

  // 2. Foreground, midground, and background luminous corridor stars
  const starCount = config.travelStars;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  const sSize = new Float32Array(starCount);
  const sAlpha = new Float32Array(starCount);
  const sPhase = new THREE.BufferAttribute(new Float32Array(starCount), 1);
  const sRadius = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    const isSpine = starRng() < 0.62;
    const z = randRange(starRng, -58, 6);
    let x: number;
    let y: number;
    let distNorm: number;

    if (isSpine) {
      const along = randRange(starRng, -28, 28);
      const across = randGaussian(starRng, 0, 2.8 + Math.abs(along) * 0.07);
      x = along * cosA - across * sinA;
      y = along * sinA + across * cosA;
      distNorm = Math.min(1, Math.abs(across) / 6.5);
    } else {
      x = randRange(starRng, -28, 28);
      y = randRange(starRng, -18, 18);
      distNorm = 1.0;
    }

    const i3 = i * 3;
    sPos[i3] = x;
    sPos[i3 + 1] = y;
    sPos[i3 + 2] = z;

    const cRoll = starRng();
    if (isSpine && cRoll < 0.42) {
      workColor.copy(brightBlush).lerp(softPink, starRng() * 0.7);
    } else if (cRoll < 0.74) {
      workColor.copy(coolBlue).lerp(brightBlush, starRng() * 0.55);
    } else {
      workColor.copy(orchid).lerp(softPink, starRng() * 0.65);
    }

    sCol[i3] = workColor.r;
    sCol[i3 + 1] = workColor.g;
    sCol[i3 + 2] = workColor.b;

    const sizePow = Math.pow(starRng(), 2.2);
    sSize[i] = 0.65 + sizePow * (isSpine ? 2.6 : 1.9);
    sAlpha[i] = randRange(starRng, 0.34, 0.94) * (1.0 - distNorm * 0.25);
    sPhase.setX(i, starRng() * 10.0);
    sRadius[i] = distNorm * 4.0;
  }

  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starsGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  starsGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  starsGeo.setAttribute('aAlpha', new THREE.BufferAttribute(sAlpha, 1));
  starsGeo.setAttribute('aPhase', sPhase);
  starsGeo.setAttribute('aRadius', new THREE.BufferAttribute(sRadius, 1));
  starsGeo.computeBoundingSphere();

  return {
    dustGeo,
    starsGeo,
    dispose: () => {
      dustGeo.dispose();
      starsGeo.dispose();
    },
  };
}

/**
 * Scene 03 — Galaxy Travel:
 * Diagonal magenta-purple nebula passage with foreground, midground, and
 * background depth layers preparing a seamless future transition toward
 * Scene 04 (Solar System) without any hard cut.
 */
export function GalaxyTravel({
  config,
  actStateRef,
  reducedMotion,
}: GalaxyTravelProps) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const nebulaMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const starsMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreGlowMatRef = useRef<THREE.ShaderMaterial>(null);

  const geos = useMemo(() => buildTravelGeometries(config), [config]);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const activeNebulaSpecs = useMemo(
    () => TRAVEL_NEBULA_SPECS.slice(0, config.travelNebulaLayers),
    [config.travelNebulaLayers]
  );

  const pixelRatio = useMemo(
    () => Math.min(gl.getPixelRatio(), config.dpr[1]),
    [gl, config.dpr]
  );

  const nebulaUniformsList = useMemo(
    () =>
      activeNebulaSpecs.map((spec) => ({
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uOpacity: { value: spec.opacity },
        uSeed: { value: spec.seed },
        uOctaves: { value: config.nebulaOctaves },
        uColorPrimary: { value: new THREE.Color(spec.primary) },
        uColorSecondary: { value: new THREE.Color(spec.secondary) },
        uColorAccent: { value: new THREE.Color(spec.accent) },
      })),
    [activeNebulaSpecs, config.nebulaOctaves]
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: config.maxPointSize * 2.1 },
      uSpinSpeed: { value: 0 },
      uOpacity: { value: 0.92 },
    }),
    [pixelRatio, config.maxPointSize]
  );

  const starsUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: Math.min(22, config.maxPointSize * 0.62) },
      uSpinSpeed: { value: 0 },
      uOpacity: { value: 0.96 },
    }),
    [pixelRatio, config.maxPointSize]
  );

  const coreGlowUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.72 },
      uInnerColor: { value: new THREE.Color('#FFF5FA') },
      uMidColor: { value: new THREE.Color('#E879F9') },
      uOuterColor: { value: new THREE.Color('#6B21A8') },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geos.dispose();
      planeGeo.dispose();
      for (const mat of nebulaMatRefs.current) {
        mat?.dispose();
      }
      dustMatRef.current?.dispose();
      starsMatRef.current?.dispose();
      coreGlowMatRef.current?.dispose();
    };
  }, [geos, planeGeo]);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const act = actStateRef.current;
    const reveal = act.travelReveal * (1.0 - act.exitFade * 0.98);

    if (groupRef.current) {
      groupRef.current.visible = reveal > 0.002;
      // Subtle forward parallax shift only during Scene 03 (remapped M01 band 0.070 -> 0.134)
      groupRef.current.position.z = (act.scrollProgress - 0.092) * 44.0;
    }

    for (let i = 0; i < nebulaMatRefs.current.length; i++) {
      const mat = nebulaMatRefs.current[i];
      if (!mat) continue;
      mat.uniforms.uTime.value = t * 1.1;
      mat.uniforms.uReveal.value = reveal;
    }

    if (dustMatRef.current) {
      dustMatRef.current.uniforms.uTime.value = t;
      dustMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (starsMatRef.current) {
      starsMatRef.current.uniforms.uTime.value = t;
      starsMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (coreGlowMatRef.current) {
      coreGlowMatRef.current.uniforms.uTime.value = t;
      coreGlowMatRef.current.uniforms.uReveal.value = reveal;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Background diagonal magenta-purple fBM nebula ribbons */}
      {activeNebulaSpecs.map((spec, idx) => (
        <mesh
          key={spec.seed}
          geometry={planeGeo}
          position={spec.position}
          rotation={spec.rotation}
          scale={spec.scale}
          frustumCulled={false}
          renderOrder={1}
        >
          <shaderMaterial
            ref={(el) => {
              nebulaMatRefs.current[idx] = el;
            }}
            vertexShader={NEBULA_VERTEX_SHADER}
            fragmentShader={NEBULA_FRAGMENT_SHADER}
            uniforms={nebulaUniformsList[idx]}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Soft elongated pink-white galactic corridor core glow */}
      <mesh
        geometry={planeGeo}
        position={[0.8, 0.4, -38]}
        rotation={[0, 0, 0.46]}
        scale={[46, 16, 1]}
        frustumCulled={false}
        renderOrder={2}
      >
        <shaderMaterial
          ref={coreGlowMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={coreGlowUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Midground/background layered magenta dust stream */}
      <points geometry={geos.dustGeo} frustumCulled={false} renderOrder={3}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_DUST_FRAGMENT_SHADER}
          uniforms={dustUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Foreground & midground luminous corridor stars */}
      <points geometry={geos.starsGeo} frustumCulled={false} renderOrder={4}>
        <shaderMaterial
          ref={starsMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_STAR_FRAGMENT_SHADER}
          uniforms={starsUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
