import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IndiaDetail } from '../india/IndiaDetail';
import { TamilNaduDetail } from '../tamil-nadu/TamilNaduDetail';
import { SOLAR_SYSTEM_ORIGIN } from '../solar-system/planetConfig';
import { EARTH_VISUAL_CONFIG } from './earthConfig';
import { createProceduralEarthTextures } from './proceduralEarthTextures';

const EARTH_SURFACE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const EARTH_SURFACE_FRAGMENT = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform vec3 uSunPos;
  uniform vec3 uCityTint;
  uniform vec3 uRimColor;
  uniform float uReveal;
  uniform float uAsiaGlow;
  uniform float uIndiaNight;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float ndl = dot(N, L);
    // Gently brighten the Asian face during Scene 09 so sapphire oceans & golden coastlines
    // always remain vividly legible regardless of Earth's live orbital angle (scene9.jpg)
    float dayMask = clamp(smoothstep(-0.18, 0.28, ndl) + uAsiaGlow * 0.52, 0.0, 1.0);
    float nightMask = 1.0 - smoothstep(-0.26, 0.14, ndl);

    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;

    // Gentle sunlit diffuse + cool deep-space fill so night side keeps silhouette depth
    float diffuse = max(ndl, 0.0) * 1.12 + 0.08;
    vec3 litDay = dayTex * diffuse;

    // Subtle ocean specular glint reflecting the Sun
    vec3 H = normalize(L + V);
    float oceanHint = clamp((dayTex.b - max(dayTex.r, dayTex.g)) * 3.0, 0.0, 1.0);
    float spec = pow(max(dot(N, H), 0.0), 34.0) * oceanHint * dayMask * 0.42;
    litDay += vec3(0.75, 0.88, 1.0) * spec;

    // Golden city lights glow strongly on the night side (Scene 07) AND gently
    // illuminate Asia's coasts/cities during the Scene 09 horizon pass (scene9.jpg)
    float cityWeight = max(nightMask * 1.15, uAsiaGlow * 0.92);
    vec3 nightGlow = nightTex * uCityTint * (0.95 + uAsiaGlow * 0.45) * cityWeight;

    // Subtle atmospheric Fresnel scattering across the surface edge
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2);
    vec3 atmosScatter = uRimColor * fresnel * (0.28 + 0.48 * smoothstep(-0.25, 0.4, ndl));

    vec3 darkAmbient = dayTex * vec3(0.035, 0.055, 0.105);
    vec3 color = mix(darkAmbient, litDay, dayMask) + nightGlow + atmosScatter;
    // Deepen surrounding planet toward midnight navy during Scene 10 (scene10.jpg)
    color = mix(color, color * vec3(0.14, 0.2, 0.36), uIndiaNight * 0.85);

    gl_FragColor = vec4(color, uReveal);
  }
`;

const EARTH_CLOUD_FRAGMENT = /* glsl */ `
  uniform sampler2D uCloudMap;
  uniform vec3 uSunPos;
  uniform float uReveal;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 cloud = texture2D(uCloudMap, vUv);
    if (cloud.a < 0.02) discard;

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunPos - vWorldPos);
    float dayMask = smoothstep(-0.22, 0.35, dot(N, L));

    vec3 col = mix(vec3(0.05, 0.09, 0.18), vec3(0.96, 0.98, 1.0), dayMask);
    float alpha = cloud.a * uOpacity * mix(0.28, 1.0, dayMask) * uReveal;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

const EARTH_ATMO_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const EARTH_ATMO_FRAGMENT = /* glsl */ `
  uniform vec3 uSunPos;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform float uReveal;
  uniform float uBoost;
  uniform float uIndiaDim;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunPos - vWorldPos);

    // Silky BackSide atmospheric limb glow (eliminates hard outer glass-bubble edge)
    float backDot = max(0.0, dot(-N, V));
    float halo = pow(backDot, 3.8) * smoothstep(0.0, 0.16, backDot);
    float dayRim = smoothstep(-0.4, 0.55, dot(N, L));
    float glow = halo * (0.38 + 0.88 * dayRim + uBoost * 0.42) * (1.0 - uIndiaDim * 0.72);

    vec3 col = mix(uOuterColor, uInnerColor, pow(backDot, 1.4));
    gl_FragColor = vec4(col, clamp(glow * uReveal * 1.15, 0.0, 0.92));
  }
`;

