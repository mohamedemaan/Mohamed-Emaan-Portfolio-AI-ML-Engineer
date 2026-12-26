import { MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '../../lib/scrollStore';
import {
  SLEEPING_TOWN_COUNTS,
  SleepingTownHouse,
  SleepingTownNeighborhood,
} from '../sleeping-town';
import type { UniverseActState } from '../universe/types';
import { BrihadeeswararTemple } from './BrihadeeswararTemple';
import { ThanjavurCity } from './ThanjavurCity';
import { THANJAVUR_ORIGIN, THANJAVUR_PALETTE } from './thanjavurConfig';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDir;

  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform float uReveal;

  varying vec3 vDir;

  void main() {
    float h = clamp(vDir.y, 0.0, 1.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
    col = mix(col, uTop, smoothstep(0.2, 0.72, h));
    gl_FragColor = vec4(col, uReveal);
  }
`;

// Preallocated colors for zero-allocation continuous golden hour -> evening -> dusk -> blue hour -> night
const SKY_STAGES = [
  { at: 0.0, top: new THREE.Color('#7EAEC6'), mid: new THREE.Color('#C7DAE0'), horizon: new THREE.Color('#F3DFC2'), sun: new THREE.Color('#FFE4B8'), sunI: 2.45, hemiSky: new THREE.Color('#DCEAF2'), hemiGround: new THREE.Color('#5A6242'), hemiI: 1.45 },
  { at: 0.28, top: new THREE.Color('#5C7394'), mid: new THREE.Color('#9E8A91'), horizon: new THREE.Color('#D49A78'), sun: new THREE.Color('#F0B078'), sunI: 1.42, hemiSky: new THREE.Color('#A9B4C7'), hemiGround: new THREE.Color('#3E4536'), hemiI: 0.95 },
  { at: 0.54, top: new THREE.Color('#2F3A5F'), mid: new THREE.Color('#5C4E78'), horizon: new THREE.Color('#806B91'), sun: new THREE.Color('#C9909A'), sunI: 0.78, hemiSky: new THREE.Color('#6D789E'), hemiGround: new THREE.Color('#252B30'), hemiI: 0.68 },
  { at: 0.78, top: new THREE.Color('#1B2C52'), mid: new THREE.Color('#2B406D'), horizon: new THREE.Color('#3D5582'), sun: new THREE.Color('#9BB7E8'), sunI: 0.68, hemiSky: new THREE.Color('#5A78B4'), hemiGround: new THREE.Color('#1D283A'), hemiI: 0.8 },
  { at: 1.0, top: new THREE.Color('#0E1B36'), mid: new THREE.Color('#17284B'), horizon: new THREE.Color('#263B63'), sun: new THREE.Color('#A8C4F0'), sunI: 0.68, hemiSky: new THREE.Color('#4B6CA8'), hemiGround: new THREE.Color('#182336'), hemiI: 0.82 },
] as const;

interface ThanjavurSceneProps {
  qualityTier: QualityTier;
  actStateRef: MutableRefObject<UniverseActState>;
}

/**
 * Shared local city world hosting BOTH:
 * - M06 — Thanjavur (Scene 12: golden-hour Brihadeeswarar Temple & Cauvery Delta)
 * - M07 — Sleeping Town (Scene 13: continuous evening -> dusk -> blue hour ->
 *         nighttime residential neighborhood -> one warm illuminated upper-floor window)
 *
 * Strictly zero cross-fade between M06 and M07 — pure continuous 3D journey.
 */
export function ThanjavurScene({ qualityTier, actStateRef }: ThanjavurSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const nightRef = useRef<number>(0);
  const windowGlowRef = useRef<number>(0);
  const paneFadeRef = useRef<number>(0);
  const interiorRevealRef = useRef<number>(0);

  const tnCounts = SLEEPING_TOWN_COUNTS[qualityTier];

  const skyGeo = useMemo(() => new THREE.SphereGeometry(150, 24, 16), []);
  const skyUniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(THANJAVUR_PALETTE.skyTop) },
      uMid: { value: new THREE.Color(THANJAVUR_PALETTE.skyMid) },
      uHorizon: { value: new THREE.Color(THANJAVUR_PALETTE.skyHorizon) },
      uReveal: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      skyGeo.dispose();
      skyMatRef.current?.dispose();
    };
  }, [skyGeo]);

  useFrame(() => {
    const act = actStateRef.current;
    const reveal = act.thanjavurReveal;
    const night = act.nightProgress;
    nightRef.current = night;
    windowGlowRef.current = act.windowGlow;
    paneFadeRef.current = act.paneFade;
    interiorRevealRef.current = act.interiorReveal;

    if (groupRef.current) {
      groupRef.current.visible = reveal > 0.004;
    }

    // Interpolate sky & lighting continuously across SKY_STAGES (zero allocations!)
    let s0: (typeof SKY_STAGES)[number] = SKY_STAGES[0];
    let s1: (typeof SKY_STAGES)[number] = SKY_STAGES[SKY_STAGES.length - 1];
    for (let i = 0; i < SKY_STAGES.length - 1; i++) {
      if (night >= SKY_STAGES[i].at && night <= SKY_STAGES[i + 1].at) {
        s0 = SKY_STAGES[i];
        s1 = SKY_STAGES[i + 1];
        break;
      }
    }
    const localT = (night - s0.at) / Math.max(1e-6, s1.at - s0.at);

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uReveal.value = reveal;
      skyMatRef.current.uniforms.uTop.value.copy(s0.top).lerp(s1.top, localT);
      skyMatRef.current.uniforms.uMid.value.copy(s0.mid).lerp(s1.mid, localT);
      skyMatRef.current.uniforms.uHorizon.value.copy(s0.horizon).lerp(s1.horizon, localT);
    }
    if (sunLightRef.current) {
      sunLightRef.current.color.copy(s0.sun).lerp(s1.sun, localT);
      sunLightRef.current.intensity = (s0.sunI + (s1.sunI - s0.sunI) * localT) * reveal;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(s0.hemiSky).lerp(s1.hemiSky, localT);
      hemiLightRef.current.groundColor.copy(s0.hemiGround).lerp(s1.hemiGround, localT);
      hemiLightRef.current.intensity = (s0.hemiI + (s1.hemiI - s0.hemiI) * localT) * reveal;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[THANJAVUR_ORIGIN[0], THANJAVUR_ORIGIN[1], THANJAVUR_ORIGIN[2]]}
      visible={false}
    >
      {/* Continuous Golden-hour -> Dusk -> Blue-hour -> Night sky dome */}
      <mesh geometry={skyGeo} frustumCulled={false} renderOrder={-2}>
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Sunlight transitioning gracefully into soft cool moonlight */}
      <directionalLight
        ref={sunLightRef}
        position={[-48, 34, 42]}
        intensity={0}
        color={THANJAVUR_PALETTE.sunColor}
      />
      <hemisphereLight
        ref={hemiLightRef}
        args={[THANJAVUR_PALETTE.hemiSky, THANJAVUR_PALETTE.hemiGround, 0]}
      />

      <ThanjavurCity qualityTier={qualityTier} />
      <BrihadeeswararTemple />

      {/* M07 — Quiet residential neighborhood & hero house with one warm upper-floor window */}
      <SleepingTownNeighborhood qualityTier={qualityTier} nightRef={nightRef} />
      <SleepingTownHouse
        windowGlowRef={windowGlowRef}
        paneFadeRef={paneFadeRef}
        interiorRevealRef={interiorRevealRef}
        enableWindowLight={tnCounts.enableWindowLight}
        enableWindowHalo={tnCounts.enableWindowHalo}
      />
    </group>
  );
}
