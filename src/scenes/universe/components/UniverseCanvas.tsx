import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasErrorBoundary } from '../../../components/canvas/CanvasErrorBoundary';
import { isWebGLAvailable, QualityTier } from '../../../lib/scrollStore';
import { evaluateThanjavurMist } from '../../thanjavur/thanjavurTimeline';
import {
  UNIVERSE_QUALITY_PRESETS,
  UNIVERSE_SCROLL_RUNWAY_VH,
  universeStore,
} from '../qualityPresets';
import { UniverseScene } from '../UniverseScene';
import { UniverseFallback } from './UniverseFallback';

export interface UniverseCanvasProps {
  qualityTier: QualityTier;
  onToggleQuality?: () => void;
  onReady?: () => void;
  onExitToPortfolio?: () => void;
}

/**
 * Self-contained M01 — Universe Foundation cinematic WebGL stage:
 * Scene 01 (Black screen -> Starfield) -> Scene 02 (Spiral Galaxy) ->
 * Scene 03 (Diagonal Galaxy Travel).
 *
 * Uses a single sticky 100vh WebGL canvas driven deterministically by native
 * page scrolling, with zero text overlays or distracting UI controls.
 */
export function UniverseCanvas({ qualityTier, onReady }: UniverseCanvasProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const cleanupContextRef = useRef<(() => void) | null>(null);

  const [webglFailed, setWebglFailed] = useState<boolean>(() => !isWebGLAvailable());
  const [inView, setInView] = useState<boolean>(true);
  const [docVisible, setDocVisible] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const config = useMemo(() => UNIVERSE_QUALITY_PRESETS[qualityTier], [qualityTier]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const handleVisibility = () => setDocVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      cleanupContextRef.current?.();
      cleanupContextRef.current = null;
    };
  }, []);

  // Track whether M01 is near viewport so we free WebGL when scrolled into the portfolio
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setInView(visible);
      },
      { rootMargin: '20% 0px 20% 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Deterministic, reversible normalized scroll progression [0, 1] inside M01 runway
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) {
        rafId = 0;
        return;
      }
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      universeStore.scrollProgress = clamped;
      // Zero-re-render smooth atmospheric mist veil bridging Scene 11 -> Scene 12
      if (mistRef.current) {
        mistRef.current.style.opacity = evaluateThanjavurMist(clamped).toFixed(3);
      }
      rafId = 0;
    };

    const handleScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      universeStore.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      universeStore.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handlePointerLeave = () => {
      universeStore.pointerX = 0;
      universeStore.pointerY = 0;
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    if (webglFailed) {
      universeStore.ready = true;
      onReady?.();
    }
  }, [webglFailed, onReady]);

  const handleCreated = useCallback(
    ({ gl }: RootState) => {
      cleanupContextRef.current?.();
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.08;

      const canvas = gl.domElement;
      const handleContextLost = (event: Event) => {
        console.warn('[UniverseCanvas] webglcontextlost fired!', event);
        event.preventDefault();
        setWebglFailed(true);
      };
      canvas.addEventListener('webglcontextlost', handleContextLost, false);
      cleanupContextRef.current = () => {
        canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      };

      universeStore.ready = true;
      onReady?.();
    },
    [onReady]
  );

  const shouldRenderCanvas = !webglFailed && inView;

  return (
    <section
      id="universe"
      ref={sectionRef}
      aria-label="Cinematic universe journey"
      className="relative w-full bg-black"
      style={{ height: reducedMotion ? '100vh' : `${UNIVERSE_SCROLL_RUNWAY_VH}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        {/* Show CSS fallback strictly when WebGL is unavailable or lost to prevent opening flash */}
        {webglFailed && (
          <div className="absolute inset-0">
            <UniverseFallback />
          </div>
        )}

        {shouldRenderCanvas && (
          <CanvasErrorBoundary
            onError={() => {
              console.warn('[UniverseCanvas] CanvasErrorBoundary triggered!');
              setWebglFailed(true);
              onReady?.();
            }}
          >
            <Canvas
              key={`universe-canvas-${qualityTier}`}
              className="absolute inset-0"
              dpr={config.dpr}
              frameloop={inView && docVisible ? 'always' : 'never'}
              camera={{ position: [0, 0.2, 52.5], fov: 48, near: 0.05, far: 420 }}
              gl={{
                antialias: config.antialias,
                alpha: false,
                powerPreference:
                  qualityTier === 'lite' ? 'low-power' : 'high-performance',
                stencil: false,
                depth: true,
              }}
              fallback={<UniverseFallback />}
              onCreated={handleCreated}
            >
              <UniverseScene
                qualityTier={qualityTier}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </CanvasErrorBoundary>
        )}

        {/* Smooth atmospheric cloud-mist veil bridging Scene 11 Tamil Nadu -> Scene 12 Thanjavur */}
        <div
          ref={mistRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 45%, #f5e6cc 0%, #c8dce2 52%, #7eaec6 100%)',
          }}
        />

        {/* Subtle bottom transition into existing portfolio dark ground */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040711] via-[#040711]/35 to-transparent"
        />
      </div>
    </section>
  );
}

export default UniverseCanvas;
