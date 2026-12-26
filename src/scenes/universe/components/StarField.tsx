import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildStarfieldLayers } from '../geometry/starfieldGeometry';
import {
  STARFIELD_FRAGMENT_SHADER,
  STARFIELD_VERTEX_SHADER,
} from '../shaders/starfieldShaders';
import type { UniverseActState, UniverseQualityConfig } from '../types';

interface StarFieldProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

/**
 * Multi-layer deep-space starfield (far, mid, hero) with spectral color
 * variation, asynchronous scintillation, and optical diffraction spikes
 * reserved for bright hero stars.
 */
export function StarField({ config, actStateRef, reducedMotion }: StarFieldProps) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const farMatRef = useRef<THREE.ShaderMaterial>(null);
  const midMatRef = useRef<THREE.ShaderMaterial>(null);
  const heroMatRef = useRef<THREE.ShaderMaterial>(null);

  const layers = useMemo(() => buildStarfieldLayers(config), [config]);

  const pixelRatio = useMemo(
    () => Math.min(gl.getPixelRatio(), config.dpr[1]),
    [gl, config.dpr]
  );

  const farUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: Math.min(10, config.maxPointSize * 0.3) },
      uTwinkleStrength: { value: reducedMotion ? 0 : 0.45 },
    }),
    [pixelRatio, config.maxPointSize, reducedMotion]
  );

  const midUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: Math.min(18, config.maxPointSize * 0.48) },
      uTwinkleStrength: { value: reducedMotion ? 0 : 0.75 },
    }),
    [pixelRatio, config.maxPointSize, reducedMotion]
  );

  const heroUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: config.maxPointSize },
      uTwinkleStrength: { value: reducedMotion ? 0 : 0.95 },
    }),
    [pixelRatio, config.maxPointSize, reducedMotion]
  );

  useEffect(() => {
    return () => {
      layers.dispose();
      farMatRef.current?.dispose();
      midMatRef.current?.dispose();
      heroMatRef.current?.dispose();
    };
  }, [layers]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const act = actStateRef.current;
    // Keep background stars continuously visible throughout M01 and M02 (Scenes 01-06)
    const reveal = act.starsReveal;

    if (farMatRef.current) {
      farMatRef.current.uniforms.uTime.value = t;
      farMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (midMatRef.current) {
      midMatRef.current.uniforms.uTime.value = t;
      midMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (heroMatRef.current) {
      heroMatRef.current.uniforms.uTime.value = t;
      heroMatRef.current.uniforms.uReveal.value = Math.min(1, reveal * 1.08);
    }

    if (groupRef.current) {
      groupRef.current.visible = act.thanjavurReveal < 0.5;
      // Follow camera smoothly so the star sphere never clips during deep -Z travel into M02
      groupRef.current.position.copy(state.camera.position);
      if (!reducedMotion) {
        groupRef.current.rotation.y += dt * 0.005;
        groupRef.current.rotation.x += dt * 0.0012;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={layers.far} frustumCulled={false} renderOrder={-5}>
        <shaderMaterial
          ref={farMatRef}
          vertexShader={STARFIELD_VERTEX_SHADER}
          fragmentShader={STARFIELD_FRAGMENT_SHADER}
          uniforms={farUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points geometry={layers.mid} frustumCulled={false} renderOrder={-4}>
        <shaderMaterial
          ref={midMatRef}
          vertexShader={STARFIELD_VERTEX_SHADER}
          fragmentShader={STARFIELD_FRAGMENT_SHADER}
          uniforms={midUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points geometry={layers.hero} frustumCulled={false} renderOrder={-3}>
        <shaderMaterial
          ref={heroMatRef}
          vertexShader={STARFIELD_VERTEX_SHADER}
          fragmentShader={STARFIELD_FRAGMENT_SHADER}
          uniforms={heroUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
