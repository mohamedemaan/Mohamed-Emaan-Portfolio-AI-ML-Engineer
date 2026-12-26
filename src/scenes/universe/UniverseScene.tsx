import { useEffect, useMemo, useRef } from 'react';
import { SolarSystemScene } from '../solar-system';
import { ThanjavurScene } from '../thanjavur';
import { createInitialActState } from './cinematics/timeline';
import { DeepSpaceBackdrop } from './components/DeepSpaceBackdrop';
import { DistantCelestialDetails } from './components/DistantCelestialDetails';
import { GalaxyTravel } from './components/GalaxyTravel';
import { NebulaClouds } from './components/NebulaClouds';
import { SpiralGalaxy } from './components/SpiralGalaxy';
import { StarField } from './components/StarField';
import { UniverseCameraRig } from './components/UniverseCameraRig';
import { UNIVERSE_QUALITY_PRESETS, universeStore } from './qualityPresets';
import type { UniverseSceneProps } from './types';

/**
 * Composable R3F 3D scene graph for Scene 01 — THE UNIVERSE.
 * Can be mounted inside any React Three Fiber `<Canvas>` or via `<UniverseCanvas />`.
 */
export function UniverseScene({
  qualityTier,
  reducedMotion = false,
  onReady,
  onActChange,
}: UniverseSceneProps) {
  const actStateRef = useRef(createInitialActState());
  const config = useMemo(() => UNIVERSE_QUALITY_PRESETS[qualityTier], [qualityTier]);

  useEffect(() => {
    universeStore.reducedMotion = reducedMotion;
    if (reducedMotion) {
      universeStore.introSkipped = true;
    }
  }, [reducedMotion]);

  useEffect(() => {
    universeStore.ready = true;
    onReady?.();
  }, [onReady]);

  return (
    <>
      <color attach="background" args={['#000000']} />

      <UniverseCameraRig
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
        onActChange={onActChange}
      />

      <DeepSpaceBackdrop actStateRef={actStateRef} />
      <DistantCelestialDetails
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <NebulaClouds
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <StarField
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <SpiralGalaxy
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <GalaxyTravel
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <SolarSystemScene
        config={config}
        actStateRef={actStateRef}
        reducedMotion={reducedMotion}
      />
      <ThanjavurScene qualityTier={qualityTier} actStateRef={actStateRef} />
    </>
  );
}
