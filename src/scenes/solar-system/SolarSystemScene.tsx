import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRandom, randGaussian, randRange, UNIVERSE_MASTER_SEED } from '../universe/prng';
import {
  CORE_HALO_FRAGMENT_SHADER,
  CORE_HALO_VERTEX_SHADER,
  GALAXY_STAR_FRAGMENT_SHADER,
  GALAXY_STAR_VERTEX_SHADER,
} from '../universe/shaders/galaxyShaders';
import type { UniverseActState, UniverseQualityConfig } from '../universe/types';
import { OrbitPath } from './OrbitPath';
import { Planet } from './Planet';
import { PLANET_CONFIGS, SOLAR_SYSTEM_ORIGIN, SUN_CONFIG } from './planetConfig';
import { createSunSurfaceTexture } from './proceduralTextures';

interface SolarSystemSceneProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

/**
 * M02 — Solar System (Scenes 04, 05, 06).
 *
 * Mounted inside the existing shared Universe WebGL canvas at SOLAR_SYSTEM_ORIGIN
 * so M01 -> M02 transitions continuously along -Z with zero hard cuts and only
 * one WebGL context active at a time.
 *
 * Performance:
 * - Single shared SphereGeometry across all eight planets.
 * - Single Sun pointLight + subtle ambient fill (zero dynamic shadows).
 * - Analytical GLSL Sun corona billboard (zero EffectComposer / bloom FBOs).
 * - Compact asteroid belt rendered as 1 THREE.Points draw call.
 */
