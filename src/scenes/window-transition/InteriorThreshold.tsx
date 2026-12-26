import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HERO_HOUSE_CONFIG } from '../sleeping-town/sleepingTownConfig';
import { WINDOW_OPENING_CONFIG } from './windowTransitionConfig';

interface InteriorThresholdProps {
  interiorRevealRef: MutableRefObject<number>;
  enableLocalLight: boolean;
}

/**
 * Lightweight procedural plaster gradient texture so the back wall shows a soft
 * warm lamp-wash falloff and corner darkening even on `lite` tier (zero lights).
 */
function createBackWallTexture(size = 256): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Base warm plaster
  ctx.fillStyle = '#5B4631';
  ctx.fillRect(0, 0, size, size);

  // Soft warm ambient glow from upper-center ceiling fixture
  const glow = ctx.createRadialGradient(
    size * 0.48,
    size * 0.34,
    size * 0.04,
    size * 0.48,
    size * 0.42,
    size * 0.62
  );
  glow.addColorStop(0.0, '#E8C592');
  glow.addColorStop(0.32, '#B68E5E');
  glow.addColorStop(0.68, '#6B5139');
  glow.addColorStop(1.0, '#362A20');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Subtle vertical corner vignette for crisp architectural depth
  const leftShade = ctx.createLinearGradient(0, 0, size * 0.22, 0);
  leftShade.addColorStop(0.0, 'rgba(18, 16, 22, 0.58)');
  leftShade.addColorStop(1.0, 'rgba(18, 16, 22, 0)');
  ctx.fillStyle = leftShade;
  ctx.fillRect(0, 0, size * 0.22, size);

  const rightShade = ctx.createLinearGradient(size, 0, size * 0.76, 0);
  rightShade.addColorStop(0.0, 'rgba(20, 28, 44, 0.55)');
  rightShade.addColorStop(1.0, 'rgba(20, 28, 44, 0)');
  ctx.fillStyle = rightShade;
  ctx.fillRect(size * 0.76, 0, size * 0.24, size);

  // Lower wall dado shade
  const bottomShade = ctx.createLinearGradient(0, size * 0.65, 0, size);
  bottomShade.addColorStop(0.0, 'rgba(20, 14, 10, 0)');
  bottomShade.addColorStop(1.0, 'rgba(20, 14, 10, 0.42)');
  ctx.fillStyle = bottomShade;
  ctx.fillRect(0, size * 0.65, size, size * 0.35);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Lightweight procedural South Indian cement / vitrified floor tile texture
 * so perspective depth converges crisply toward the back wall.
 */
