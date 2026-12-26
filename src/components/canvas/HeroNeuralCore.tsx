import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { QualityTier, scrollStore } from '../../lib/scrollStore';

interface HeroNeuralCoreProps {
  qualityTier: QualityTier;
}

const NODE_COUNT_BY_TIER: Record<QualityTier, number> = {
  high: 28,
  balanced: 18,
  lite: 10,
};

export function HeroNeuralCore({ qualityTier }: HeroNeuralCoreProps) {
  const { size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const outerShellRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const isHovered = useRef(false);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodeCount = NODE_COUNT_BY_TIER[qualityTier];

  const {
    outerGeo,
    innerGeo,
    coreSphereGeo,
    ringAGeo,
    ringBGeo,
    ringCGeo,
    nodeGeo,
    nodeSeeds,
  } = useMemo(() => {
    const outer = new THREE.IcosahedronGeometry(1.42, qualityTier === 'lite' ? 0 : 1);
    const inner = new THREE.OctahedronGeometry(0.86, 0);
    const core = new THREE.SphereGeometry(0.42, qualityTier === 'lite' ? 16 : 32, qualityTier === 'lite' ? 16 : 32);
    const rA = new THREE.TorusGeometry(2.05, 0.014, 12, qualityTier === 'lite' ? 64 : 120);
    const rB = new THREE.TorusGeometry(2.38, 0.01, 12, qualityTier === 'lite' ? 64 : 120);
    const rC = new THREE.TorusGeometry(1.74, 0.008, 10, qualityTier === 'lite' ? 48 : 96);
    const nGeo = new THREE.SphereGeometry(0.048, 8, 8);

    const seeds = Array.from({ length: nodeCount }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.65 + (i % 3) * 0.34;
      const speed = 0.25 + (i % 5) * 0.08;
      const isSignal = i % 5 === 0;
      return { phi, theta, radius, speed, isSignal };
    });

    return {
      outerGeo: outer,
      innerGeo: inner,
      coreSphereGeo: core,
      ringAGeo: rA,
      ringBGeo: rB,
      ringCGeo: rC,
      nodeGeo: nGeo,
      nodeSeeds: seeds,
    };
  }, [qualityTier, nodeCount]);

  useEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    const color = new THREE.Color();
    for (let i = 0; i < nodeSeeds.length; i++) {
      if (nodeSeeds[i].isSignal) {
        color.set('#34D399');
      } else if (i % 2 === 0) {
        color.set('#38BDF8');
      } else {
        color.set('#A78BFA');
      }
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [nodeSeeds]);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      innerGeo.dispose();
      coreSphereGeo.dispose();
      ringAGeo.dispose();
      ringBGeo.dispose();
      ringCGeo.dispose();
      nodeGeo.dispose();
    };
  }, [outerGeo, innerGeo, coreSphereGeo, ringAGeo, ringBGeo, ringCGeo, nodeGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const group = groupRef.current;
    if (!group) return;

    const progress = scrollStore.scrollProgress;
    const isNarrow = size.width < 900;
    const hoverBoost = isHovered.current || scrollStore.hoveredCore ? 1.09 : 1.0;

    // Position right of Hero copy on desktop; recede and shift gracefully during scroll
    const heroX = isNarrow ? 0 : 2.55;
    const heroY = isNarrow ? 1.05 : 0.35;
    const targetX = THREE.MathUtils.lerp(heroX, 0.15, Math.min(1, progress * 2.2));
    const targetY = THREE.MathUtils.lerp(heroY, 0.85, Math.min(1, progress * 1.8));
    const targetZ = THREE.MathUtils.lerp(0.35, -3.2, Math.min(1, progress * 2.0));

    const floatY = qualityTier === 'lite' ? 0 : Math.sin(t * 0.9) * 0.12;
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, dt * 3.0);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY + floatY, dt * 3.0);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, dt * 3.0);

    // Subtle pointer tracking tilt
    const px = qualityTier === 'lite' ? 0 : scrollStore.pointerX;
    const py = qualityTier === 'lite' ? 0 : scrollStore.pointerY;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, px * 0.42 + t * 0.08, dt * 2.4);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -py * 0.24, dt * 2.4);

    // Scale gently based on viewport and scroll depth
    const baseScale = isNarrow ? 0.58 : 0.78;
    const scrollScale = THREE.MathUtils.lerp(baseScale, baseScale * 0.72, Math.min(1, progress * 1.9));
    const nextScale = THREE.MathUtils.lerp(group.scale.x, scrollScale * hoverBoost, dt * 3.8);
    group.scale.setScalar(nextScale);

    const spinMult = qualityTier === 'lite' ? 0.3 : isHovered.current ? 1.55 : 1.0;

    if (outerShellRef.current) {
      outerShellRef.current.rotation.y += dt * 0.18 * spinMult;
      outerShellRef.current.rotation.z -= dt * 0.09 * spinMult;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.x -= dt * 0.34 * spinMult;
      innerCoreRef.current.rotation.y += dt * 0.26 * spinMult;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.22 * spinMult;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * 0.19 * spinMult;
    }
    if (ringCRef.current) {
      ringCRef.current.rotation.x += dt * 0.28 * spinMult;
    }

    const mesh = nodesRef.current;
    if (mesh) {
      for (let i = 0; i < nodeSeeds.length; i++) {
        const s = nodeSeeds[i];
        const angle = s.theta + t * s.speed * spinMult * 0.45;
        const r = s.radius + Math.sin(t * 1.3 + i) * 0.06;
        dummy.position.set(
          r * Math.sin(s.phi) * Math.cos(angle),
          r * Math.cos(s.phi),
          r * Math.sin(s.phi) * Math.sin(angle)
        );
        const pulse = s.isSignal ? 1.25 + Math.sin(t * 3.2 + i) * 0.28 : 0.9;
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[2.35, 0.35, 0.35]}
      onPointerOver={() => {
        isHovered.current = true;
      }}
      onPointerOut={() => {
        isHovered.current = false;
      }}
    >
      {/* Glowing nucleus */}
      <mesh geometry={coreSphereGeo}>
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#6366F1"
          emissiveIntensity={1.6}
          roughness={0.18}
          metalness={0.85}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Inner neural octahedron */}
      <mesh ref={innerCoreRef} geometry={innerGeo}>
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={0.65}
          roughness={0.22}
          metalness={0.75}
          wireframe
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Outer icosahedral wireframe cage */}
      <mesh ref={outerShellRef} geometry={outerGeo}>
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#38BDF8"
          emissiveIntensity={0.45}
          wireframe
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Orbital precision rings */}
      <mesh ref={ringARef} geometry={ringAGeo} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.42} />
      </mesh>
      <mesh ref={ringBRef} geometry={ringBGeo} rotation={[Math.PI / 1.9, -0.55, 0.2]}>
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.34} />
      </mesh>
      <mesh ref={ringCRef} geometry={ringCGeo} rotation={[0.4, Math.PI / 4, 0.3]}>
        <meshBasicMaterial color="#34D399" transparent opacity={0.28} />
      </mesh>

      {/* Orbiting neural nodes */}
      <instancedMesh
        key={nodeCount}
        ref={nodesRef}
        args={[nodeGeo, undefined, nodeCount]}
        frustumCulled={false}
      >
        <meshBasicMaterial transparent opacity={0.92} />
      </instancedMesh>
    </group>
  );
}
