import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildSpiralGalaxyGeometries } from '../geometry/galaxyGeometry';
import { GALAXY_CONSTANTS } from '../qualityPresets';
import {
  CORE_HALO_FRAGMENT_SHADER,
  CORE_HALO_VERTEX_SHADER,
  GALAXY_DUST_FRAGMENT_SHADER,
  GALAXY_STAR_FRAGMENT_SHADER,
  GALAXY_STAR_VERTEX_SHADER,
} from '../shaders/galaxyShaders';
import type { UniverseActState, UniverseQualityConfig } from '../types';

interface SpiralGalaxyProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
}

/**
 * Complete procedural spiral galaxy system (Scene 02 — reference scene2.jpg):
 * - Logarithmic 4-arm stellar disk in dusty rose, pink, mauve & magenta-purple
 * - Dense warm-white/peach barred core bulge
 * - Interstellar plum/violet cosmic dust lanes & H-II ionized emission knots
 * - Multi-angle analytical core halo billboards (zero post-processing bloom cost)
 */
export function SpiralGalaxy({
  config,
  actStateRef,
  reducedMotion,
}: SpiralGalaxyProps) {
  const { gl, camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const coreBillboardRef = useRef<THREE.Mesh>(null);

  const starsMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const knotsMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreHaloMatRef = useRef<THREE.ShaderMaterial>(null);
  const diskGlowMatRef = useRef<THREE.ShaderMaterial>(null);

  const geos = useMemo(() => buildSpiralGalaxyGeometries(config), [config]);
  const haloPlaneGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const pixelRatio = useMemo(
    () => Math.min(gl.getPixelRatio(), config.dpr[1]),
    [gl, config.dpr]
  );

  const baseSpin = reducedMotion ? 0 : config.tier === 'lite' ? 0.045 : 0.068;

  const starsUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: Math.min(20, config.maxPointSize * 0.56) },
      uSpinSpeed: { value: baseSpin },
      uOpacity: { value: 0.96 },
    }),
    [pixelRatio, config.maxPointSize, baseSpin]
  );

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: Math.min(24, config.maxPointSize * 0.62) },
      uSpinSpeed: { value: baseSpin * 1.15 },
      uOpacity: { value: 0.56 },
    }),
    [pixelRatio, config.maxPointSize, baseSpin]
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: config.maxPointSize * 1.9 },
      uSpinSpeed: { value: baseSpin * 0.88 },
      uOpacity: { value: 0.92 },
    }),
    [pixelRatio, config.maxPointSize, baseSpin]
  );

  const knotsUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uMaxPointSize: { value: config.maxPointSize * 1.05 },
      uSpinSpeed: { value: baseSpin },
      uOpacity: { value: 0.88 },
    }),
    [pixelRatio, config.maxPointSize, baseSpin]
  );

  const coreHaloUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.58 },
      uInnerColor: { value: new THREE.Color('#FFF7F0') },
      uMidColor: { value: new THREE.Color('#F5A8C4') },
      uOuterColor: { value: new THREE.Color('#86198F') },
    }),
    []
  );

  const diskGlowUniforms = useMemo(
    () => ({
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uIntensity: { value: 0.44 },
      uInnerColor: { value: new THREE.Color('#E889AA') },
      uMidColor: { value: new THREE.Color('#9D3D8C') },
      uOuterColor: { value: new THREE.Color('#3B0764') },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geos.dispose();
      haloPlaneGeo.dispose();
      starsMatRef.current?.dispose();
      coreMatRef.current?.dispose();
      dustMatRef.current?.dispose();
      knotsMatRef.current?.dispose();
      coreHaloMatRef.current?.dispose();
      diskGlowMatRef.current?.dispose();
    };
  }, [geos, haloPlaneGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const act = actStateRef.current;
    const gReveal = act.galaxyReveal;
    const dReveal = act.galaxyReveal * 0.96;
    const cReveal = act.coreGlowReveal;

    if (groupRef.current) {
      groupRef.current.visible = gReveal > 0.002 || cReveal > 0.002;
      // Smooth continuous scale growth across Scene 02 inside the remapped M01 band (0.00-0.134)
      const m01Progress = Math.min(1, act.scrollProgress / 0.134);
      const scrollScale = reducedMotion ? 1.0 : 0.78 + m01Progress * 0.78;
      groupRef.current.scale.setScalar(scrollScale);
    }

    if (starsMatRef.current) {
      starsMatRef.current.uniforms.uTime.value = t;
      starsMatRef.current.uniforms.uReveal.value = gReveal;
    }
    if (coreMatRef.current) {
      coreMatRef.current.uniforms.uTime.value = t;
      coreMatRef.current.uniforms.uReveal.value = Math.min(1, gReveal * 1.12);
    }
    if (dustMatRef.current) {
      dustMatRef.current.uniforms.uTime.value = t;
      dustMatRef.current.uniforms.uReveal.value = dReveal;
    }
    if (knotsMatRef.current) {
      knotsMatRef.current.uniforms.uTime.value = t;
      knotsMatRef.current.uniforms.uReveal.value = gReveal;
    }
    if (coreHaloMatRef.current) {
      coreHaloMatRef.current.uniforms.uTime.value = t;
      coreHaloMatRef.current.uniforms.uReveal.value = cReveal;
    }
    if (diskGlowMatRef.current) {
      diskGlowMatRef.current.uniforms.uTime.value = t;
      diskGlowMatRef.current.uniforms.uReveal.value = dReveal;
    }

    // Billboard soft core flare toward camera
    if (coreBillboardRef.current) {
      coreBillboardRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group
      ref={groupRef}
      rotation={[GALAXY_CONSTANTS.tiltX, 0, GALAXY_CONSTANTS.tiltZ]}
    >
      {/* Flat soft galactic plane glow backing the spiral arms */}
      <mesh
        geometry={haloPlaneGeo}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[26, 26, 1]}
        position={[0, -0.08, 0]}
        renderOrder={-1}
      >
        <shaderMaterial
          ref={diskGlowMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={diskGlowUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Cosmic dust clouds (blue, indigo, purple & violet) */}
      <points geometry={geos.dust} frustumCulled={false} renderOrder={0}>
        <shaderMaterial
          ref={dustMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_DUST_FRAGMENT_SHADER}
          uniforms={dustUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* H-II ionized emission knots */}
      <points geometry={geos.knots} frustumCulled={false} renderOrder={1}>
        <shaderMaterial
          ref={knotsMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_DUST_FRAGMENT_SHADER}
          uniforms={knotsUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Primary spiral arm starfield */}
      <points geometry={geos.stars} frustumCulled={false} renderOrder={2}>
        <shaderMaterial
          ref={starsMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_STAR_FRAGMENT_SHADER}
          uniforms={starsUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Dense luminous barred core bulge */}
      <points geometry={geos.core} frustumCulled={false} renderOrder={3}>
        <shaderMaterial
          ref={coreMatRef}
          vertexShader={GALAXY_STAR_VERTEX_SHADER}
          fragmentShader={GALAXY_STAR_FRAGMENT_SHADER}
          uniforms={coreUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Analytical billboard halo for the glowing galactic core */}
      <mesh
        ref={coreBillboardRef}
        geometry={haloPlaneGeo}
        scale={[10.5, 10.5, 1]}
        renderOrder={4}
      >
        <shaderMaterial
          ref={coreHaloMatRef}
          vertexShader={CORE_HALO_VERTEX_SHADER}
          fragmentShader={CORE_HALO_FRAGMENT_SHADER}
          uniforms={coreHaloUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
