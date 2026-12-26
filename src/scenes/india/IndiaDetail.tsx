import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createIndiaNightTexture,
  createIndiaPatchGeometry,
} from './proceduralIndiaDetail';

const INDIA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INDIA_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;

  varying vec2 vUv;

  void main() {
    // Feather all 4 patch borders softly so no rectangular seam ever shows on Earth
    float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    float mask = edgeX * edgeY;
    float alpha = mask * uReveal;
    if (alpha < 0.004) discard;

    vec3 col = texture2D(uMap, vUv).rgb;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface IndiaDetailProps {
  revealRef: MutableRefObject<number>;
  textureSize: number;
  segments?: number;
}

/**
 * Curved local India night-lights detail patch mounted directly inside Earth's
 * spin group (exact same tilt, rotation, and orbital position; zero duplicate Earth).
 * Owns and disposes only its own patch geometry, texture, and shader material.
 */
export function IndiaDetail({
  revealRef,
  textureSize,
  segments = 32,
}: IndiaDetailProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const patchGeo = useMemo(
    () => createIndiaPatchGeometry(segments, Math.round(segments * 0.82)),
    [segments]
  );

  const nightTex = useMemo(
    () => createIndiaNightTexture(textureSize),
    [textureSize]
  );

  const uniforms = useMemo(
    () => ({
      uMap: { value: nightTex },
      uReveal: { value: 0 },
    }),
    [nightTex]
  );

  useEffect(() => {
    return () => {
      patchGeo.dispose();
      nightTex?.dispose();
      matRef.current?.dispose();
    };
  }, [patchGeo, nightTex]);

  useFrame(() => {
    const reveal = revealRef.current;
    if (meshRef.current) {
      meshRef.current.visible = reveal > 0.004;
    }
    if (matRef.current) {
      matRef.current.uniforms.uReveal.value = reveal;
    }
  });

  return (
    <mesh ref={meshRef} geometry={patchGeo} renderOrder={4} visible={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={INDIA_VERTEX_SHADER}
        fragmentShader={INDIA_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
