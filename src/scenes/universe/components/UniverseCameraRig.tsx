import { MutableRefObject, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { applyM03EarthCamera } from '../../earth/earthTimeline';
import { applyM04IndiaCamera } from '../../india/indiaTimeline';
import { applyM05TamilNaduCamera } from '../../tamil-nadu/tamilNaduTimeline';
import { applyM06ThanjavurCamera } from '../../thanjavur/thanjavurTimeline';
import {
  M07_SCROLL_BANDS,
  applyM07SleepingTownCamera,
} from '../../sleeping-town/sleepingTownTimeline';
import {
  M08_SCROLL_BANDS,
  applyM08WindowCamera,
} from '../../window-transition/windowTransitionTimeline';
import { evaluateUniverseTimeline } from '../cinematics/timeline';
import { universeStore } from '../qualityPresets';
import type { UniverseActId, UniverseActState, UniverseQualityConfig } from '../types';

interface UniverseCameraRigProps {
  config: UniverseQualityConfig;
  actStateRef: MutableRefObject<UniverseActState>;
  reducedMotion: boolean;
  onActChange?: (act: UniverseActId) => void;
}

/**
 * Orchestrates the opening reveal clock, scroll-scrubbed M01-M03 choreography
 * (including dynamic Earth tracking for Scenes 07-09), subtle pointer parallax,
 * and smooth dampened camera interpolation with zero per-frame allocations.
 */
export function UniverseCameraRig({
  config,
  actStateRef,
  reducedMotion,
  onActChange,
}: UniverseCameraRigProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(0, 0.2, 52.5));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const currentTarget = useRef(new THREE.Vector3(0, 0, 0));
  const earthWorldPos = useRef(new THREE.Vector3(12.77, 0, -89.81));
  const earthWorldQuat = useRef(new THREE.Quaternion());
  const lastActRef = useRef<UniverseActId>('darkness');
  const lastThanjavurRef = useRef<boolean>(false);
  const lastReplayRef = useRef<number>(universeStore.replayToken);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Handle manual replay trigger cleanly inside frame loop
    if (lastReplayRef.current !== universeStore.replayToken) {
      lastReplayRef.current = universeStore.replayToken;
      universeStore.introTime = 0;
      universeStore.introSkipped = false;
    }

    if (!reducedMotion && !universeStore.introSkipped) {
      universeStore.introTime += dt;
    }

    const actState = evaluateUniverseTimeline(
      universeStore.scrollProgress,
      universeStore.introTime,
      universeStore.introSkipped,
      reducedMotion,
      actStateRef.current
    );

    // Seamlessly blend M03-M05 Earth/India/Tamil Nadu camera, OR switch cleanly into Thanjavur -> Sleeping Town
    const isThanjavur = actState.thanjavurReveal > 0.5;
    if (isThanjavur) {
      if (actState.scrollProgress >= M08_SCROLL_BANDS.entryStart) {
        actState.cameraFov = applyM08WindowCamera(
          actState.scrollProgress,
          actState.cameraPosition,
          actState.cameraTarget,
          actState.cameraFov
        );
      } else if (actState.scrollProgress >= M07_SCROLL_BANDS.entryStart) {
        actState.cameraFov = applyM07SleepingTownCamera(
          actState.scrollProgress,
          actState.cameraPosition,
          actState.cameraTarget,
          actState.cameraFov
        );
      } else {
        actState.cameraFov = applyM06ThanjavurCamera(
          actState.scrollProgress,
          actState.cameraPosition,
          actState.cameraTarget,
          actState.cameraFov
        );
      }
    } else if (actState.earthFocus > 0.0005) {
      earthWorldPos.current.set(
        universeStore.earthWorldPos[0],
        universeStore.earthWorldPos[1],
        universeStore.earthWorldPos[2]
      );
      earthWorldQuat.current.set(
        universeStore.earthWorldQuat[0],
        universeStore.earthWorldQuat[1],
        universeStore.earthWorldQuat[2],
        universeStore.earthWorldQuat[3]
      );
      actState.cameraFov = applyM03EarthCamera(
        actState.scrollProgress,
        actState.earthFocus,
        earthWorldPos.current,
        earthWorldQuat.current,
        actState.cameraPosition,
        actState.cameraTarget,
        actState.cameraFov
      );
      if (actState.indiaReveal > 0.0005) {
        actState.cameraFov = applyM04IndiaCamera(
          actState.indiaReveal,
          earthWorldPos.current,
          earthWorldQuat.current,
          actState.cameraPosition,
          actState.cameraTarget,
          actState.cameraFov
        );
      }
      if (actState.tnReveal > 0.0005) {
        actState.cameraFov = applyM05TamilNaduCamera(
          actState.tnReveal,
          earthWorldPos.current,
          earthWorldQuat.current,
          actState.cameraPosition,
          actState.cameraTarget,
          actState.cameraFov
        );
      }
    }

    if (actState.act !== lastActRef.current) {
      lastActRef.current = actState.act;
      universeStore.activeAct = actState.act;
      onActChange?.(actState.act);
    }

    // Subtle pointer parallax and gentle breathing drift (reduced smoothly at close Earth/city views)
    const allowParallax = config.enableParallax && !reducedMotion;
    const parallaxScale = isThanjavur ? 0.12 : 1.0 - actState.earthFocus * 0.9;
    const parallaxX = allowParallax ? universeStore.pointerX * 1.45 * parallaxScale : 0;
    const parallaxY = allowParallax ? universeStore.pointerY * 0.92 * parallaxScale : 0;
    const breathX = allowParallax ? Math.sin(state.clock.elapsedTime * 0.23) * 0.22 * parallaxScale : 0;
    const breathY = allowParallax ? Math.cos(state.clock.elapsedTime * 0.19) * 0.16 * parallaxScale : 0;

    desiredPos.current.set(
      actState.cameraPosition[0] + parallaxX + breathX,
      actState.cameraPosition[1] + parallaxY + breathY,
      actState.cameraPosition[2]
    );
    desiredTarget.current.set(
      actState.cameraTarget[0] + parallaxX * 0.18,
      actState.cameraTarget[1] + parallaxY * 0.14,
      actState.cameraTarget[2]
    );

    // Snap cleanly while hidden behind peak atmospheric mist (forward & reverse) to avoid swoosh
    const crossedSwitch = isThanjavur !== lastThanjavurRef.current;
    lastThanjavurRef.current = isThanjavur;
    const damping = reducedMotion || crossedSwitch ? 1.0 : Math.min(1, dt * 3.4);
    camera.position.lerp(desiredPos.current, damping);
    currentTarget.current.lerp(desiredTarget.current, damping);
    camera.lookAt(currentTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, actState.cameraFov, damping);
      if (Math.abs(nextFov - camera.fov) > 0.01) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