interface EarthDetailShellsProps {
  revealRef: MutableRefObject<number>;
  asiaGlowRef: MutableRefObject<number>;
  indiaRevealRef?: MutableRefObject<number>;
  tnRevealRef?: MutableRefObject<number>;
  reducedMotion: boolean;
  segments: number;
  textureWidth: number;
  textureHeight: number;
  surfaceRef?: MutableRefObject<THREE.Mesh | null>;
}

/**
 * Single high-craft procedural Earth entity reused across M02 (orbit),
 * M03 (Scenes 07-09), M04 (Scene 10 India), and M05 (Scene 11 Tamil Nadu).
 *
 * Strictly zero duplicate Earth meshes, zero cross-fade pop, zero extra lights.
 */
export function EarthDetailShells({
  revealRef,
  asiaGlowRef,
  indiaRevealRef,
  tnRevealRef,
  reducedMotion,
  segments,
  textureWidth,
  textureHeight,
  surfaceRef,
}: EarthDetailShellsProps) {
  const internalSurfaceRef = useRef<THREE.Mesh>(null);
  const cloudsMeshRef = useRef<THREE.Mesh>(null);
  const fadedIndiaRef = useRef<number>(0);
  const zeroRef = useRef<number>(0);

  const surfaceMatRef = useRef<THREE.ShaderMaterial>(null);
  const cloudMatRef = useRef<THREE.ShaderMaterial>(null);
  const atmoMatRef = useRef<THREE.ShaderMaterial>(null);

  const sphereGeo = useMemo(
    () => new THREE.SphereGeometry(EARTH_VISUAL_CONFIG.radius, segments, Math.round(segments * 0.75)),
    [segments]
  );

  const textures = useMemo(
    () => createProceduralEarthTextures(textureWidth, textureHeight),
    [textureWidth, textureHeight]
  );

  const sunOrigin = useMemo(
    () => new THREE.Vector3(SOLAR_SYSTEM_ORIGIN[0], SOLAR_SYSTEM_ORIGIN[1], SOLAR_SYSTEM_ORIGIN[2]),
    []
  );

  const surfaceUniforms = useMemo(
    () => ({
      uDayMap: { value: textures?.dayMap ?? null },
      uNightMap: { value: textures?.nightMap ?? null },
      uSunPos: { value: sunOrigin },
      uCityTint: { value: new THREE.Color(EARTH_VISUAL_CONFIG.cityLightColor) },
      uRimColor: { value: new THREE.Color(EARTH_VISUAL_CONFIG.atmosphereDayColor) },
      uReveal: { value: 0 },
      uAsiaGlow: { value: 0 },
      uIndiaNight: { value: 0 },
    }),
    [textures, sunOrigin]
  );

  const cloudUniforms = useMemo(
    () => ({
      uCloudMap: { value: textures?.cloudMap ?? null },
      uSunPos: { value: sunOrigin },
      uReveal: { value: 0 },
      uOpacity: { value: 0.76 },
    }),
    [textures, sunOrigin]
  );

  const atmoUniforms = useMemo(
    () => ({
      uSunPos: { value: sunOrigin },
      uInnerColor: { value: new THREE.Color('#7DD3FC') },
      uOuterColor: { value: new THREE.Color(EARTH_VISUAL_CONFIG.atmosphereHorizonColor) },
      uReveal: { value: 0 },
      uBoost: { value: 0 },
      uIndiaDim: { value: 0 },
    }),
    [sunOrigin]
  );

  useEffect(() => {
    return () => {
      sphereGeo.dispose();
      textures?.dispose();
      surfaceMatRef.current?.dispose();
      cloudMatRef.current?.dispose();
      atmoMatRef.current?.dispose();
    };
  }, [sphereGeo, textures]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const reveal = revealRef.current;
    const asiaGlow = asiaGlowRef.current;
    const indiaReveal = indiaRevealRef ? indiaRevealRef.current : 0;
    const tnReveal = tnRevealRef ? tnRevealRef.current : 0;
    // Smoothly fade the coarser India corridor patch out as crisp Tamil Nadu takes over
    fadedIndiaRef.current = indiaReveal * (1.0 - tnReveal * 0.92);

    if (surfaceRef) {
      surfaceRef.current = internalSurfaceRef.current;
    }

    if (cloudsMeshRef.current && !reducedMotion) {
      cloudsMeshRef.current.rotation.y += dt * EARTH_VISUAL_CONFIG.cloudDriftSpeed;
    }

    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uReveal.value = reveal;
      surfaceMatRef.current.uniforms.uAsiaGlow.value = asiaGlow;
      surfaceMatRef.current.uniforms.uIndiaNight.value = indiaReveal;
    }
    if (cloudMatRef.current) {
      cloudMatRef.current.uniforms.uReveal.value = reveal;
      // Gently clear clouds as Asia & India night lights come into focus
      cloudMatRef.current.uniforms.uOpacity.value =
        (0.78 - asiaGlow * 0.34) * (1.0 - indiaReveal * 0.9);
    }
    if (atmoMatRef.current) {
      atmoMatRef.current.uniforms.uReveal.value = reveal;
      atmoMatRef.current.uniforms.uBoost.value = asiaGlow;
      atmoMatRef.current.uniforms.uIndiaDim.value = indiaReveal;
    }
  });

  const activeTnRef = tnRevealRef ?? zeroRef;
  // Crisp texture even on lite/dual-core tier so urban night lights never look blocky
  const indiaTexSize = textureWidth >= 1024 ? 768 : 512;

  return (
    <group>
      {/* Primary Earth day/night surface with golden city lights */}
      <mesh ref={internalSurfaceRef} geometry={sphereGeo} renderOrder={3}>
        <shaderMaterial
          ref={surfaceMatRef}
          vertexShader={EARTH_SURFACE_VERTEX}
          fragmentShader={EARTH_SURFACE_FRAGMENT}
          uniforms={surfaceUniforms}
          transparent
        />
      </mesh>

      {/* M04 localized India night-lights patch aligned seamlessly to Earth's sphere */}
      <IndiaDetail
        revealRef={fadedIndiaRef}
        textureSize={indiaTexSize}
        segments={textureWidth >= 1024 ? 32 : 24}
      />

      {/* M05 localized Tamil Nadu night-lights patch aligned seamlessly to Earth's sphere */}
      <TamilNaduDetail
        revealRef={activeTnRef}
        textureSize={512}
        segments={textureWidth >= 1024 ? 28 : 22}
      />

      {/* Separate wispy animated cloud shell */}
      <mesh
        ref={cloudsMeshRef}
        geometry={sphereGeo}
        scale={[
          EARTH_VISUAL_CONFIG.cloudRadiusFactor,
          EARTH_VISUAL_CONFIG.cloudRadiusFactor,
          EARTH_VISUAL_CONFIG.cloudRadiusFactor,
        ]}
        renderOrder={4}
      >
        <shaderMaterial
          ref={cloudMatRef}
          vertexShader={EARTH_SURFACE_VERTEX}
          fragmentShader={EARTH_CLOUD_FRAGMENT}
          uniforms={cloudUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Crisp silky BackSide sky-blue / turquoise Fresnel atmospheric halo */}
      <mesh
        geometry={sphereGeo}
        scale={[
          EARTH_VISUAL_CONFIG.atmosphereRadiusFactor,
          EARTH_VISUAL_CONFIG.atmosphereRadiusFactor,
          EARTH_VISUAL_CONFIG.atmosphereRadiusFactor,
        ]}
        renderOrder={6}
      >
        <shaderMaterial
          ref={atmoMatRef}
          vertexShader={EARTH_ATMO_VERTEX}
          fragmentShader={EARTH_ATMO_FRAGMENT}
          uniforms={atmoUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
