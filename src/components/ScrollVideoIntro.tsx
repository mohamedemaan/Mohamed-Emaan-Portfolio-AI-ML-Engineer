import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { OpeningCursorAssembly } from './cinematic/OpeningCursorAssembly';
import './ScrollVideoIntro.css';

export const INTRO_VIDEO_DURATION_SEC = 33.3;
export const INTRO_SCROLL_RUNWAY_VH = 1100;

const DESKTOP_VIDEO_SRC = '/media/intro/portfolio-intro-desktop.mp4';
const MOBILE_VIDEO_SRC = '/media/intro/portfolio-intro-mobile.mp4';
const POSTER_SRC = '/media/intro/intro-poster.webp';

const SEEK_EPSILON_SEC = 0.016;
const SEEK_STALL_TIMEOUT_MS = 450;
const REDUCED_MOTION_HOLD_SEC = 32.8;

export interface ScrollVideoIntroProps {
  onReady?: () => void;
  onExitToPortfolio?: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function selectVideoSrc(): string {
  if (typeof window === 'undefined') return DESKTOP_VIDEO_SRC;
  return window.matchMedia('(max-width: 767px)').matches
    ? MOBILE_VIDEO_SRC
    : DESKTOP_VIDEO_SRC;
}

function detectCompactDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 1023px)').matches ||
    (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1200)
  );
}

