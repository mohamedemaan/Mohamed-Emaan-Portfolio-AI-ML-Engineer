import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildDistantCelestialDetails } from '../geometry/distantDetailsGeometry';
import {
  STARFIELD_FRAGMENT_SHADER,
  STARFIELD_VERTEX_SHADER,
} from '../shaders/starfieldShaders';
import type { UniverseActState, UniverseQualityConfig } from '../types';

interface DistantCelestialDetailsProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

/**
 * Faint distant companion galaxies drifting far behind the hero spiral galaxy
 * to create cinematic deep-field scale with minimal draw calls.
 */
export function DistantCelestialDetails({
  config,
  actStateRef,
  reducedMotion,
}: DistantCelestialDetailsProps) {
  const { gl } = useThree();
  const groupRefs = useRef<Array<THREE.Group | null>>([]);
  const matRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);

  const details = useMemo(() => buildDistantCelestialDetails(config), [config]);
  const pixelRatio = useMemo(
    () => Math.min(gl.getPixelRatio(), config.dpr[1]),
    [gl, config.dpr]
  );

  const sharedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: 9.0 },
      uTwinkleStrength: { value: 0 },
    }),
    [pixelRatio]
  );

  useEffect(() => {
    return () => {
      details.dispose();
      for (const mat of matRefs.current) {
        mat?.dispose();
      }
    };
  }, [details]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const act = actStateRef.current;
    const reveal = act.starsReveal * 0.72 * (1.0 - act.exitFade * 0.9);

    for (let i = 0; i < matRefs.current.length; i++) {
      const mat = matRefs.current[i];
      if (mat) {
        mat.uniforms.uTime.value = state.clock.elapsedTime;
        mat.uniforms.uReveal.value = reveal;
      }
      const g = groupRefs.current[i];
      if (g && !reducedMotion) {
        g.rotation.y += dt * (0.008 + i * 0.003);
      }
    }
  });

  return (
    <group>
      {details.galaxies.map((galaxy, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={galaxy.position}
          rotation={galaxy.rotation}
          scale={galaxy.scale}
        >
          <points geometry={galaxy.geometry} frustumCulled={false} renderOrder={-6}>
            <shaderMaterial
              ref={(el) => {
                matRefs.current[idx] = el;
              }}
              vertexShader={STARFIELD_VERTEX_SHADER}
              fragmentShader={STARFIELD_FRAGMENT_SHADER}
              uniforms={sharedUniforms}
              vertexColors
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>
      ))}
    </group>
  );
}
