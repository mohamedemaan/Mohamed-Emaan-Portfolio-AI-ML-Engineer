import { useEffect, useRef, useState } from 'react';
import { Canvas, RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { isWebGLAvailable, QualityTier, scrollStore } from '../../lib/scrollStore';
import { AmbientParticles } from './AmbientParticles';
import { CameraRig } from './CameraRig';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { FallbackBackdrop } from './FallbackBackdrop';
import { HeroNeuralCore } from './HeroNeuralCore';
import { ShaderForecastField } from './ShaderForecastField';

export interface SceneCanvasProps {
  qualityTier: QualityTier;
  onReady?: () => void;
}

export function SceneCanvas({ qualityTier, onReady }: SceneCanvasProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !isWebGLAvailable());
  const cleanupContextRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scrollStore.qualityTier = qualityTier;
  }, [qualityTier]);

  useEffect(() => {
    const handleVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      cleanupContextRef.current?.();
      cleanupContextRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (webglFailed) {
      scrollStore.sceneReady = true;
      onReady?.();
    }
  }, [webglFailed, onReady]);

  if (webglFailed) {
    return <FallbackBackdrop />;
  }

  const handleCreated = ({ gl }: RootState) => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.12;

    const canvas = gl.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    cleanupContextRef.current = () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
    };

    scrollStore.sceneReady = true;
    onReady?.();
  };

  const dpr: [number, number] =
    qualityTier === 'lite' ? [1, 1] : qualityTier === 'balanced' ? [1, 1.5] : [1, 1.75];

  return (
    <CanvasErrorBoundary
      onError={() => {
        setWebglFailed(true);
        onReady?.();
      }}
    >
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <FallbackBackdrop />
        <Canvas
          className="absolute inset-0"
          dpr={dpr}
          frameloop={isVisible ? 'always' : 'never'}
          camera={{ position: [0, 2.2, 8.8], fov: 44, near: 0.1, far: 60 }}
          gl={{
            antialias: qualityTier !== 'lite',
            alpha: true,
            powerPreference: qualityTier === 'lite' ? 'low-power' : 'high-performance',
            stencil: false,
            depth: true,
          }}
          fallback={<FallbackBackdrop />}
          onCreated={handleCreated}
        >
          <fog attach="fog" args={['#040711', 9.5, 24]} />

          <ambientLight intensity={0.48} />
          <directionalLight position={[6, 10, 6]} intensity={1.55} color="#38BDF8" />
          <pointLight position={[-6, 4, -4]} intensity={1.5} color="#8B5CF6" />
          <pointLight position={[2.5, 1.8, 4]} intensity={1.0} color="#6366F1" />
          <pointLight position={[0, -1, 3]} intensity={0.75} color="#34D399" />

          <CameraRig qualityTier={qualityTier} />
          <AmbientParticles qualityTier={qualityTier} />
          <HeroNeuralCore qualityTier={qualityTier} />
          <ShaderForecastField qualityTier={qualityTier} />
        </Canvas>

        {/* Subtle atmospheric vignette for high foreground readability */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_45%,transparent_18%,rgba(4,7,17,0.88)_92%)]" />
      </div>
    </CanvasErrorBoundary>
  );
}

export default SceneCanvas;
