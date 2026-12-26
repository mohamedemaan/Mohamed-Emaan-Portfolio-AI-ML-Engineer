import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEEP_SPACE_FRAGMENT_SHADER,
  DEEP_SPACE_VERTEX_SHADER,
} from '../shaders/deepSpaceBackdropShader';
import type { UniverseActState } from '../types';

interface DeepSpaceBackdropProps {
  actStateRef: MutableRefObject<UniverseActState>;
}

/**
 * Large inverted deep-space dome providing abyssal dark blue/indigo/violet
 * tonal depth while beginning from pitch darkness at uReveal = 0.
 */
export function DeepSpaceBackdrop({ actStateRef }: DeepSpaceBackdropProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => new THREE.SphereGeometry(165, 24, 16), []);
  const uniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      matRef.current?.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (meshRef.current) {
      // Keep the deep-space dome infinitely centered on the camera through M01 & M02
      meshRef.current.position.copy(state.camera.position);
    }
    const mat = matRef.current;
    if (!mat) return;
    const act = actStateRef.current;
    const fadeOut = 1.0 - act.exitFade;
    mat.uniforms.uReveal.value = act.revealFactor * fadeOut;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false} renderOrder={-10}>
      <shaderMaterial
        ref={matRef}
        vertexShader={DEEP_SPACE_VERTEX_SHADER}
        fragmentShader={DEEP_SPACE_FRAGMENT_SHADER}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
