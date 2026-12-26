import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTION_WAYPOINTS, SectionId } from '../../data/portfolioData';

interface NeuralForecastFieldProps {
  activeSection: SectionId;
  liteMode: boolean;
}

const dummy = new THREE.Object3D();
const tempColor = new THREE.Color();

export function NeuralForecastField({ activeSection, liteMode }: NeuralForecastFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const gridCols = liteMode ? 28 : 48;
  const gridRows = liteMode ? 20 : 34;
  const totalCount = gridCols * gridRows;

  const { basePositions, anomalyFlags } = useMemo(() => {
    const positions = new Float32Array(totalCount * 3);
    const anomalies = new Uint8Array(totalCount);

    let idx = 0;
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const x = (c - gridCols / 2) * 0.36;
        const z = (r - gridRows / 2) * 0.36;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;

        // Deterministic sparse anomaly spikes echoing SalesMind's 434 flagged anomalies
        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        anomalies[idx] = frac > 0.945 ? 1 : 0;
        idx++;
      }
    }
    return { basePositions: positions, anomalyFlags: anomalies };
  }, [gridCols, gridRows, totalCount]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.elapsedTime;
    const amp = SECTION_WAYPOINTS[activeSection].waveAmplitude;

    for (let i = 0; i < totalCount; i++) {
      const x = basePositions[i * 3];
      const z = basePositions[i * 3 + 2];
      const isAnomaly = anomalyFlags[i] === 1;

      const primaryWave = Math.sin(x * 0.55 + t * 0.9) * Math.cos(z * 0.5 + t * 0.65);
      const trendCurve = Math.sin((x + z) * 0.32 - t * 0.45) * 0.55;
      const anomalyBoost = isAnomaly ? 0.55 + Math.sin(t * 3.2 + i) * 0.22 : 0;

      const y = (primaryWave + trendCurve) * 0.68 * amp + anomalyBoost;

      dummy.position.set(x, y, z);
      const scale = isAnomaly ? 1.55 : 0.72 + (primaryWave + 1) * 0.22;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (isAnomaly) {
        tempColor.set('#34D399'); // Emerald anomaly signal
      } else if (y > 0.28) {
        tempColor.set('#38BDF8'); // Electric cyan forecast peak
      } else {
        tempColor.set('#4F46E5'); // Deep neural indigo trough
      }
      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
    }
  });

  return (
    <group position={[0, -0.85, 0]}>
      <instancedMesh
        key={`${gridCols}-${gridRows}`}
        ref={meshRef}
        args={[undefined, undefined, totalCount]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.042, liteMode ? 6 : 10, liteMode ? 6 : 10]} />
        <meshStandardMaterial
          roughness={0.28}
          metalness={0.65}
          emissive="#0EA5E9"
          emissiveIntensity={0.25}
        />
      </instancedMesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <ringGeometry args={[5.4, 5.44, liteMode ? 48 : 96]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