export function SolarSystemScene({
  config,
  actStateRef,
  reducedMotion,
}: SolarSystemSceneProps) {
  const { gl, camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const sunHaloRef = useRef<THREE.Mesh>(null);
  const sunOuterRef = useRef<THREE.Mesh>(null);

  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const sunHaloMatRef = useRef<THREE.ShaderMaterial>(null);
  const sunOuterMatRef = useRef<THREE.ShaderMaterial>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const dustBandMatRef = useRef<THREE.ShaderMaterial>(null);
  const beltMatRef = useRef<THREE.ShaderMaterial>(null);

  // Mutable reveal values read by child OrbitPath and Planet components with zero React re-renders
  const revealRef = useRef<number>(0);
  const orbitRevealRef = useRef<number>(0);
  const earthFocusRef = useRef<number>(0);
  const asiaGlowRef = useRef<number>(0);
  const indiaRevealRef = useRef<number>(0);
  const tnRevealRef = useRef<number>(0);

  const sphereSegments = config.tier === 'lite' ? 20 : config.tier === 'balanced' ? 28 : 36;
  const earthSegments = config.tier === 'lite' ? 36 : config.tier === 'balanced' ? 48 : 64;
  const earthTexWidth = config.tier === 'lite' ? 512 : 1024;
  const earthTexHeight = config.tier === 'lite' ? 256 : 512;
  const orbitSegments = config.tier === 'lite' ? 72 : 120;
  const ringSegments = config.tier === 'lite' ? 40 : 72;
  const beltCount = config.tier === 'lite' ? 260 : config.tier === 'balanced' ? 520 : 850;

  const sharedSphereGeo = useMemo(
    () => new THREE.SphereGeometry(1, sphereSegments, sphereSegments),
    [sphereSegments]
  );
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const sunTexture = useMemo(() => createSunSurfaceTexture(), []);

  const pixelRatio = useMemo(
    () => Math.min(gl.getPixelRatio(), config.dpr[1]),
    [gl, config.dpr]
  );

  // Subtle asteroid belt between Mars (18.2) and Jupiter (25.0) for orbital depth
  const beltGeo = useMemo(() => {
    const rng = createSeededRandom(UNIVERSE_MASTER_SEED + 6100);
    const positions = new Float32Array(beltCount * 3);
    const colors = new Float32Array(beltCount * 3);
    const sizes = new Float32Array(beltCount);
    const alphas = new Float32Array(beltCount);
    const phases = new Float32Array(beltCount);
    const radii = new Float32Array(beltCount);

    const warmRock = new THREE.Color('#C8B49E');
    const coolRock = new THREE.Color('#8E98A8');
    const work = new THREE.Color();

    for (let i = 0; i < beltCount; i++) {
      const angle = rng() * Math.PI * 2;
      const r = randRange(rng, 19.6, 22.8);
      const i3 = i * 3;
      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = randGaussian(rng, 0, 0.35);
      positions[i3 + 2] = Math.sin(angle) * (r * 0.93);

      work.copy(warmRock).lerp(coolRock, rng());
      colors[i3] = work.r;
      colors[i3 + 1] = work.g;
      colors[i3 + 2] = work.b;

      sizes[i] = randRange(rng, 0.65, 1.85);
      alphas[i] = randRange(rng, 0.24, 0.62);
      phases[i] = rng() * 10.0;
      radii[i] = r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geo.computeBoundingSphere();
    return geo;
  }, [beltCount]);

  const sunHaloUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.95 },
      uInnerColor: { value: new THREE.Color(SUN_CONFIG.coreColor) },
      uMidColor: { value: new THREE.Color(SUN_CONFIG.midColor) },
      uOuterColor: { value: new THREE.Color(SUN_CONFIG.outerColor) },
    }),
    []
  );

  const sunOuterUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.42 },
      uInnerColor: { value: new THREE.Color('#FFD97D') },
      uMidColor: { value: new THREE.Color('#C2571A') },
      uOuterColor: { value: new THREE.Color('#1E293B') },
    }),
    []
  );

  const dustBandUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.28 },
      uInnerColor: { value: new THREE.Color('#D6B89C') },
      uMidColor: { value: new THREE.Color('#64748B') },
      uOuterColor: { value: new THREE.Color('#0F172A') },
    }),
    []
  );

  const beltUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: 6.5 },
      uSpinSpeed: { value: reducedMotion ? 0 : 0.032 },
      uOpacity: { value: 0.65 },
    }),
    [pixelRatio, reducedMotion]
  );

  useEffect(() => {
    return () => {
      sharedSphereGeo.dispose();
      planeGeo.dispose();
      beltGeo.dispose();
      sunTexture?.dispose();
      sunMatRef.current?.dispose();
      sunHaloMatRef.current?.dispose();
      sunOuterMatRef.current?.dispose();
      dustBandMatRef.current?.dispose();
      beltMatRef.current?.dispose();
    };
  }, [sharedSphereGeo, planeGeo, beltGeo, sunTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const act = actStateRef.current;
    const reveal = act.solarReveal;
    revealRef.current = reveal;
    earthFocusRef.current = act.earthFocus;
    asiaGlowRef.current = act.asiaGlow;
    indiaRevealRef.current = act.indiaReveal;
    tnRevealRef.current = act.tnReveal;
    // Gently fade thin silver orbit lines as the camera approaches Earth in M03/M04
    orbitRevealRef.current = reveal * (1.0 - act.earthFocus * 0.96);

    if (groupRef.current) {
      groupRef.current.visible = reveal > 0.002 && act.thanjavurReveal < 0.5;
    }

    if (sunMeshRef.current && !reducedMotion) {
      sunMeshRef.current.rotation.y += dt * 0.035;
    }

    if (sunMatRef.current) {
      sunMatRef.current.opacity = reveal;
    }
    if (sunHaloMatRef.current) {
      sunHaloMatRef.current.uniforms.uTime.value = t;
      sunHaloMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (sunOuterMatRef.current) {
      sunOuterMatRef.current.uniforms.uTime.value = t;
      sunOuterMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (dustBandMatRef.current) {
      dustBandMatRef.current.uniforms.uTime.value = t;
      dustBandMatRef.current.uniforms.uReveal.value = reveal;
    }
    if (beltMatRef.current) {
      beltMatRef.current.uniforms.uTime.value = t;
      beltMatRef.current.uniforms.uReveal.value = reveal;
    }

    if (pointLightRef.current) {
      pointLightRef.current.intensity = SUN_CONFIG.lightIntensity * reveal;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.24 * reveal;
    }

    if (sunHaloRef.current) {
      sunHaloRef.current.quaternion.copy(camera.quaternion);
    }
    if (sunOuterRef.current) {
      sunOuterRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[
        SOLAR_SYSTEM_ORIGIN[0],
        SOLAR_SYSTEM_ORIGIN[1],
        SOLAR_SYSTEM_ORIGIN[2],
      ]}
      visible={false}
    >
      {/* Single warm solar light illuminating planetary day sides + subtle silhouette fill */}
      <pointLight
        ref={pointLightRef}
        position={[0, 0, 0]}
        intensity={0}
        decay={0}
        color={SUN_CONFIG.lightColor}
      />
      <ambientLight ref={ambientLightRef} intensity={0} color="#64748B" />

      {/* Subtle warm-slate ecliptic dust glow inspired by scene4.jpg & scene6.jpg */}
      <mesh
        geometry={planeGeo}
        rotation={[-Math.PI / 2.25, 0, 0.28]}
        scale={[118, 42, 1]}
        position={[0, -0.4, -18]}
        renderOrder={0}
      >
        <shaderMaterial
          ref={dustBandMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={dustBandUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Asteroid belt between Mars and Jupiter */}
      <points geometry={beltGeo} frustumCulled={false} renderOrder={2}>
        <shaderMaterial
          ref={beltMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_STAR_FRAGMENT_SHADER}
          uniforms={beltUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Sun core + dual-layer analytical corona billboards (zero bloom pass cost) */}
      <mesh
        ref={sunMeshRef}
        geometry={sharedSphereGeo}
        scale={[SUN_CONFIG.radius, SUN_CONFIG.radius, SUN_CONFIG.radius]}
        renderOrder={3}
      >
        <meshBasicMaterial
          ref={sunMatRef}
          map={sunTexture ?? undefined}
          color={sunTexture ? '#FFF7D6' : SUN_CONFIG.midColor}
          transparent
          opacity={0}
        />
      </mesh>

      <mesh
        ref={sunHaloRef}
        geometry={planeGeo}
        scale={[SUN_CONFIG.haloScale, SUN_CONFIG.haloScale, 1]}
        renderOrder={4}
      >
        <shaderMaterial
          ref={sunHaloMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={sunHaloUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh
        ref={sunOuterRef}
        geometry={planeGeo}
        scale={[SUN_CONFIG.outerCoronaScale, SUN_CONFIG.outerCoronaScale, 1]}
        renderOrder={2}
      >
        <shaderMaterial
          ref={sunOuterMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={sunOuterUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Eight procedural elliptical orbital paths & planets */}
      {PLANET_CONFIGS.map((planet, index) => (
        <group key={planet.id}>
          <OrbitPath
            planet={planet}
            revealRef={orbitRevealRef}
            segments={orbitSegments}
          />
          <Planet
            planet={planet}
            index={index}
            sharedSphereGeo={sharedSphereGeo}
            revealRef={revealRef}
            earthFocusRef={earthFocusRef}
            asiaGlowRef={asiaGlowRef}
            indiaRevealRef={indiaRevealRef}
            tnRevealRef={tnRevealRef}
            reducedMotion={reducedMotion}
            ringSegments={ringSegments}
            earthSegments={earthSegments}
            earthTexWidth={earthTexWidth}
            earthTexHeight={earthTexHeight}
          />
        </group>
      ))}
    </group>
  );
}
