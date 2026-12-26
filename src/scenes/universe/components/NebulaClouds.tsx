import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  NEBULA_FRAGMENT_SHADER,
  NEBULA_VERTEX_SHADER,
} from '../shaders/nebulaShaders';
import type { UniverseActState, UniverseQualityConfig } from '../types';

interface NebulaCloudsProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

interface NebulaLayerSpec {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  seed: number;
  primary: string;
  secondary: string;
  accent: string;
}

const NEBULA_SPECS: readonly NebulaLayerSpec[] = [
  {
    position: [-15, 4.0, -24],
    rotation: [0.16, 0.22, 0.44],
    scale: [42, 28, 1],
    opacity: 0.22,
    seed: 1.7,
    primary: '#2E1038',
    secondary: '#701A75',
    accent: '#D946EF',
  },
  {
    position: [17, -4.5, -28],
    rotation: [-0.12, -0.26, -0.52],
    scale: [46, 30, 1],
    opacity: 0.2,
    seed: 4.3,
    primary: '#1E1136',
    secondary: '#581C87',
    accent: '#E879A8',
  },
  {
    position: [2.0, 8.5, -34],
    rotation: [0.2, 0.05, 1.08],
    scale: [54, 34, 1],
    opacity: 0.15,
    seed: 8.9,
    primary: '#3B0764',
    secondary: '#86198F',
    accent: '#A78BFA',
  },
  {
    position: [-8.5, -6.0, -20],
    rotation: [-0.22, 0.18, -0.3],
    scale: [32, 22, 1],
    opacity: 0.14,
    seed: 12.4,
    primary: '#3B0D3B',
    secondary: '#6B21A8',
    accent: '#F472B6',
  },
];

/**
 * Lightweight layered procedural GLSL nebula veils in blue, indigo, purple & violet.
 * Layer count and fBM octave count adapt automatically to the active quality tier.
 */
export function NebulaClouds({
  config,
  actStateRef,
  reducedMotion,
}: NebulaCloudsProps) {
  const matRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const activeSpecs = useMemo(
    () => NEBULA_SPECS.slice(0, config.nebulaLayers),
    [config.nebulaLayers]
  );

  const uniformsList = useMemo(
    () =>
      activeSpecs.map((spec) => ({
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uOpacity: { value: spec.opacity },
        uSeed: { value: spec.seed },
        uOctaves: { value: config.nebulaOctaves },
        uColorPrimary: { value: new THREE.Color(spec.primary) },
        uColorSecondary: { value: new THREE.Color(spec.secondary) },
        uColorAccent: { value: new THREE.Color(spec.accent) },
      })),
    [activeSpecs, config.nebulaOctaves]
  );

  useEffect(() => {
    return () => {
      planeGeo.dispose();
      for (const mat of matRefs.current) {
        mat?.dispose();
      }
    };
  }, [planeGeo]);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const act = actStateRef.current;
    const reveal = act.nebulaReveal * (1.0 - act.exitFade);

    for (let i = 0; i < matRefs.current.length; i++) {
      const mat = matRefs.current[i];
      if (!mat) continue;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uReveal.value = reveal;
    }
  });

  return (
    <group>
      {activeSpecs.map((spec, idx) => (
        <mesh
          key={spec.seed}
          geometry={planeGeo}
          position={spec.position}
          rotation={spec.rotation}
          scale={spec.scale}
          frustumCulled={false}
          renderOrder={-2}
        >
          <shaderMaterial
            ref={(el) => {
              matRefs.current[idx] = el;
            }}
            vertexShader={NEBULA_VERTEX_SHADER}
            fragmentShader={NEBULA_FRAGMENT_SHADER}
            uniforms={uniformsList[idx]}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}
