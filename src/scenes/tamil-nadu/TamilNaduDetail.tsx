import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createTamilNaduNightTexture,
  createTamilNaduPatchGeometry,
} from './proceduralTamilNaduDetail';

const TN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TN_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;

  varying vec2 vUv;

  void main() {
    float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    float alpha = edgeX * edgeY * uReveal;
    if (alpha < 0.004) discard;

    vec3 col = texture2D(uMap, vUv).rgb;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface TamilNaduDetailProps {
  revealRef: MutableRefObject<number>;
  textureSize?: number;
  segments?: number;
}

/**
 * Curved local Tamil Nadu night-lights patch mounted directly inside Earth's
 * spin group (zero duplicate Earth, zero separate Canvas).
 * Owns and disposes only its own geometry, texture, and shader material.
 */
export function TamilNaduDetail({
  revealRef,
  textureSize = 512,
  segments = 28,
}: TamilNaduDetailProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const patchGeo = useMemo(
    () => createTamilNaduPatchGeometry(segments, segments),
    [segments]
  );

  const nightTex = useMemo(
    () => createTamilNaduNightTexture(textureSize),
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
    <mesh ref={meshRef} geometry={patchGeo} renderOrder={5} visible={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={TN_VERTEX_SHADER}
        fragmentShader={TN_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
