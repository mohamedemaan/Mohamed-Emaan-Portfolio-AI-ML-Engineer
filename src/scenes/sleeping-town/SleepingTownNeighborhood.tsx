import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '../../lib/scrollStore';
import { createSeededRandom } from '../universe/prng';
import {
  HERO_HOUSE_CONFIG,
  SLEEPING_TOWN_COUNTS,
  TOWN_SEED,
} from './sleepingTownConfig';

const MUTED_PLASTER_COLORS = [
  '#C8C0B4',
  '#B7B1A6',
  '#A5B0A4',
  '#BDA298',
  '#9FAFB9',
  '#ABA8A2',
  '#BEB6A4',
] as const;

interface SleepingTownNeighborhoodProps {
  qualityTier: QualityTier;
  nightRef: MutableRefObject<number>;
}

/**
 * Quiet South Indian residential neighborhood framing the hero house inside M07:
 * - Asphalt residential street + cross lane
 * - Instanced neighboring low-rise flat-roof concrete houses (dark unlit windows!)
 * - Instanced rooftop tanks/parapets & flanking trees/coconut palms
 * - Sparse warm emissive streetlights (ZERO extra PointLights for laptop speed)
 * - Subtle night stars fading smoothly in during late blue hour
 */
export function SleepingTownNeighborhood({
  qualityTier,
  nightRef,
}: SleepingTownNeighborhoodProps) {
  const counts = SLEEPING_TOWN_COUNTS[qualityTier];

  const housesRef = useRef<THREE.InstancedMesh>(null);
  const tanksRef = useRef<THREE.InstancedMesh>(null);
  const darkWindowsRef = useRef<THREE.InstancedMesh>(null);
  const treesRef = useRef<THREE.InstancedMesh>(null);
  const palmTrunksRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownsRef = useRef<THREE.InstancedMesh>(null);
  const lampPolesRef = useRef<THREE.InstancedMesh>(null);
  const lampBulbsRef = useRef<THREE.InstancedMesh>(null);
  const bulbMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const starMatRef = useRef<THREE.PointsMaterial>(null);

  const shared = useMemo(() => {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const roadGeo = new THREE.PlaneGeometry(42, 4.8);
    const crossRoadGeo = new THREE.PlaneGeometry(4.0, 32);
    const treeGeo = new THREE.IcosahedronGeometry(1, 1);
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 1, 6);
    const crownGeo = new THREE.ConeGeometry(1.15, 0.72, 7);
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 1, 6);
    const bulbGeo = new THREE.SphereGeometry(0.18, 8, 8);

    const roadMat = new THREE.MeshStandardMaterial({
      color: '#2B3038',
      roughness: 0.96,
      metalness: 0.0,
    });
    const houseMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.93,
      metalness: 0.02,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#6E7176',
      roughness: 0.94,
      metalness: 0.0,
    });
    const darkWinMat = new THREE.MeshStandardMaterial({
      color: '#090F1A',
      roughness: 0.4,
      metalness: 0.3,
    });
    const treeMat = new THREE.MeshStandardMaterial({
      color: '#2E542C',
      roughness: 0.95,
      metalness: 0.0,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#5C4634',
      roughness: 0.95,
      metalness: 0.0,
    });
    const poleMat = new THREE.MeshStandardMaterial({
      color: '#2F3640',
      roughness: 0.7,
      metalness: 0.5,
    });

    // Subtle night-only overhead stars
    const rng = createSeededRandom(TOWN_SEED + 999);
    const starPos = new Float32Array(counts.stars * 3);
    for (let i = 0; i < counts.stars; i++) {
      const a = rng() * Math.PI * 2;
      const elev = 0.22 + rng() * 0.72;
      const r = 132;
      starPos[i * 3] = Math.cos(a) * Math.cos(elev) * r;
      starPos[i * 3 + 1] = Math.sin(elev) * r;
      starPos[i * 3 + 2] = Math.sin(a) * Math.cos(elev) * r;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));

    return {
      unitBox,
      roadGeo,
      crossRoadGeo,
      treeGeo,
      trunkGeo,
      crownGeo,
      poleGeo,
      bulbGeo,
      starsGeo,
      roadMat,
      houseMat,
      trimMat,
      darkWinMat,
      treeMat,
      trunkMat,
      poleMat,
    };
  }, [counts.stars]);

  useEffect(() => {
    const rng = createSeededRandom(TOWN_SEED);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // Deterministic residential neighbor slots flanking the street (strictly clear of hero house!)
    const houseSlots: Array<[number, number]> = [
      [25.5, -54.0], [18.5, -53.8], [50.5, -54.2], [58.0, -53.6],
      [26.0, -35.8], [34.5, -35.8], [43.2, -35.8], [51.5, -35.8],
      [18.5, -36.0], [58.5, -36.0], [26.2, -64.5], [34.8, -64.2],
      [44.2, -64.5], [52.5, -64.2], [18.2, -64.0], [59.0, -64.0],
      [10.8, -53.6], [11.2, -36.2], [65.5, -53.8], [65.5, -36.4],
      [30.0, -72.0], [46.0, -72.0],
    ];

    if (housesRef.current && tanksRef.current && darkWindowsRef.current) {
      const count = Math.min(counts.houses, houseSlots.length);
      let winIdx = 0;
      for (let i = 0; i < count; i++) {
        const [sx, sz] = houseSlots[i];
        const w = 4.6 + rng() * 1.8;
        const d = 3.8 + rng() * 1.2;
        const h = 2.6 + (rng() > 0.45 ? 2.1 : 0.4); // 1 or 2 storeys

        dummy.position.set(sx, h * 0.5, sz);
        dummy.rotation.set(0, (rng() - 0.5) * 0.08, 0);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        housesRef.current.setMatrixAt(i, dummy.matrix);

        color.set(MUTED_PLASTER_COLORS[Math.floor(rng() * MUTED_PLASTER_COLORS.length)]);
        housesRef.current.setColorAt(i, color);

        // Simple rooftop water tank box
        dummy.position.set(sx + (rng() - 0.5) * 1.6, h + 0.35, sz + (rng() - 0.5) * 1.0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.75, 0.7, 0.75);
        dummy.updateMatrix();
        tanksRef.current.setMatrixAt(i, dummy.matrix);

        // Dark unlit front window (keeping ONLY hero house brightly lit!)
        const zFace = sz < -44 ? sz + d * 0.5 + 0.04 : sz - d * 0.5 - 0.04;
        dummy.position.set(sx, Math.min(h - 0.9, 1.55), zFace);
        dummy.scale.set(1.15, 0.85, 0.08);
        dummy.updateMatrix();
        darkWindowsRef.current.setMatrixAt(winIdx++, dummy.matrix);
      }

      housesRef.current.count = count;
      housesRef.current.instanceMatrix.needsUpdate = true;
      if (housesRef.current.instanceColor) {
        housesRef.current.instanceColor.needsUpdate = true;
      }
      tanksRef.current.count = count;
      tanksRef.current.instanceMatrix.needsUpdate = true;
      darkWindowsRef.current.count = winIdx;
      darkWindowsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Framing trees (clear sightline corridor in front of Hero House!)
    if (treesRef.current) {
      let idx = 0;
      // Intentional flanking tree on the right of hero house
      dummy.position.set(43.8, 2.2, -52.2);
      dummy.scale.set(1.5, 1.35, 1.5);
      dummy.updateMatrix();
      treesRef.current.setMatrixAt(idx++, dummy.matrix);

      let attempts = 0;
      while (idx < counts.trees && attempts < counts.trees * 8) {
        attempts++;
        const x = 14 + rng() * 52;
        const z = -72 + rng() * 44;
        // Keep street clear & keep hero house sightline 100% open
        if (Math.abs(z + 44) < 3.8) continue;
        if (x > 31.5 && x < 44.5 && z > -59.5 && z < -40.5) continue;
        const r = 1.2 + rng() * 1.1;
        dummy.position.set(x, r * 0.78, z);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.set(r, r * 0.82, r);
        dummy.updateMatrix();
        treesRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      treesRef.current.count = idx;
      treesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Graceful South Indian coconut palms (one flanking hero house left!)
    if (palmTrunksRef.current && palmCrownsRef.current) {
      const fixedPalms: Array<[number, number, number]> = [
        [32.6, -50.8, 5.4], // frames hero house left
        [44.6, -56.4, 5.8], // frames hero house back-right
      ];
      let pIdx = 0;
      for (let i = 0; i < counts.palms; i++) {
        let x: number;
        let z: number;
        let h: number;
        if (i < fixedPalms.length) {
          [x, z, h] = fixedPalms[i];
        } else {
          x = 16 + rng() * 48;
          z = -68 + rng() * 38;
          if (Math.abs(z + 44) < 3.8) continue;
          if (x > 33 && x < 43.2 && z > -59 && z < -41) continue;
          h = 3.8 + rng() * 2.2;
        }
        dummy.position.set(x, h * 0.5, z);
        dummy.rotation.set((rng() - 0.5) * 0.1, rng() * Math.PI, (rng() - 0.5) * 0.1);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        palmTrunksRef.current.setMatrixAt(pIdx, dummy.matrix);

        dummy.position.set(x, h + 0.15, z);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.set(1.05, 1.0, 1.05);
        dummy.updateMatrix();
        palmCrownsRef.current.setMatrixAt(pIdx, dummy.matrix);
        pIdx++;
      }
      palmTrunksRef.current.count = pIdx;
      palmTrunksRef.current.instanceMatrix.needsUpdate = true;
      palmCrownsRef.current.count = pIdx;
      palmCrownsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Sparse emissive streetlights along the residential street
    if (lampPolesRef.current && lampBulbsRef.current) {
      const lampXs = [21.5, 29.8, 46.2, 54.5, 14.0, 62.0, 29.8, 46.2];
      const lampZs = [-41.3, -41.3, -41.3, -41.3, -41.3, -41.3, -46.8, -46.8];
      const count = Math.min(counts.streetlights, lampXs.length);
      for (let i = 0; i < count; i++) {
        dummy.position.set(lampXs[i], 2.1, lampZs[i]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 4.2, 1);
        dummy.updateMatrix();
        lampPolesRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lampXs[i], 4.28, lampZs[i]);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        lampBulbsRef.current.setMatrixAt(i, dummy.matrix);
      }
      lampPolesRef.current.count = count;
      lampPolesRef.current.instanceMatrix.needsUpdate = true;
      lampBulbsRef.current.count = count;
      lampBulbsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [counts, shared]);

  useEffect(() => {
    return () => {
      shared.unitBox.dispose();
      shared.roadGeo.dispose();
      shared.crossRoadGeo.dispose();
      shared.treeGeo.dispose();
      shared.trunkGeo.dispose();
      shared.crownGeo.dispose();
      shared.poleGeo.dispose();
      shared.bulbGeo.dispose();
      shared.starsGeo.dispose();
      shared.roadMat.dispose();
      shared.houseMat.dispose();
      shared.trimMat.dispose();
      shared.darkWinMat.dispose();
      shared.treeMat.dispose();
      shared.trunkMat.dispose();
      shared.poleMat.dispose();
      bulbMatRef.current?.dispose();
      starMatRef.current?.dispose();
    };
  }, [shared]);

  useFrame(() => {
    const night = nightRef.current;
    if (bulbMatRef.current) {
      bulbMatRef.current.opacity = Math.max(0.08, Math.min(0.88, night * 1.1));
    }
    if (starMatRef.current) {
      starMatRef.current.opacity = Math.max(0, (night - 0.58) / 0.42) * 0.85;
    }
  });

  return (
    <group>
      {/* Primary residential street aligned directly in front of the Hero House */}
      <mesh
        geometry={shared.roadGeo}
        material={shared.roadMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[HERO_HOUSE_CONFIG.position[0], 0.03, -44.0]}
      />
      <mesh
        geometry={shared.crossRoadGeo}
        material={shared.roadMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[23.0, 0.025, -48.0]}
      />

      {/* Sleeping neighborhood flat-roof houses (dark unlit windows) */}
      <instancedMesh
        ref={housesRef}
        args={[shared.unitBox, shared.houseMat, counts.houses]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={tanksRef}
        args={[shared.unitBox, shared.trimMat, counts.houses]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={darkWindowsRef}
        args={[shared.unitBox, shared.darkWinMat, counts.houses]}
        frustumCulled={false}
      />

      {/* Roadside trees & coconut palms */}
      <instancedMesh
        ref={treesRef}
        args={[shared.treeGeo, shared.treeMat, counts.trees]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={palmTrunksRef}
        args={[shared.trunkGeo, shared.trunkMat, counts.palms]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={palmCrownsRef}
        args={[shared.crownGeo, shared.treeMat, counts.palms]}
        frustumCulled={false}
      />

      {/* Sparse warm emissive streetlights (zero dynamic PointLight cost) */}
      <instancedMesh
        ref={lampPolesRef}
        args={[shared.poleGeo, shared.poleMat, counts.streetlights]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={lampBulbsRef}
        args={[shared.bulbGeo, undefined, counts.streetlights]}
        frustumCulled={false}
      >
        <meshBasicMaterial
          ref={bulbMatRef}
          color="#FFD394"
          transparent
          opacity={0.1}
        />
      </instancedMesh>

      {/* Sparse faint overhead night stars fading smoothly in during late blue hour */}
      <points geometry={shared.starsGeo} frustumCulled={false}>
        <pointsMaterial
          ref={starMatRef}
          color="#DCE8FF"
          size={1.35}
          sizeAttenuation={false}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
