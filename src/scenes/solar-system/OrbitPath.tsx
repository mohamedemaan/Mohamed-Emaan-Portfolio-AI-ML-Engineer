import { MutableRefObject, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PlanetConfig } from './planetConfig';

interface OrbitPathProps {
  planet: PlanetConfig;
  revealRef: MutableRefObject<number>;
  segments: number;
}

/**
 * Lightweight elliptical orbital path rendered with a single THREE.LineLoop.
 * Uses `<primitive>` to avoid SVG `<line>` TypeScript collisions.
 */
export function OrbitPath({ planet, revealRef, segments }: OrbitPathProps) {
  const { lineLoop, geometry, material } = useMemo(() => {
    const positions = new Float32Array(segments * 3);
    const tilt = planet.orbitTiltX ?? 0;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      const i3 = i * 3;
      positions[i3] = Math.cos(angle) * planet.orbitRadiusX;
      positions[i3 + 1] = Math.sin(angle) * tilt;
      positions[i3 + 2] = Math.sin(angle) * planet.orbitRadiusZ;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeBoundingSphere();

    const mat = new THREE.LineBasicMaterial({
      color: '#cbd5e1',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const loop = new THREE.LineLoop(geo, mat);
    loop.frustumCulled = false;
    loop.renderOrder = 2;

    return { lineLoop: loop, geometry: geo, material: mat };
  }, [planet.orbitRadiusX, planet.orbitRadiusZ, planet.orbitTiltX, segments]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    // Subtle crisp orbital lines matching scene4.jpg / scene5.jpg (never thick neon rings)
    material.opacity = revealRef.current * 0.24;
  });

  return <primitive object={lineLoop} />;
}
