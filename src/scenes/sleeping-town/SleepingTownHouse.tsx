import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteriorThreshold } from '../window-transition/InteriorThreshold';
import { HERO_HOUSE_CONFIG } from './sleepingTownConfig';

function createWindowHaloTexture(size = 128): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 212, 138, 0.72)');
  grad.addColorStop(0.28, 'rgba(255, 168, 72, 0.34)');
  grad.addColorStop(0.62, 'rgba(218, 120, 42, 0.08)');
  grad.addColorStop(1.0, 'rgba(218, 120, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface SleepingTownHouseProps {
  windowGlowRef: MutableRefObject<number>;
  paneFadeRef: MutableRefObject<number>;
  interiorRevealRef: MutableRefObject<number>;
  enableWindowLight: boolean;
  enableWindowHalo: boolean;
}

/**
 * Dedicated two-storey South Indian residential house shared by M07 & M08.
 *
 * Option A — REAL geometric upper-floor window opening (4 front-wall segments
 * framing an actual hole) so the camera physically crosses from the night street
 * straight into the hollow warm `InteriorThreshold` room with zero blocking wall,
 * zero duplicate window, and zero scene-switch teleport.
 */
export function SleepingTownHouse({
  windowGlowRef,
  paneFadeRef,
  interiorRevealRef,
  enableWindowLight,
  enableWindowHalo,
}: SleepingTownHouseProps) {
  const glassMeshRef = useRef<THREE.Mesh>(null);
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const mullionGroupRef = useRef<THREE.Group>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const haloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const localLightRef = useRef<THREE.PointLight>(null);

  const haloTex = useMemo(
    () => (enableWindowHalo ? createWindowHaloTexture(128) : null),
    [enableWindowHalo]
  );

  const shared = useMemo(() => {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const tankGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.95, 12);
    const planeGeo = new THREE.PlaneGeometry(1, 1);

    const plasterLower = new THREE.MeshStandardMaterial({
      color: '#C7BDAE',
      roughness: 0.92,
      metalness: 0.02,
    });
    const plasterUpper = new THREE.MeshStandardMaterial({
      color: '#B8C2C8',
      roughness: 0.9,
      metalness: 0.02,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#8E8880',
      roughness: 0.94,
      metalness: 0.02,
    });
    const compoundMat = new THREE.MeshStandardMaterial({
      color: '#9C9488',
      roughness: 0.95,
      metalness: 0.0,
    });
    const darkWood = new THREE.MeshStandardMaterial({
      color: '#2A1E17',
      roughness: 0.88,
      metalness: 0.08,
    });
    const mullionMat = new THREE.MeshStandardMaterial({
      color: '#2A1E17',
      roughness: 0.88,
      transparent: true,
      opacity: 1,
    });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: '#0D1628',
      roughness: 0.35,
      metalness: 0.35,
    });
    const metalGate = new THREE.MeshStandardMaterial({
      color: '#1E2530',
      roughness: 0.55,
      metalness: 0.6,
    });
    const tankMat = new THREE.MeshStandardMaterial({
      color: '#2D3A4B',
      roughness: 0.72,
      metalness: 0.1,
    });

    return {
      unitBox,
      tankGeo,
      planeGeo,
      plasterLower,
      plasterUpper,
      trimMat,
      compoundMat,
      darkWood,
      mullionMat,
      darkGlass,
      metalGate,
      tankMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      haloTex?.dispose();
      shared.unitBox.dispose();
      shared.tankGeo.dispose();
      shared.planeGeo.dispose();
      shared.plasterLower.dispose();
      shared.plasterUpper.dispose();
      shared.trimMat.dispose();
      shared.compoundMat.dispose();
      shared.darkWood.dispose();
      shared.mullionMat.dispose();
      shared.darkGlass.dispose();
      shared.metalGate.dispose();
      shared.tankMat.dispose();
      glassMatRef.current?.dispose();
      haloMatRef.current?.dispose();
    };
  }, [haloTex, shared]);

  useFrame(() => {
    const glow = windowGlowRef.current;
    const paneOpacity = Math.max(0, 1.0 - paneFadeRef.current);

    // Strictly zero daytime emissive glow during Scene 12 golden hour
    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = glow * 1.18;
      glassMatRef.current.opacity = paneOpacity;
    }
    if (glassMeshRef.current) {
      glassMeshRef.current.visible = paneOpacity > 0.008;
    }
    shared.mullionMat.opacity = paneOpacity;
    if (mullionGroupRef.current) {
      mullionGroupRef.current.visible = paneOpacity > 0.008;
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity = glow * 0.7 * paneOpacity;
    }
    if (haloMeshRef.current) {
      haloMeshRef.current.visible = glow * paneOpacity > 0.008;
    }
    if (localLightRef.current) {
      localLightRef.current.intensity = glow * 4.2 * (0.4 + 0.6 * paneOpacity);
    }
  });

  const [hx, hy, hz] = HERO_HOUSE_CONFIG.position;
  const { width, depth, groundFloorHeight, upperFloorHeight, windowWidth, windowHeight } =
    HERO_HOUSE_CONFIG;
  const slabY = groundFloorHeight + 0.12;
  const upperBaseY = slabY + 0.12; // 3.04
  const upperY = upperBaseY + upperFloorHeight * 0.5; // 4.34
  const roofY = upperBaseY + upperFloorHeight; // 5.64
  const upperW = width - 0.6; // 5.8
  const upperD = depth - 0.5; // 4.3
  const upperZ = HERO_HOUSE_CONFIG.upperOffsetZ; // -0.2
  const wallT = 0.24;
  const frontWallZ = upperZ + upperD * 0.5 - wallT * 0.5; // +1.83
  const winY = HERO_HOUSE_CONFIG.windowLocalY; // 4.32
  const winZ = upperZ + upperD * 0.5 - 0.02; // +1.93 (outer face flush)

  // Real geometric front-wall cutout math around [windowWidth x windowHeight]
  const sideW = (upperW - windowWidth) * 0.5; // 2.125
  const sideX = windowWidth * 0.5 + sideW * 0.5; // 1.8375
  const sillH = winY - windowHeight * 0.5 - upperBaseY; // 0.705
  const lintelH = roofY - (winY + windowHeight * 0.5); // 0.745

  return (
    <group position={[hx, hy, hz]}>
      {/* Plot concrete yard pad */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, 0.04, 1.0]}
        scale={[width + 3.0, 0.08, depth + 5.8]}
      />

      {/* Ground floor solid volume */}
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterLower}
        position={[0, groundFloorHeight * 0.5, 0]}
        scale={[width, groundFloorHeight, depth]}
      />

      {/* Ground floor veranda porch roof & front door (dark/sleeping) */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, groundFloorHeight - 0.12, depth * 0.5 + 0.55]}
        scale={[width * 0.62, 0.2, 1.1]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.darkWood}
        position={[-0.95, 1.08, depth * 0.5 + 0.04]}
        scale={[1.05, 2.1, 0.09]}
      />
      {/* Unlit ground-floor window */}
      <mesh
        geometry={shared.unitBox}
        material={shared.darkWood}
        position={[1.45, 1.48, depth * 0.5 + 0.04]}
        scale={[1.25, 1.05, 0.09]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.darkGlass}
        position={[1.45, 1.48, depth * 0.5 + 0.06]}
        scale={[1.05, 0.85, 0.06]}
      />

      {/* First-floor concrete slab & upper floor balcony ledge */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, slabY, 0.25]}
        scale={[width + 0.35, 0.24, depth + 0.95]}
      />

      {/* HOLLOW UPPER FLOOR — Back, Left, Right exterior walls */}
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[0, upperY, upperZ - upperD * 0.5 + wallT * 0.5]}
        scale={[upperW, upperFloorHeight, wallT]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[-(upperW * 0.5 - wallT * 0.5), upperY, upperZ]}
        scale={[wallT, upperFloorHeight, upperD]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[upperW * 0.5 - wallT * 0.5, upperY, upperZ]}
        scale={[wallT, upperFloorHeight, upperD]}
      />

      {/* FRONT WALL WITH ACTUAL GEOMETRIC WINDOW OPENING (4 segments) */}
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[-sideX, upperY, frontWallZ]}
        scale={[sideW, upperFloorHeight, wallT]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[sideX, upperY, frontWallZ]}
        scale={[sideW, upperFloorHeight, wallT]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[0, upperBaseY + sillH * 0.5, frontWallZ]}
        scale={[windowWidth, sillH, wallT]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[0, roofY - lintelH * 0.5, frontWallZ]}
        scale={[windowWidth, lintelH, wallT]}
      />

      {/* Slightly lowered front balcony parapet rail so window sill stays 100% unobstructed */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, slabY + 0.34, depth * 0.5 + 0.66]}
        scale={[width + 0.25, 0.46, 0.12]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.metalGate}
        position={[0, slabY + 0.6, depth * 0.5 + 0.66]}
        scale={[width + 0.25, 0.07, 0.14]}
      />

      {/* Flat terrace slab + parapet wall */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, roofY + 0.1, upperZ]}
        scale={[width - 0.2, 0.2, depth - 0.1]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[0, roofY + 0.42, upperZ + (depth - 0.2) * 0.5]}
        scale={[width - 0.2, 0.46, 0.16]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterUpper}
        position={[0, roofY + 0.42, upperZ - (depth - 0.2) * 0.5]}
        scale={[width - 0.2, 0.46, 0.16]}
      />

      {/* Staircase headroom box & rooftop water tank */}
      <mesh
        geometry={shared.unitBox}
        material={shared.plasterLower}
        position={[-1.7, roofY + 1.05, -0.8]}
        scale={[1.8, 1.7, 1.9]}
      />
      <mesh
        geometry={shared.tankGeo}
        material={shared.tankMat}
        position={[1.75, roofY + 0.68, -0.95]}
      />

      {/* Front compound wall & small iron entrance gate */}
      <mesh
        geometry={shared.unitBox}
        material={shared.compoundMat}
        position={[-2.95, 0.65, 5.25]}
        scale={[3.2, 1.3, 0.22]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.compoundMat}
        position={[2.95, 0.65, 5.25]}
        scale={[3.2, 1.3, 0.22]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.compoundMat}
        position={[-4.55, 0.65, 1.1]}
        scale={[0.22, 1.3, 8.5]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.compoundMat}
        position={[4.55, 0.65, 1.1]}
        scale={[0.22, 1.3, 8.5]}
      />
      <mesh
        geometry={shared.unitBox}
        material={shared.metalGate}
        position={[0, 0.62, 5.25]}
        scale={[2.65, 1.15, 0.08]}
      />

      {/* Sunshade lintel above the upper-floor illuminated window */}
      <mesh
        geometry={shared.unitBox}
        material={shared.trimMat}
        position={[0, winY + windowHeight * 0.5 + 0.14, winZ + 0.22]}
        scale={[windowWidth + 0.48, 0.12, 0.42]}
      />

      {/* HERO UPPER-FLOOR WINDOW — 4 perimeter casing bars around the REAL opening */}
      <group position={[HERO_HOUSE_CONFIG.windowLocalX, winY, winZ]}>
        <mesh
          geometry={shared.unitBox}
          material={shared.darkWood}
          position={[-(windowWidth * 0.5 + 0.045), 0, -0.06]}
          scale={[0.09, windowHeight + 0.16, 0.28]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.darkWood}
          position={[windowWidth * 0.5 + 0.045, 0, -0.06]}
          scale={[0.09, windowHeight + 0.16, 0.28]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.darkWood}
          position={[0, windowHeight * 0.5 + 0.04, -0.06]}
          scale={[windowWidth + 0.18, 0.08, 0.28]}
        />
        <mesh
          geometry={shared.unitBox}
          material={shared.darkWood}
          position={[0, -(windowHeight * 0.5 + 0.04), -0.06]}
          scale={[windowWidth + 0.18, 0.08, 0.28]}
        />

        {/* Warm glowing pane (fades gently to 0 opacity right before camera crosses plane) */}
        <mesh
          ref={glassMeshRef}
          geometry={shared.planeGeo}
          position={[0, 0, 0.01]}
          scale={[windowWidth, windowHeight, 1]}
        >
          <meshStandardMaterial
            ref={glassMatRef}
            color="#FFD79A"
            emissive="#FFA845"
            emissiveIntensity={0}
            roughness={0.72}
            metalness={0}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>

        {/* Cross window mullions (fade smoothly with pane so lens never clips them) */}
        <group ref={mullionGroupRef}>
          <mesh
            geometry={shared.unitBox}
            material={shared.mullionMat}
            position={[0, 0, 0.03]}
            scale={[0.055, windowHeight, 0.04]}
          />
          <mesh
            geometry={shared.unitBox}
            material={shared.mullionMat}
            position={[0, 0.04, 0.03]}
            scale={[windowWidth, 0.05, 0.04]}
          />
        </group>

        {/* Soft feather-edged additive warm halo */}
        {enableWindowHalo && haloTex && (
          <mesh
            ref={haloMeshRef}
            geometry={shared.planeGeo}
            position={[0, 0, 0.14]}
            scale={[4.4, 3.6, 1]}
          >
            <meshBasicMaterial
              ref={haloMatRef}
              map={haloTex}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}

        {/* Single gentle warm bounce light illuminating upper balcony & facade */}
        {enableWindowLight && (
          <pointLight
            ref={localLightRef}
            position={[0, 0.1, 1.35]}
            intensity={0}
            distance={8.5}
            decay={2}
            color="#FFB861"
          />
        )}
      </group>

      {/* M08 — Minimal hollow interior room threshold revealed strictly through the real window */}
      <InteriorThreshold
        interiorRevealRef={interiorRevealRef}
        enableLocalLight={enableWindowLight}
      />
    </group>
  );
}