function createFloorTileTexture(size = 256): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#4B3E34';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile checkerboard variation
  const tiles = 4;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#57483C' : '#4E4035';
      ctx.fillRect(x * step + 1, y * step + 1, step - 2, step - 2);
    }
  }

  // Soft warm central reflection strip leading forward
  const sheen = ctx.createRadialGradient(
    size * 0.5,
    size * 0.52,
    size * 0.05,
    size * 0.5,
    size * 0.52,
    size * 0.58
  );
  sheen.addColorStop(0.0, 'rgba(255, 206, 138, 0.22)');
  sheen.addColorStop(1.0, 'rgba(18, 16, 22, 0.35)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Grout lines
  ctx.strokeStyle = 'rgba(24, 18, 14, 0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Minimal hollow interior room threshold inside the exact upper-floor volume
 * of the hero house (M08 — Scene 14).
 *
 * Strictly NO desk, NO monitor, NO developer character, NO VS Code — only
 * warm muted South Indian plaster walls, tiled cement floor, beamed ceiling,
 * cornice & baseboard trim, inner window sill, subtle cool night-spill contrast,
 * and a soft warm ceiling lamp-wash gradient so the room reads clearly as an
 * architectural interior even on `lite` tier (zero extra PointLights).
 */
export function InteriorThreshold({
  interiorRevealRef,
  enableLocalLight,
}: InteriorThresholdProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const shared = useMemo(() => {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const backWallTex = createBackWallTexture(256);
    const floorTex = createFloorTileTexture(256);

    const wallBackMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      map: backWallTex,
      transparent: true,
      opacity: 1,
    });
    const wallLeftMat = new THREE.MeshStandardMaterial({
      color: '#9C8A76',
      emissive: '#3D2D1E',
      emissiveIntensity: 0.42,
      roughness: 0.94,
      metalness: 0.0,
    });
    const wallRightMat = new THREE.MeshStandardMaterial({
      color: '#8890A0',
      emissive: '#222A3B',
      emissiveIntensity: 0.4,
      roughness: 0.94,
      metalness: 0.0,
    });
    const floorMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      map: floorTex,
      transparent: true,
      opacity: 1,
    });
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: '#C9BFA9',
      emissive: '#3E362C',
      emissiveIntensity: 0.55,
      roughness: 0.95,
      metalness: 0.0,
    });
    const beamMat = new THREE.MeshStandardMaterial({
      color: '#5C4F43',
      emissive: '#1D1813',
      emissiveIntensity: 0.4,
      roughness: 0.9,
      metalness: 0.02,
    });
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: '#2F251E',
      emissive: '#120E0B',
      emissiveIntensity: 0.25,
      roughness: 0.9,
      metalness: 0.02,
    });
    const sillMat = new THREE.MeshStandardMaterial({
      color: '#3A2A1E',
      roughness: 0.85,
      metalness: 0.05,
    });
    const lampFixtureMat = new THREE.MeshBasicMaterial({
      color: '#FFE3B0',
      transparent: true,
      opacity: 0.85,
    });
    // Subtle warm dado/trim strip along back wall for crisp horizontal scale cue
    const trimBandMat = new THREE.MeshBasicMaterial({
      color: '#2E231A',
      transparent: true,
      opacity: 0.85,
    });

    return {
      unitBox,
      backWallTex,
      floorTex,
      wallBackMat,
      wallLeftMat,
      wallRightMat,
      floorMat,
      ceilingMat,
      beamMat,
      baseboardMat,
      sillMat,
      lampFixtureMat,
      trimBandMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      shared.unitBox.dispose();
      shared.backWallTex?.dispose();
      shared.floorTex?.dispose();
      shared.wallBackMat.dispose();
      shared.wallLeftMat.dispose();
      shared.wallRightMat.dispose();
      shared.floorMat.dispose();
      shared.ceilingMat.dispose();
      shared.beamMat.dispose();
      shared.baseboardMat.dispose();
      shared.sillMat.dispose();
      shared.lampFixtureMat.dispose();
      shared.trimBandMat.dispose();
    };
  }, [shared]);

  useFrame(() => {
    const reveal = interiorRevealRef.current;
    if (groupRef.current) {
      groupRef.current.visible = reveal > 0.01;
    }
    if (lightRef.current) {
      lightRef.current.intensity = reveal * 5.2;
    }
    const bright = 0.42 + reveal * 0.58;
    shared.wallBackMat.color.setRGB(bright, bright * 0.96, bright * 0.91);
    shared.floorMat.color.setRGB(bright * 0.94, bright * 0.9, bright * 0.86);
    shared.wallLeftMat.emissiveIntensity = 0.25 + reveal * 0.45;
    shared.wallRightMat.emissiveIntensity = 0.25 + reveal * 0.42;
    shared.ceilingMat.emissiveIntensity = 0.34 + reveal * 0.5;
    shared.lampFixtureMat.opacity = 0.35 + reveal * 0.6;
  });

  const { roomWidth, roomDepth, roomCenterZ, floorY, ceilingY, frontWallThickness } =
    WINDOW_OPENING_CONFIG;
  const h = ceilingY - floorY;
  const midY = floorY + h * 0.5;
  const extT = frontWallThickness; // 0.24 exterior shell wall thickness
  const wallT = 0.12;
  const innerW = roomWidth - extT * 2; // 5.32
  const innerD = roomDepth - extT * 2; // 3.82
  const backZ = roomCenterZ - roomDepth * 0.5 + extT + wallT * 0.5; // -2.05 (flush inside ext wall -2.11)
  const backFaceZ = backZ + wallT * 0.5; // -1.99
  const sideX = roomWidth * 0.5 - extT - wallT * 0.5; // 2.60 (flush inside ext walls +-2.66)
  const sideInnerX = sideX - wallT * 0.5; // 2.54
  const innerFrontZ = roomCenterZ + roomDepth * 0.5 - extT;

  return (
    <group ref={groupRef} visible={false}>
      {/* Floor slab with South Indian tile grid texture */}
      <mesh
        geometry={shared.unitBox}
        material={shared.floorMat}
        position={[0, floorY + 0.03, roomCenterZ]}
        scale={[innerW, 0.06, innerD]}
      />
      {/* Ceiling slab */}
      <mesh
        geometry={shared.unitBox}
        material={shared.ceilingMat}
        position={[0, ceilingY - 0.04, roomCenterZ]}
        scale={[innerW, 0.08, innerD]}
      />
      {/* Two shallow architectural ceiling beams for unmistakable perspective depth */}
      <mesh
        geometry={shared.unitBox}
        material={shared.beamMat}
        position={[0, ceilingY - 0.14, roomCenterZ - 0.75]}
        scale={[innerW, 0.14, 0.2]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.beamMat}
        position={[0, ceilingY - 0.14, roomCenterZ + 0.45]}
        scale={[innerW, 0.14, 0.2]}
      />
      {/* Subtle flush warm ceiling light panel (minimal, no furniture) */}
      <mesh
        geometry={shared.unitBox}
        material={shared.lampFixtureMat}
        position={[-0.08, ceilingY - 0.095, roomCenterZ - 0.12]}
        scale={[0.85, 0.03, 0.16]}
      />

      {/* Back interior wall with soft warm lamp-wash & corner vignette texture */}
      <mesh
        geometry={shared.unitBox}
        material={shared.wallBackMat}
        position={[0, midY, backZ]}
        scale={[innerW, h, wallT]}
      />
      {/* Subtle recessed architectural wall frame lines on back wall */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimBandMat}
        position={[0, floorY + 0.96, backFaceZ + 0.015]}
        scale={[innerW - 0.24, 0.035, 0.03]}
      />
      {/* Crisp dark baseboard & cornice along back wall */}
      <mesh
        geometry={shared.unitBox}
        material={shared.baseboardMat}
        position={[0, floorY + 0.13, backFaceZ + 0.02]}
        scale={[innerW - wallT * 2, 0.18, 0.04]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.beamMat}
        position={[0, ceilingY - 0.13, backFaceZ + 0.025]}
        scale={[innerW - wallT * 2, 0.1, 0.05]}
      />

      {/* Left (warm) & Right (cool-tinted) interior plaster walls + baseboards & cornices */}
      <mesh
        geometry={shared.unitBox}
        material={shared.wallLeftMat}
        position={[-sideX, midY, roomCenterZ]}
        scale={[wallT, h, innerD]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.wallRightMat}
        position={[sideX, midY, roomCenterZ]}
        scale={[wallT, h, innerD]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.baseboardMat}
        position={[-(sideInnerX - 0.02), floorY + 0.13, roomCenterZ]}
        scale={[0.04, 0.18, innerD - wallT * 2]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.baseboardMat}
        position={[sideInnerX - 0.02, floorY + 0.13, roomCenterZ]}
        scale={[0.04, 0.18, innerD - wallT * 2]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.beamMat}
        position={[-(sideInnerX - 0.025), ceilingY - 0.13, roomCenterZ]}
        scale={[0.05, 0.1, innerD - wallT * 2]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.beamMat}
        position={[sideInnerX - 0.025, ceilingY - 0.13, roomCenterZ]}
        scale={[0.05, 0.1, innerD - wallT * 2]}
      />

      {/* Inner corner shadow pilasters so left/right junctions pop */}
      <mesh
        geometry={shared.unitBox}
        material={shared.baseboardMat}
        position={[-(sideInnerX - 0.02), midY, backFaceZ + 0.02]}
        scale={[0.05, h, 0.05]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.baseboardMat}
        position={[sideInnerX - 0.02, midY, backFaceZ + 0.02]}
        scale={[0.05, h, 0.05]}
      />

      {/* Inner recessed wooden window sill ledge for realistic crossing depth */}
      <mesh
        geometry={shared.unitBox}
        material={shared.sillMat}
        position={[
          HERO_HOUSE_CONFIG.windowLocalX,
          HERO_HOUSE_CONFIG.windowLocalY - HERO_HOUSE_CONFIG.windowHeight * 0.5 - 0.05,
          innerFrontZ + 0.04,
        ]}
        scale={[HERO_HOUSE_CONFIG.windowWidth + 0.24, 0.07, 0.34]}
      />

      {/* Optional single gentle warm interior room light (high/balanced only; 0 on lite) */}
      {enableLocalLight && (
        <pointLight
          ref={lightRef}
          position={[0.4, ceilingY - 0.4, roomCenterZ - 0.15]}
          intensity={0}
          distance={7.5}
          decay={2}
          color="#FFD194"
        />
      )}
    </group>
  );
}
