import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createSeededRandom, UNIVERSE_MASTER_SEED } from '../universe/prng';
import {
  STREET_EXCLUSION_BOUNDS,
} from '../sleeping-town/sleepingTownConfig';
import {
  TEMPLE_COMPOUND_BOUNDS,
  THANJAVUR_COUNTS_BY_TIER,
  THANJAVUR_PALETTE,
  THANJAVUR_TERRAIN_SIZE,
} from './thanjavurConfig';
import type { QualityTier } from '../../lib/scrollStore';

/**
 * Generates a single compact procedural terrain + Cauvery Delta agricultural
 * patchwork + road network CanvasTexture for Thanjavur (zero external assets).
 */
function createDeltaGroundTexture(size = 512): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 12121);

  // Base fertile Cauvery Delta green-olive terrain
  ctx.fillStyle = '#536A42';
  ctx.fillRect(0, 0, size, size);

  // Distant flat agricultural patchwork fields (warm harvest gold, muted green, earth brown)
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 12 + rng() * 44;
    const h = 8 + rng() * 28;
    const roll = rng();
    ctx.fillStyle =
      roll < 0.36
        ? '#455F34'
        : roll < 0.62
        ? '#677C46'
        : roll < 0.82
        ? '#8D8556'
        : '#6F6146';
    ctx.globalAlpha = 0.45 + rng() * 0.35;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1;

  // Urban warm concrete ground footprint (upper-right & far-left matching scene12.jpg)
  ctx.fillStyle = 'rgba(138, 122, 102, 0.55)';
  ctx.fillRect(size * 0.56, size * 0.14, size * 0.36, size * 0.38);
  ctx.fillRect(size * 0.08, size * 0.18, size * 0.28, size * 0.34);

  // Subtle dusty road network (main horizontal & vertical avenues)
  ctx.strokeStyle = 'rgba(176, 158, 132, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.63);
  ctx.lineTo(size, size * 0.63);
  ctx.moveTo(size * 0.65, 0);
  ctx.lineTo(size * 0.65, size);
  ctx.moveTo(size * 0.28, 0);
  ctx.lineTo(size * 0.28, size * 0.56);
  ctx.stroke();

  // Secondary streets in town area
  ctx.strokeStyle = 'rgba(164, 148, 124, 0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const sy = size * (0.14 + i * 0.028);
    ctx.beginPath();
    ctx.moveTo(size * 0.56, sy);
    ctx.lineTo(size * 0.92, sy);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const sx = size * (0.56 + i * 0.03);
    ctx.beginPath();
    ctx.moveTo(sx, size * 0.14);
    ctx.lineTo(sx, size * 0.52);
    ctx.stroke();
  }

  // Lush dark-green temple grove collar immediately behind north wall
  const groveGrad = ctx.createRadialGradient(
    size * 0.48,
    size * 0.4,
    8,
    size * 0.48,
    size * 0.4,
    size * 0.16
  );
  groveGrad.addColorStop(0, 'rgba(38, 72, 34, 0.85)');
  groveGrad.addColorStop(1, 'rgba(38, 72, 34, 0)');
  ctx.fillStyle = groveGrad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function isInsideTempleExclusion(x: number, z: number): boolean {
  const inTemple =
    x >= TEMPLE_COMPOUND_BOUNDS.minX &&
    x <= TEMPLE_COMPOUND_BOUNDS.maxX &&
    z >= TEMPLE_COMPOUND_BOUNDS.minZ &&
    z <= TEMPLE_COMPOUND_BOUNDS.maxZ;
  const inHeroStreet =
    x >= STREET_EXCLUSION_BOUNDS.minX &&
    x <= STREET_EXCLUSION_BOUNDS.maxX &&
    z >= STREET_EXCLUSION_BOUNDS.minZ &&
    z <= STREET_EXCLUSION_BOUNDS.maxZ;
  return inTemple || inHeroStreet;
}

interface ThanjavurCityProps {
  qualityTier: QualityTier;
}

/**
 * Lightweight instanced Thanjavur urban environment:
 * - Single textured Cauvery Delta terrain plane
 * - InstancedMesh South Indian flat-roof concrete buildings (warm cream/pastel)
 * - InstancedMesh rooftop parapet / water-tank boxes
 * - InstancedMesh tropical foliage crowns & coconut palm silhouettes
 */
