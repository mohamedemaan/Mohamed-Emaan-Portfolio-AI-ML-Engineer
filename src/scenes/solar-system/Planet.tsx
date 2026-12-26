import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EarthDetailShells } from '../earth/EarthDetailShells';
import { universeStore } from '../universe/qualityPresets';
import {
  computePlanetOrbitPosition,
  SOLAR_SYSTEM_ORIGIN,
  type PlanetConfig,
} from './planetConfig';
import { createPlanetTexture, createRingTexture } from './proceduralTextures';

const _yAxis = new THREE.Vector3(0, 1, 0);
const _tiltEuler = new THREE.Euler(0, 0, 0, 'XYZ');
const _spinQuat = new THREE.Quaternion();
const _earthQuat = new THREE.Quaternion();

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uReveal;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
    float glow = pow(rim, 3.0) * uIntensity * uReveal;
    gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.85));
  }
`;

interface PlanetProps {
  planet: PlanetConfig;
  index: number;
  sharedSphereGeo: THREE.SphereGeometry;
  revealRef: MutableRefObject<number>;
  earthFocusRef: MutableRefObject<number>;
  asiaGlowRef: MutableRefObject<number>;
  indiaRevealRef: MutableRefObject<number>;
  tnRevealRef: MutableRefObject<number>;
  reducedMotion: boolean;
  ringSegments: number;
  earthSegments: number;
  earthTexWidth: number;
  earthTexHeight: number;
}

/**
 * Procedural planet node reusing a shared SphereGeometry across seven planets.
 * Earth (Option A) upgrades directly in place to `EarthDetailShells` so there is
 * strictly ONE Earth entity across M02 (orbit) and M03 (Scenes 07-09 close-up).
 */
export function Planet({
  planet,
  index,
  sharedSphereGeo,
  revealRef,
  earthFocusRef,
  asiaGlowRef,
  indiaRevealRef,
  tnRevealRef,
  reducedMotion,
  ringSegments,
  earthSegments,
  earthTexWidth,
  earthTexHeight,
}: PlanetProps) {
  const isEarth = planet.id === 'earth';
  const orbitGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const spinAngleRef = useRef<number>(0);
  const orbitTimeRef = useRef<number>(0);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const atmoMatRef = useRef<THREE.ShaderMaterial>(null);
  const orbitPos = useRef({ x: 0, y: 0, z: 0 });

  const surfaceTexture = useMemo(
    () => (isEarth ? null : createPlanetTexture(planet, index)),
    [isEarth, planet, index]
  );

  const ringTexture = useMemo(
    () => (planet.rings ? createRingTexture(planet.rings) : null),
    [planet.rings]
  );

  // Build radial-UV-mapped RingGeometry so 1D concentric bands wrap cleanly around the planet
  const ringGeometry = useMemo(() => {
    if (!planet.rings) return null;
    const inner = planet.radius * planet.rings.innerRadiusFactor;
    const outer = planet.radius * planet.rings.outerRadiusFactor;
    const geo = new THREE.RingGeometry(inner, outer, ringSegments);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const span = Math.max(1e-5, outer - inner);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / span, 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }, [planet.radius, planet.rings, ringSegments]);

  const atmoUniforms = useMemo(
    () =>
      !isEarth && planet.atmosphereColor
        ? {
            uColor: { value: new THREE.Color(planet.atmosphereColor) },
            uIntensity: { value: planet.atmosphereIntensity ?? 0.6 },
            uReveal: { value: 0 },
          }
        : null,
    [isEarth, planet.atmosphereColor, planet.atmosphereIntensity]
  );

  useEffect(() => {
    return () => {
      surfaceTexture?.dispose();
      ringTexture?.dispose();
      ringGeometry?.dispose();
      matRef.current?.dispose();
      ringMatRef.current?.dispose();
      atmoMatRef.current?.dispose();
    };
  }, [surfaceTexture, ringTexture, ringGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const reveal = revealRef.current;

    // Gently calm Earth's orbital drift during M03 close-ups for steady framing
    const speedFactor = reducedMotion ? 0 : isEarth ? Math.max(0.04, 1 - earthFocusRef.current * 0.96) : 1.0;
    orbitTimeRef.current += dt * speedFactor;

    if (orbitGroupRef.current) {
      computePlanetOrbitPosition(planet, orbitTimeRef.current, orbitPos.current, 1.0);
      orbitGroupRef.current.position.set(
        orbitPos.current.x,
        orbitPos.current.y,
        orbitPos.current.z
      );
      orbitGroupRef.current.visible = reveal > 0.005;
    }

    if (spinGroupRef.current && !reducedMotion) {
      const spinFactor = isEarth ? Math.max(0.08, 1 - earthFocusRef.current * 0.92) : 1.0;
      spinAngleRef.current += dt * planet.spinSpeed * spinFactor;
      spinGroupRef.current.rotation.y = spinAngleRef.current;
    }

    // Publish exact live Earth world transform (zero allocations, zero 1-frame lag)
    if (isEarth) {
      universeStore.earthWorldPos[0] = SOLAR_SYSTEM_ORIGIN[0] + orbitPos.current.x;
      universeStore.earthWorldPos[1] = SOLAR_SYSTEM_ORIGIN[1] + orbitPos.current.y;
      universeStore.earthWorldPos[2] = SOLAR_SYSTEM_ORIGIN[2] + orbitPos.current.z;

      _tiltEuler.set(0, 0, planet.axialTilt);
      _earthQuat.setFromEuler(_tiltEuler);
      _spinQuat.setFromAxisAngle(_yAxis, spinAngleRef.current);
      _earthQuat.multiply(_spinQuat);

      universeStore.earthWorldQuat[0] = _earthQuat.x;
      universeStore.earthWorldQuat[1] = _earthQuat.y;
      universeStore.earthWorldQuat[2] = _earthQuat.z;
      universeStore.earthWorldQuat[3] = _earthQuat.w;
    }

    if (matRef.current) {
      matRef.current.opacity = reveal;
    }
    if (ringMatRef.current && planet.rings) {
      ringMatRef.current.opacity = planet.rings.opacity * reveal;
    }
    if (atmoMatRef.current) {
      atmoMatRef.current.uniforms.uReveal.value = reveal;
    }
  });

  return (
    <group ref={orbitGroupRef} rotation={[0, 0, planet.axialTilt]}>
      <group ref={spinGroupRef}>
        {isEarth ? (
          <EarthDetailShells
            revealRef={revealRef}
            asiaGlowRef={asiaGlowRef}
            indiaRevealRef={indiaRevealRef}
            tnRevealRef={tnRevealRef}
            reducedMotion={reducedMotion}
            segments={earthSegments}
            textureWidth={earthTexWidth}
            textureHeight={earthTexHeight}
          />
        ) : (
          <mesh
            geometry={sharedSphereGeo}
            scale={[planet.radius, planet.radius, planet.radius]}
            renderOrder={3}
          >
            <meshStandardMaterial
              ref={matRef}
              map={surfaceTexture ?? undefined}
              color={surfaceTexture ? '#ffffff' : planet.baseColor}
              roughness={planet.roughness}
              metalness={planet.metalness ?? 0.04}
              transparent
              opacity={0}
            />
          </mesh>
        )}
      </group>

      {!isEarth && planet.atmosphereColor && atmoUniforms && (
        <mesh
          geometry={sharedSphereGeo}
          scale={[planet.radius * 1.12, planet.radius * 1.12, planet.radius * 1.12]}
          renderOrder={4}
        >
          <shaderMaterial
            ref={atmoMatRef}
            vertexShader={ATMOSPHERE_VERTEX_SHADER}
            fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
            uniforms={atmoUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {ringGeometry && planet.rings && (
        <mesh
          geometry={ringGeometry}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={3}
        >
          <meshBasicMaterial
            ref={ringMatRef}
            map={ringTexture ?? undefined}
            color={ringTexture ? '#ffffff' : planet.rings.tint}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
