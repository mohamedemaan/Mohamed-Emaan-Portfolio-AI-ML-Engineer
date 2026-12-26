import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { THANJAVUR_PALETTE } from './thanjavurConfig';

/**
 * Stylized procedural landmark inspired by Brihadeeswarar Temple (scene12.jpg).
 *
 * Uses lightweight basic geometries and shared sandstone materials (zero heavy
 * textures or external models) focused on recognizable aerial silhouette:
 * - Outer fortification wall & moat strip running across the foreground
 * - Broad rectangular sandstone courtyard & colonnaded prakaram cloisters
 * - Tall 13-tiered stepped Srivimana on the left with octagonal griva & shikhara dome
 * - Adjoining Maha-Mandapa & Nandi Pavilion halls
 * - Secondary eastern Gopuram entrance towers on the right
 */
export function BrihadeeswararTemple() {
  const cloisterPillarsRef = useRef<THREE.InstancedMesh>(null);
  const bastionsRef = useRef<THREE.InstancedMesh>(null);

  const shared = useMemo(() => {
    const sandstone = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.sandstoneMain,
      roughness: 0.9,
      metalness: 0.04,
    });
    const sandstoneDark = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.sandstoneDark,
      roughness: 0.94,
      metalness: 0.02,
    });
    const sandstoneTrim = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.sandstoneTrim,
      roughness: 0.86,
      metalness: 0.05,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.goldFinial,
      roughness: 0.35,
      metalness: 0.72,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.courtyardFloor,
      roughness: 0.96,
      metalness: 0.0,
    });
    const lawnMat = new THREE.MeshStandardMaterial({
      color: '#4F7A38',
      roughness: 0.95,
      metalness: 0.0,
    });
    const moatMat = new THREE.MeshStandardMaterial({
      color: THANJAVUR_PALETTE.moatWater,
      roughness: 0.35,
      metalness: 0.15,
    });
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const domeGeo = new THREE.SphereGeometry(1, 14, 10);
    const finialGeo = new THREE.ConeGeometry(0.32, 1.35, 10);
    const grivaGeo = new THREE.CylinderGeometry(1.15, 1.25, 1.1, 8);

    return {
      sandstone,
      sandstoneDark,
      sandstoneTrim,
      goldMat,
      floorMat,
      lawnMat,
      moatMat,
      unitBox,
      domeGeo,
      finialGeo,
      grivaGeo,
    };
  }, []);

  // Build 11 tapering stepped Srivimana tiers cleanly
  const vimanaTiers = useMemo(() => {
    const tiers: Array<{ y: number; width: number; height: number; trim: boolean }> = [];
    let y = 3.2;
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const width = 6.8 - t * 4.5;
      const height = 0.88 - t * 0.22;
      tiers.push({ y: y + height * 0.5, width, height, trim: i % 2 === 0 });
      y += height * 0.96;
    }
    return { tiers, topY: y };
  }, []);

  // Build smaller stepped Eastern Gopuram tiers
  const gopuramTiers = useMemo(() => {
    const tiers: Array<{ y: number; w: number; d: number; h: number }> = [];
    let y = 2.0;
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const w = 3.4 - t * 1.4;
      const d = 5.4 - t * 2.1;
      const h = 0.82 - t * 0.15;
      tiers.push({ y: y + h * 0.5, w, d, h });
      y += h * 0.96;
    }
    return { tiers, topY: y };
  }, []);

  // Populate instanced cloister pilasters & foreground fortification wall bastions
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (cloisterPillarsRef.current) {
      let idx = 0;
      // North & South cloister bays
      for (let x = -22; x <= 14; x += 2.2) {
        dummy.position.set(x, 1.35, -9.8);
        dummy.scale.set(0.45, 2.3, 0.45);
        dummy.updateMatrix();
        cloisterPillarsRef.current.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(x, 1.35, 9.8);
        dummy.scale.set(0.45, 2.3, 0.45);
        dummy.updateMatrix();
        cloisterPillarsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      cloisterPillarsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (bastionsRef.current) {
      let idx = 0;
      for (let x = -34; x <= 34; x += 7.5) {
        dummy.position.set(x, 1.1, 17.5);
        dummy.scale.set(2.4, 2.2, 2.0);
        dummy.updateMatrix();
        bastionsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      bastionsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [shared]);

  useEffect(() => {
    return () => {
      shared.sandstone.dispose();
      shared.sandstoneDark.dispose();
      shared.sandstoneTrim.dispose();
      shared.goldMat.dispose();
      shared.floorMat.dispose();
      shared.lawnMat.dispose();
      shared.moatMat.dispose();
      shared.unitBox.dispose();
      shared.domeGeo.dispose();
      shared.finialGeo.dispose();
      shared.grivaGeo.dispose();
    };
  }, [shared]);

  return (
    <group position={[0, 0, 0]}>
      {/* Main sandstone temple courtyard floor */}
      <mesh
        geometry={shared.unitBox}
        material={shared.floorMat}
        position={[-3.5, 0.12, 0]}
        scale={[38, 0.24, 21.5]}
      />

      {/* Eastern emerald lawn courtyard flanking the entrance Gopuram */}
      <mesh
        geometry={shared.unitBox}
        material={shared.lawnMat}
        position={[20, 0.08, 0]}
        scale={[11.5, 0.16, 22.5]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.floorMat}
        position={[20, 0.11, 0]}
        scale={[3.2, 0.22, 11.0]}
      />

      {/* Foreground outer fortification wall & moat strip (matching scene12.jpg bottom) */}
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[0, 0.95, 17.2]}
        scale={[74, 1.9, 1.5]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.moatMat}
        position={[0, 0.03, 19.6]}
        scale={[78, 0.06, 3.0]}
      />
      <instancedMesh
        ref={bastionsRef}
        args={[shared.unitBox, shared.sandstone, 10]}
        frustumCulled={false}
      />

      {/* Colonnaded rectangular prakaram compound walls */}
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[-4, 1.1, -10.5]}
        scale={[38, 2.2, 1.7]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[-4, 1.1, 10.5]}
        scale={[38, 2.2, 1.7]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[-22.5, 1.1, 0]}
        scale={[1.8, 2.2, 22.4]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[14.5, 1.1, -5.8]}
        scale={[1.8, 2.2, 10.8]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneDark}
        position={[14.5, 1.1, 5.8]}
        scale={[1.8, 2.2, 10.8]}
      />
      <instancedMesh
        ref={cloisterPillarsRef}
        args={[shared.unitBox, shared.sandstoneTrim, 34]}
        frustumCulled={false}
      />

      {/* HERO LANDMARK — 13-tier Brihadeeswarar Srivimana (left-center) */}
      <group position={[-12.2, 0.24, -0.4]}>
        {/* Broad plinth base */}
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneDark}
          position={[0, 1.6, 0]}
          scale={[7.8, 3.2, 7.8]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneTrim}
          position={[0, 3.25, 0]}
          scale={[8.2, 0.35, 8.2]}
        />

        {/* Stepped pyramidal tiers */}
        {vimanaTiers.tiers.map((tier, idx) => (
          <group key={idx}>
            <mesh
              geometry={shared.unitBox}
              material={tier.trim ? shared.sandstone : shared.sandstoneTrim}
              position={[0, tier.y, 0]}
              scale={[tier.width, tier.height, tier.width]}
            />
            <mesh
              geometry={shared.unitBox}
              material={shared.sandstoneDark}
              position={[0, tier.y - tier.height * 0.42, 0]}
              scale={[tier.width + 0.32, 0.16, tier.width + 0.32]}
            />
          </group>
        ))}

        {/* Octagonal Griva neck + monolithic Shikhara dome + Golden Kalasa finial */}
        <mesh
          geometry={shared.grivaGeo}
          material={shared.sandstoneTrim}
          position={[0, vimanaTiers.topY + 0.45, 0]}
        />
        <mesh
          geometry={shared.domeGeo}
          material={shared.sandstone}
          position={[0, vimanaTiers.topY + 1.15, 0]}
          scale={[1.45, 1.1, 1.45]}
        />
        <mesh
          geometry={shared.finialGeo}
          material={shared.goldMat}
          position={[0, vimanaTiers.topY + 2.75, 0]}
        />
      </group>

      {/* Adjoining Ardha-Mandapa & Maha-Mandapa pillared halls */}
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstone}
        position={[-5.4, 1.6, -0.4]}
        scale={[6.8, 2.8, 5.4]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstoneTrim}
        position={[-5.4, 3.08, -0.4]}
        scale={[7.1, 0.28, 5.7]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstone}
        position={[0.1, 1.25, -0.4]}
        scale={[4.8, 2.1, 4.4]}
      />

      {/* Nandi Pavilion centered inside courtyard */}
      <group position={[6.5, 0.24, -0.4]}>
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneDark}
          position={[0, 0.6, 0]}
          scale={[3.2, 1.2, 2.8]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneTrim}
          position={[0, 1.9, 0]}
          scale={[2.9, 0.35, 2.5]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstone}
          position={[0, 1.35, 0]}
          scale={[2.3, 0.9, 1.9]}
        />
      </group>

      {/* Small secondary shrine north-center */}
      <mesh
        geometry={shared.unitBox}
        material={shared.sandstone}
        position={[0.8, 1.2, -5.8]}
        scale={[2.4, 2.0, 2.2]}
      />

      {/* Inner Rajarajan Gopuram gateway */}
      <group position={[14.5, 0.24, -0.4]}>
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneDark}
          position={[0, 1.1, 0]}
          scale={[3.6, 2.2, 5.6]}
        />
        {gopuramTiers.tiers.slice(0, 4).map((tier, idx) => (
          <mesh
            key={idx}
            geometry={shared.unitBox}
            material={idx % 2 === 0 ? shared.sandstone : shared.sandstoneTrim}
            position={[0, tier.y, 0]}
            scale={[tier.w * 0.92, tier.h * 0.92, tier.d * 0.92]}
          />
        ))}
      </group>

      {/* Outer Eastern Keralantakan Gopuram (right landmark in scene12.jpg) */}
      <group position={[24.8, 0.2, 0.2]}>
        <mesh
          geometry={shared.unitBox}
          material={shared.sandstoneDark}
          position={[0, 1.0, 0]}
          scale={[3.9, 2.0, 6.0]}
        />
        {gopuramTiers.tiers.map((tier, idx) => (
          <mesh
            key={idx}
            geometry={shared.unitBox}
            material={idx % 2 === 0 ? shared.sandstone : shared.sandstoneTrim}
            position={[0, tier.y, 0]}
            scale={[tier.w, tier.h, tier.d]}
          />
        ))}
        <mesh
          geometry={shared.unitBox}
          material={shared.goldMat}
          position={[0, gopuramTiers.topY + 0.3, 0]}
          scale={[0.55, 0.45, 1.8]}
        />
      </group>
    </group>
  );
}
