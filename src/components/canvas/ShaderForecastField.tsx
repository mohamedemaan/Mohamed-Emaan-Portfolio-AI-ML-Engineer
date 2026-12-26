import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTION_WAYPOINTS } from '../../data/portfolioData';
import { QualityTier, scrollStore } from '../../lib/scrollStore';

interface ShaderForecastFieldProps {
  qualityTier: QualityTier;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uAmplitude;
  uniform float uPointerX;
  uniform float uPointerY;
  uniform float uPixelRatio;

  attribute float aAnomaly;
  attribute float aPhase;

  varying float vElevation;
  varying float vAnomaly;
  varying float vEdgeFade;

  void main() {
    vec3 pos = position;

    // Smooth wave field echoing time-series forecasting curves
    float primaryWave = sin(pos.x * 0.52 + uTime * 0.72) * cos(pos.z * 0.48 + uTime * 0.54);
    float trendCurve = sin((pos.x + pos.z) * 0.28 - uTime * 0.36) * 0.52;

    // Subtle pointer magnetic ripple
    vec2 pointerWorld = vec2(uPointerX * 5.2, -uPointerY * 3.8);
    float distToPointer = length(pos.xz - pointerWorld);
    float ripple = exp(-distToPointer * distToPointer * 0.14) * sin(distToPointer * 2.2 - uTime * 2.6) * 0.55;

    // Sparse anomaly spikes echoing flagged data anomalies
    float anomalySpike = aAnomaly * (0.58 + sin(uTime * 2.8 + aPhase) * 0.24);

    float elevation = (primaryWave + trendCurve) * 0.62 * uAmplitude + ripple + anomalySpike;
    pos.y += elevation;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = length(pos.xz);
    vEdgeFade = 1.0 - smoothstep(4.5, 9.6, dist);
    vElevation = elevation;
    vAnomaly = aAnomaly;

    float baseSize = mix(18.0, 42.0, aAnomaly);
    float depthScale = baseSize * uPixelRatio / max(1.0, -mvPosition.z);
    gl_PointSize = clamp(depthScale * (0.85 + 0.3 * (primaryWave + 1.0)), 1.5, 18.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uAccentShift;

  varying float vElevation;
  varying float vAnomaly;
  varying float vEdgeFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing circular sprite falloff
    float core = smoothstep(0.5, 0.08, d);
    float halo = smoothstep(0.5, 0.0, d) * 0.45;

    vec3 deepIndigo = vec3(0.31, 0.27, 0.90);
    vec3 electricCyan = vec3(0.22, 0.74, 0.97);
    vec3 neuralViolet = vec3(0.55, 0.36, 0.96);
    vec3 emeraldSignal = vec3(0.20, 0.83, 0.60);

    float crest = smoothstep(-0.35, 0.85, vElevation);
    vec3 lowColor = mix(deepIndigo, neuralViolet, uAccentShift * 0.65);
    vec3 baseColor = mix(lowColor, electricCyan, crest);
    vec3 finalColor = mix(baseColor, emeraldSignal, vAnomaly * 0.92);

    float alpha = (core + halo) * vEdgeFade * mix(0.62, 0.98, max(crest, vAnomaly));
    gl_FragColor = vec4(finalColor * (1.0 + vAnomaly * 0.35), alpha);
  }
`;

export function ShaderForecastField({ qualityTier }: ShaderForecastFieldProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const smoothedAmp = useRef(1.0);
  const smoothedShift = useRef(0.0);

  const gridCols = qualityTier === 'lite' ? 32 : qualityTier === 'balanced' ? 46 : 62;
  const gridRows = qualityTier === 'lite' ? 24 : qualityTier === 'balanced' ? 34 : 44;

  const { geometry, ringOuterGeo, ringInnerGeo } = useMemo(() => {
    const count = gridCols * gridRows;
    const positions = new Float32Array(count * 3);
    const anomalies = new Float32Array(count);
    const phases = new Float32Array(count);

    let idx = 0;
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        positions[idx * 3] = (c - (gridCols - 1) / 2) * 0.31;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = (r - (gridRows - 1) / 2) * 0.31;

        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        anomalies[idx] = frac > 0.948 ? 1.0 : 0.0;
        phases[idx] = frac * Math.PI * 2.0;
        idx++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aAnomaly', new THREE.BufferAttribute(anomalies, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const segments = qualityTier === 'lite' ? 48 : 96;
    const outer = new THREE.RingGeometry(5.85, 5.885, segments);
    const inner = new THREE.RingGeometry(4.15, 4.175, segments);

    return { geometry: geo, ringOuterGeo: outer, ringInnerGeo: inner };
  }, [gridCols, gridRows, qualityTier]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 1.0 },
      uAccentShift: { value: 0.0 },
      uPointerX: { value: 0 },
      uPointerY: { value: 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.75) : 1,
      },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      ringOuterGeo.dispose();
      ringInnerGeo.dispose();
    };
  }, [geometry, ringOuterGeo, ringInnerGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mat = materialRef.current;
    const waypoint = SECTION_WAYPOINTS[scrollStore.activeSection];

    smoothedAmp.current = THREE.MathUtils.lerp(smoothedAmp.current, waypoint.waveAmplitude, dt * 2.5);
    smoothedShift.current = THREE.MathUtils.lerp(smoothedShift.current, waypoint.accentShift, dt * 2.2);

    if (mat) {
      mat.uniforms.uTime.value =
        qualityTier === 'lite' ? state.clock.elapsedTime * 0.45 : state.clock.elapsedTime;
      mat.uniforms.uAmplitude.value = smoothedAmp.current;
      mat.uniforms.uAccentShift.value = smoothedShift.current;
      mat.uniforms.uPointerX.value = THREE.MathUtils.lerp(
        mat.uniforms.uPointerX.value,
        qualityTier === 'lite' ? 0 : scrollStore.pointerX,
        dt * 4.0
      );
      mat.uniforms.uPointerY.value = THREE.MathUtils.lerp(
        mat.uniforms.uPointerY.value,
        qualityTier === 'lite' ? 0 : scrollStore.pointerY,
        dt * 4.0
      );
    }

    if (ringOuterRef.current) {
      ringOuterRef.current.rotation.z += dt * (qualityTier === 'lite' ? 0.04 : 0.11);
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.rotation.z -= dt * (qualityTier === 'lite' ? 0.05 : 0.14);
    }
  });

  return (
    <group position={[0, -1.55, 0]}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <mesh ref={ringOuterRef} geometry={ringOuterGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.14} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ringInnerRef} geometry={ringInnerGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]}>
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