export function ThanjavurCity({ qualityTier }: ThanjavurCityProps) {
  const counts = THANJAVUR_COUNTS_BY_TIER[qualityTier];

  const buildingsRef = useRef<THREE.InstancedMesh>(null);
  const rooftopsRef = useRef<THREE.InstancedMesh>(null);
  const treesRef = useRef<THREE.InstancedMesh>(null);
  const palmTrunksRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownsRef = useRef<THREE.InstancedMesh>(null);

  const groundTex = useMemo(() => createDeltaGroundTexture(512), []);

  const shared = useMemo(() => {
    const terrainGeo = new THREE.PlaneGeometry(
      THANJAVUR_TERRAIN_SIZE.width,
      THANJAVUR_TERRAIN_SIZE.depth
    );
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const treeGeo = new THREE.IcosahedronGeometry(1, 1);
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 1, 6);
    const palmCrownGeo = new THREE.ConeGeometry(1.15, 0.72, 7);

    const terrainMat = new THREE.MeshStandardMaterial({
      map: groundTex ?? undefined,
      color: groundTex ? '#ffffff' : '#536A42',
      roughness: 0.96,
      metalness: 0.0,
    });
    const buildingMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.88,
      metalness: 0.04,
    });
    const roofDetailMat = new THREE.MeshStandardMaterial({
      color: '#B8A692',
      roughness: 0.92,
      metalness: 0.04,
    });
    const treeMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.94,
      metalness: 0.0,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#6E553F',
      roughness: 0.95,
      metalness: 0.0,
    });
    const palmCrownMat = new THREE.MeshStandardMaterial({
      color: '#3D7336',
      roughness: 0.92,
      metalness: 0.0,
    });

    return {
      terrainGeo,
      boxGeo,
      treeGeo,
      trunkGeo,
      palmCrownGeo,
      terrainMat,
      buildingMat,
      roofDetailMat,
      treeMat,
      trunkMat,
      palmCrownMat,
    };
  }, [groundTex]);

  useEffect(() => {
    const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 12345);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // 1. Seeded South Indian low-rise flat-roof concrete town blocks
    if (buildingsRef.current && rooftopsRef.current) {
      let placed = 0;
      let roofIdx = 0;
      let attempts = 0;
      const roofMax = Math.floor(counts.buildings * 0.45);

      while (placed < counts.buildings && attempts < counts.buildings * 6) {
        attempts++;
        // Concentrate main town on upper-right & left flanks matching scene12.jpg
        const zone = rng();
        let x: number;
        let z: number;
        if (zone < 0.56) {
          x = 12 + rng() * 78;
          z = -84 + rng() * 68;
        } else if (zone < 0.84) {
          x = -86 + rng() * 54;
          z = -78 + rng() * 72;
        } else {
          x = -46 + rng() * 94;
          z = -86 + rng() * 48;
        }

        if (isInsideTempleExclusion(x, z)) continue;
        // Keep a thin visual margin along main foreground horizontal road
        if (Math.abs(z - 28.5) < 4.0) continue;

        const w = 1.6 + rng() * 3.1;
        const d = 1.6 + rng() * 2.9;
        const h = 1.15 + Math.pow(rng(), 1.8) * 2.85; // predominantly 1-3 storeys

        dummy.position.set(x, h * 0.5, z);
        dummy.rotation.set(0, (rng() - 0.5) * 0.25, 0);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        buildingsRef.current.setMatrixAt(placed, dummy.matrix);

        const pal = THANJAVUR_PALETTE.buildingColors;
        color.set(pal[Math.floor(rng() * pal.length)]);
        buildingsRef.current.setColorAt(placed, color);

        // Occasional rooftop parapet / concrete water-tank silhouette
        if (roofIdx < roofMax && rng() < 0.48) {
          dummy.position.set(
            x + (rng() - 0.5) * w * 0.35,
            h + 0.34,
            z + (rng() - 0.5) * d * 0.35
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.65 + rng() * 0.65, 0.55 + rng() * 0.35, 0.65 + rng() * 0.65);
          dummy.updateMatrix();
          rooftopsRef.current.setMatrixAt(roofIdx++, dummy.matrix);
        }

        placed++;
      }

      buildingsRef.current.count = placed;
      buildingsRef.current.instanceMatrix.needsUpdate = true;
      if (buildingsRef.current.instanceColor) {
        buildingsRef.current.instanceColor.needsUpdate = true;
      }
      rooftopsRef.current.count = roofIdx;
      rooftopsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Lush tropical tree canopy clusters (foreground belt, behind north wall, scattered town)
    if (treesRef.current) {
      let tIdx = 0;
      let attempts = 0;
      while (tIdx < counts.trees && attempts < counts.trees * 6) {
        attempts++;
        const zone = rng();
        let x: number;
        let z: number;
        if (zone < 0.28) {
          // Lush foreground green belt below the fortification moat (scene12.jpg bottom)
          x = -56 + rng() * 112;
          z = 22.5 + rng() * 11.5;
        } else if (zone < 0.62) {
          // Dense green grove right behind the north temple wall
          x = -34 + rng() * 62;
          z = -28 + rng() * 13;
        } else {
          x = -88 + rng() * 176;
          z = -84 + rng() * 98;
          if (isInsideTempleExclusion(x, z)) continue;
        }

        const rx = 1.6 + rng() * 2.2;
        const ry = 1.2 + rng() * 1.4;
        const rz = 1.6 + rng() * 2.2;

        dummy.position.set(x, ry * 0.72, z);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.set(rx, ry, rz);
        dummy.updateMatrix();
        treesRef.current.setMatrixAt(tIdx, dummy.matrix);

        const pal = THANJAVUR_PALETTE.foliageColors;
        color.set(pal[Math.floor(rng() * pal.length)]);
        treesRef.current.setColorAt(tIdx, color);
        tIdx++;
      }

      treesRef.current.count = tIdx;
      treesRef.current.instanceMatrix.needsUpdate = true;
      if (treesRef.current.instanceColor) {
        treesRef.current.instanceColor.needsUpdate = true;
      }
    }

    // 3. Slender South Indian coconut palms lining courtyard & front wall
    if (palmTrunksRef.current && palmCrownsRef.current) {
      let pIdx = 0;
      for (let i = 0; i < counts.palms; i++) {
        let x: number;
        let z: number;
        if (i < Math.floor(counts.palms * 0.45)) {
          x = -24 + (i / (counts.palms * 0.45)) * 42 + (rng() - 0.5) * 1.5;
          z = 12.8 + (rng() - 0.5) * 1.8;
        } else {
          x = -32 + rng() * 64;
          z = -18 + rng() * 34;
          if (x > -20 && x < 14 && z > -9 && z < 9) continue;
        }

        const h = 3.4 + rng() * 2.2;
        const leanX = (rng() - 0.5) * 0.14;
        const leanZ = (rng() - 0.5) * 0.14;

        dummy.position.set(x, h * 0.5, z);
        dummy.rotation.set(leanX, rng() * Math.PI, leanZ);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        palmTrunksRef.current.setMatrixAt(pIdx, dummy.matrix);

        dummy.position.set(x + leanZ * h * 0.4, h + 0.1, z - leanX * h * 0.4);
        dummy.rotation.set(0, rng() * Math.PI * 2, 0);
        dummy.scale.set(1.0 + rng() * 0.25, 1.0, 1.0 + rng() * 0.25);
        dummy.updateMatrix();
        palmCrownsRef.current.setMatrixAt(pIdx, dummy.matrix);
        pIdx++;
      }

      palmTrunksRef.current.count = pIdx;
      palmTrunksRef.current.instanceMatrix.needsUpdate = true;
      palmCrownsRef.current.count = pIdx;
      palmCrownsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [counts, shared]);

  useEffect(() => {
    return () => {
      groundTex?.dispose();
      shared.terrainGeo.dispose();
      shared.boxGeo.dispose();
      shared.treeGeo.dispose();
      shared.trunkGeo.dispose();
      shared.palmCrownGeo.dispose();
      shared.terrainMat.dispose();
      shared.buildingMat.dispose();
      shared.roofDetailMat.dispose();
      shared.treeMat.dispose();
      shared.trunkMat.dispose();
      shared.palmCrownMat.dispose();
    };
  }, [groundTex, shared]);

  return (
    <group>
      {/* Flat fertile Cauvery Delta ground + agricultural fields + roads */}
      <mesh
        geometry={shared.terrainGeo}
        material={shared.terrainMat}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -8]}
      />

      {/* Low-rise South Indian flat-roof concrete town */}
      <instancedMesh
        ref={buildingsRef}
        args={[shared.boxGeo, shared.buildingMat, counts.buildings]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={rooftopsRef}
        args={[shared.boxGeo, shared.roofDetailMat, Math.floor(counts.buildings * 0.45)]}
        frustumCulled={false}
      />

      {/* Lush tropical foliage canopy */}
      <instancedMesh
        ref={treesRef}
        args={[shared.treeGeo, shared.treeMat, counts.trees]}
        frustumCulled={false}
      />

      {/* Coconut palms */}
      <instancedMesh
        ref={palmTrunksRef}
        args={[shared.trunkGeo, shared.trunkMat, counts.palms]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={palmCrownsRef}
        args={[shared.palmCrownGeo, shared.palmCrownMat, counts.palms]}
        frustumCulled={false}
      />
    </group>
  );
}