export function ScrollVideoIntro({
  onReady,
  onExitToPortfolio,
}: ScrollVideoIntroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);
  const rafIdRef = useRef<number>(0);
  const stallTimerRef = useRef<number>(0);
  const readyNotifiedRef = useRef<boolean>(false);

  const [videoSrc, setVideoSrc] = useState<string>(() => selectVideoSrc());
  const [isCompactDevice, setIsCompactDevice] = useState<boolean>(() => detectCompactDevice());
  const [hasError, setHasError] = useState<boolean>(false);
  const [frameReady, setFrameReady] = useState<boolean>(false);
  const [atStart, setAtStart] = useState<boolean>(true);
  const [nearEnd, setNearEnd] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const notifyReady = useCallback(() => {
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onReady?.();
    }
  }, [onReady]);

  // Listen for viewport breakpoint changes without loading both variants at once
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const updateSrc = () => {
      const next = mq.matches ? MOBILE_VIDEO_SRC : DESKTOP_VIDEO_SRC;
      setVideoSrc((prev) => (prev === next ? prev : next));
      setIsCompactDevice(detectCompactDevice());
    };
    const compactMq = window.matchMedia('(max-width: 1023px)');
    const updateDevice = () => setIsCompactDevice(detectCompactDevice());

    mq.addEventListener('change', updateSrc);
    compactMq.addEventListener('change', updateDevice);
    window.addEventListener('resize', updateDevice, { passive: true });
    return () => {
      mq.removeEventListener('change', updateSrc);
      compactMq.removeEventListener('change', updateDevice);
      window.removeEventListener('resize', updateDevice);
    };
  }, []);

  // Track reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const getMaxAllowedTime = useCallback((video: HTMLVideoElement): number => {
    const dur = video.duration;
    if (Number.isFinite(dur) && dur > 0) {
      return Math.min(INTRO_VIDEO_DURATION_SEC, dur);
    }
    return INTRO_VIDEO_DURATION_SEC;
  }, []);

  const flushSeek = useCallback(() => {
    rafIdRef.current = 0;
    const video = videoRef.current;
    if (!video || hasError) return;
    if (video.readyState < 1) return;

    if (!video.paused) {
      video.pause();
    }

    const maxTime = getMaxAllowedTime(video);
    const desired = clamp(targetTimeRef.current, 0, maxTime);

    if (Math.abs(desired - video.currentTime) < SEEK_EPSILON_SEC) {
      return;
    }

    if (isSeekingRef.current && video.seeking) {
      return;
    }

    isSeekingRef.current = true;
    window.clearTimeout(stallTimerRef.current);
    stallTimerRef.current = window.setTimeout(() => {
      isSeekingRef.current = false;
      const v = videoRef.current;
      if (v && Math.abs(targetTimeRef.current - v.currentTime) >= SEEK_EPSILON_SEC) {
        if (rafIdRef.current === 0) {
          rafIdRef.current = window.requestAnimationFrame(flushSeek);
        }
      }
    }, SEEK_STALL_TIMEOUT_MS);

    video.currentTime = desired;
  }, [getMaxAllowedTime, hasError]);

  const scheduleSeek = useCallback(
    (nextTime: number) => {
      targetTimeRef.current = clamp(nextTime, 0, INTRO_VIDEO_DURATION_SEC);
      if (rafIdRef.current === 0) {
        rafIdRef.current = window.requestAnimationFrame(flushSeek);
      }
    },
    [flushSeek]
  );

  // Compute deterministic progress [0, 1] from scroll position inside #universe
  useEffect(() => {
    if (hasError) return undefined;

    const computeScrollTarget = () => {
      const el = sectionRef.current;
      if (!el) return;

      if (reducedMotion) {
        scheduleSeek(REDUCED_MOTION_HOLD_SEC);
        return;
      }

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / scrollable, 0, 1);
      setAtStart(progress < 0.022);
      setNearEnd(progress >= 0.86 && progress < 0.985);
      const targetTime = clamp(
        progress * INTRO_VIDEO_DURATION_SEC,
        0,
        INTRO_VIDEO_DURATION_SEC
      );
      scheduleSeek(targetTime);
    };

    computeScrollTarget();
    window.addEventListener('scroll', computeScrollTarget, { passive: true });
    window.addEventListener('resize', computeScrollTarget, { passive: true });

    return () => {
      window.removeEventListener('scroll', computeScrollTarget);
      window.removeEventListener('resize', computeScrollTarget);
      if (rafIdRef.current !== 0) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      window.clearTimeout(stallTimerRef.current);
    };
  }, [hasError, reducedMotion, scheduleSeek]);

  // Attach video lifecycle & frame-readiness listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    let vfcId: number | null = null;
    const videoWithVfc = video as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (id: number) => void;
    };

    if (typeof videoWithVfc.requestVideoFrameCallback === 'function') {
      vfcId = videoWithVfc.requestVideoFrameCallback(() => {
        setFrameReady(true);
        notifyReady();
      });
    }

    const handleLoadedMetadata = () => {
      if (!video.paused) video.pause();
      if (reducedMotion) {
        targetTimeRef.current = REDUCED_MOTION_HOLD_SEC;
      } else {
        const el = sectionRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
          const progress = clamp(-rect.top / scrollable, 0, 1);
          targetTimeRef.current = progress * INTRO_VIDEO_DURATION_SEC;
        }
      }
      flushSeek();
    };

    const handleLoadedData = () => {
      setFrameReady(true);
      notifyReady();
      flushSeek();
    };

    const handleSeeked = () => {
      isSeekingRef.current = false;
      window.clearTimeout(stallTimerRef.current);
      setFrameReady(true);
      notifyReady();

      const maxTime = getMaxAllowedTime(video);
      const desired = clamp(targetTimeRef.current, 0, maxTime);
      if (Math.abs(desired - video.currentTime) >= SEEK_EPSILON_SEC) {
        if (rafIdRef.current === 0) {
          rafIdRef.current = window.requestAnimationFrame(flushSeek);
        }
      }
    };

    const handleError = () => {
      isSeekingRef.current = false;
      window.clearTimeout(stallTimerRef.current);
      setHasError(true);
      notifyReady();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('seeked', handleSeeked);
    video.addEventListener('error', handleError);

    // Handle case where metadata is already cached
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }
    if (video.readyState >= 2) {
      handleLoadedData();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('error', handleError);
      if (
        vfcId !== null &&
        typeof videoWithVfc.cancelVideoFrameCallback === 'function'
      ) {
        videoWithVfc.cancelVideoFrameCallback(vfcId);
      }
    };
  }, [flushSeek, getMaxAllowedTime, notifyReady, reducedMotion, videoSrc]);

  const handleSkip = useCallback(() => {
    if (onExitToPortfolio) {
      onExitToPortfolio();
      return;
    }
    const hero = document.getElementById('hero');
    hero?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [onExitToPortfolio, reducedMotion]);

  const runwayHeight =
    reducedMotion || hasError ? '100vh' : `${INTRO_SCROLL_RUNWAY_VH}vh`;

  return (
    <section
      id="universe"
      ref={sectionRef}
      aria-label="Cinematic portfolio introduction"
      className="scroll-video-runway"
      style={{ height: runwayHeight }}
    >
      <div className="scroll-video-intro">
        {!hasError ? (
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            poster={POSTER_SRC}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            className="scroll-video-element"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#040711] px-6 text-center">
            <p className="font-mono-hud text-xs uppercase tracking-[0.26em] text-sky-400/80 mb-3">
              Mohamed Emaan A
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-white mb-6">
              Cinematic Intro Unavailable
            </p>
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-400/10 px-5 py-2.5 font-mono-hud text-xs uppercase tracking-wider text-sky-200 hover:bg-sky-400/20 transition-colors cursor-pointer"
            >
              <span>Enter Portfolio</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Poster veil while initial frame decodes (prevents broken-frame flicker) */}
        {!frameReady && !hasError && (
          <img
            src={POSTER_SRC}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover bg-black"
          />
        )}

        {/* Animated starting prompt overlay with 0.75x multi-cursor assembly on initial black screen */}
        <AnimatePresence>
          {!hasError && (atStart || reducedMotion) && (
            <motion.div
              key={isCompactDevice ? 'intro-prompt-compact' : 'intro-prompt-desktop'}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 z-20"
            >
              <OpeningCursorAssembly
                isCompactDevice={isCompactDevice}
                reducedMotion={reducedMotion}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reduced-motion accessible skip trigger without cluttering normal playback */}
        {reducedMotion && !hasError ? (
          <div className="absolute bottom-8 inset-x-0 z-10 flex justify-center">
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2 font-mono-hud text-xs uppercase tracking-wider text-slate-200 backdrop-blur-md hover:border-sky-400/50 hover:text-white transition-colors cursor-pointer"
            >
              <span>Enter Portfolio</span>
              <ArrowDown className="h-3.5 w-3.5 text-sky-400" />
            </button>
          </div>
        ) : (
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleSkip();
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-slate-950 focus:px-4 focus:py-2 focus:font-mono-hud focus:text-xs focus:text-sky-200 focus:ring-2 focus:ring-sky-400"
          >
            Skip intro to portfolio
          </a>
        )}

        {/* End-of-video readiness cue matching the VS Code terminal frame before Hero assembly */}
        {!reducedMotion && !hasError && nearEnd && (
          <div className="pointer-events-none absolute bottom-6 inset-x-0 z-10 flex justify-center px-4">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/35 bg-[#040711]/85 px-4 py-1.5 font-mono-hud text-[11px] uppercase tracking-[0.18em] text-sky-200 backdrop-blur-md shadow-[0_0_24px_rgba(56,189,248,0.2)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Workspace Ready · Scroll to Assemble Portfolio</span>
              <ArrowDown className="h-3.5 w-3.5 text-sky-400" />
            </div>
          </div>
        )}

        <div aria-hidden="true" className="scroll-video-gradient-bottom" />
      </div>
    </section>
  );
}

export default ScrollVideoIntro;
