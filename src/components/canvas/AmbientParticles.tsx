import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QualityTier } from '../../lib/scrollStore';

interface AmbientParticlesProps {
  qualityTier: QualityTier;
}

export function AmbientParticles({ qualityTier }: AmbientParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const count = qualityTier === 'lite' ? 90 : qualityTier === 'balanced' ? 180 : 300;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38BDF8'),
      new THREE.Color('#8B5CF6'),
      new THREE.Color('#6366F1'),
      new THREE.Color('#34D399'),
    ];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution for clean hydration/renders
      const h1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const h2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const h3 = Math.sin(i * 419.2 + 371.9) * 43758.5453;
      const rx = h1 - Math.floor(h1);
      const ry = h2 - Math.floor(h2);
      const rz = h3 - Math.floor(h3);

      positions[i * 3] = (rx - 0.5) * 26;
      positions[i * 3 + 1] = (ry - 0.4) * 14;
      positions[i * 3 + 2] = (rz - 0.5) * 22 - 3;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * (qualityTier === 'lite' ? 0.008 : 0.022);
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.58}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
