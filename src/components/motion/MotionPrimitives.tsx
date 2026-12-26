import {
  MouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { SoundCueId, soundEngine } from '../../lib/soundEngine';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * 1. MaskRevealText — Cinematic overflow-clipped baseline reveal for headings.
 */
interface MaskRevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
  immediate?: boolean;
}

export function MaskRevealText({
  children,
  className = '',
  delay = 0,
  duration = 0.58,
  as = 'div',
  immediate = false,
}: MaskRevealTextProps) {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 0.01 });
  const active = immediate || inView;
  const Tag = motion[as];

  if (reduceMotion) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  return (
    <span ref={wrapperRef} className="block overflow-hidden pb-1.5 -mb-1.5">
      <Tag
        initial={{ y: '104%' }}
        animate={active ? { y: '0%' } : { y: '104%' }}
        transition={{ duration, delay, ease: CINEMATIC_EASE }}
        className={`block will-change-transform ${className}`}
      >
        {children}
      </Tag>
    </span>
  );
}

/**
 * 2. LetterStaggerText — Character-by-character cinematic reveal with subtle unblur.
 * Preserves full accessible text on the wrapper via aria-label.
 */
interface LetterStaggerTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

export function LetterStaggerText({
  text,
  className = '',
  delay = 0.05,
  stagger = 0.028,
  immediate = false,
}: LetterStaggerTextProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const active = immediate || inView;

  if (reduceMotion) {
    return <span className={className}>{text}</span>;
  }

  const words = text.split(' ');
  let charCounter = 0;

  return (
    <span ref={ref} aria-label={text} className={`inline-block ${className}`}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        return (
          <span
            key={`${word}-${wIdx}`}
            aria-hidden="true"
            className="inline-block whitespace-nowrap"
          >
            {chars.map((ch, cIdx) => {
              const idx = charCounter++;
              return (
                <motion.span
                  key={`${ch}-${cIdx}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={
                    active
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 16 }
                  }
                  transition={{
                    duration: 0.38,
                    delay: delay + idx * stagger,
                    ease: CINEMATIC_EASE,
                  }}
                  className="inline-block will-change-transform"
                >
                  {ch}
                </motion.span>
              );
            })}
            {wIdx < words.length - 1 ? <span>&nbsp;</span> : null}
          </span>
        );
      })}
    </span>
  );
}

/**
 * 3. WordBlurReveal — Editorial word-by-word fade + unblur for subtitles & bios.
 */
interface WordBlurRevealProps {
  text: string;
  className?: string;
  delay?: number;
  wordStep?: number;
  immediate?: boolean;
}

export function WordBlurReveal({
  text,
  className = '',
  delay = 0.12,
  wordStep = 0.026,
  immediate = false,
}: WordBlurRevealProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const active = immediate || inView;

  if (reduceMotion) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(' ');
  const effectiveStep = words.length > 20 ? 0.01 : wordStep;

  return (
    <p ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          aria-hidden="true"
          initial={{ opacity: 0, y: 8 }}
          animate={
            active
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 8 }
          }
          transition={{
            duration: 0.36,
            delay: delay + idx * effectiveStep,
            ease: CINEMATIC_EASE,
          }}
          className="inline-block mr-[0.28em]"
        >
          {word}
        </motion.span>
      ))}
    </p>
  );
}

/**
 * 4. DataDecodeText — HUD monospace cipher-decode reveal for technical eyebrows.
 */
const DECODE_GLYPHS = '0123456789ABCDEF/#_';

interface DataDecodeTextProps {
  text: string;
  className?: string;
  soundCue?: SoundCueId;
  immediate?: boolean;
}

export function DataDecodeText({
  text,
  className = '',
  soundCue,
  immediate = false,
}: DataDecodeTextProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const active = immediate || inView;
  const [display, setDisplay] = useState(text);
  const playedRef = useRef(false);

  useEffect(() => {
    if (!active || reduceMotion) {
      setDisplay(text);
      return undefined;
    }

    if (soundCue && !playedRef.current) {
      playedRef.current = true;
      soundEngine.play(soundCue);
    }

    let rafId = 0;
    const durationMs = 280;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const resolvedCount = Math.floor(progress * text.length);
      if (progress >= 1) {
        setDisplay(text);
        return;
      }

      const step = Math.floor((now - start) / 28);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '/' || ch === '&' || idx < resolvedCount) {
            return ch;
          }
          return DECODE_GLYPHS[(idx + step * 3) % DECODE_GLYPHS.length];
        })
        .join('');
      setDisplay(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reduceMotion, soundCue, text]);

  return (
    <span ref={ref} aria-label={text} className={className}>
      {display}
    </span>
  );
}

/**
 * 5. LightSweepText — Metallic light-sweep highlight reveal for honors/credentials.
 */
interface LightSweepTextProps {
  children: ReactNode;
  className?: string;
  immediate?: boolean;
}

export function LightSweepText({ children, className = '', immediate = false }: LightSweepTextProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const active = immediate || inView;

  return (
    <motion.span
      ref={ref}
      initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
      animate={reduceMotion ? undefined : active ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.52, ease: CINEMATIC_EASE }}
      className={`relative inline-block overflow-hidden ${className}`}
    >
      <span className="relative z-10">{children}</span>
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-120%' }}
          animate={active ? { x: '130%' } : { x: '-120%' }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-sky-300/30 to-transparent z-20"
        />
      )}
    </motion.span>
  );
}

/**
 * 6. ClipImageReveal — Cinematic mask + zoom-out reveal for portraits & visuals.
 */
interface ClipImageRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ClipImageReveal({
  children,
  className = '',
  delay = 0.1,
  immediate = false,
}: ClipImageRevealProps & { immediate?: boolean }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });
  const active = immediate || inView;

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{
        clipPath: 'inset(12% 4% 12% 4% round 16px)',
        scale: 1.06,
        opacity: 0.35,
        filter: 'blur(8px)',
      }}
      animate={
        active
          ? {
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              scale: 1,
              opacity: 1,
              filter: 'blur(0px)',
            }
          : {
              clipPath: 'inset(12% 4% 12% 4% round 16px)',
              scale: 1.06,
              opacity: 0.35,
              filter: 'blur(8px)',
            }
      }
      transition={{ duration: 0.72, delay, ease: CINEMATIC_EASE }}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      {/* Digital scanline pass across the portrait/visual on entry */}
      <motion.div
        aria-hidden="true"
        initial={{ y: '-100%', opacity: 0.65 }}
        animate={active ? { y: '220%', opacity: 0 } : { y: '-100%', opacity: 0.65 }}
        transition={{ duration: 1.0, delay: delay + 0.15, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-sky-400/25 to-transparent"
      />
    </motion.div>
  );
}

/**
 * 7. MagneticWrap — Subtle magnetic cursor pull + optional hover/click sound cues.
 */
interface MagneticWrapProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  disabled?: boolean;
  onSoundClick?: boolean;
  onSoundHover?: boolean;
}

export function MagneticWrap({
  children,
  className = '',
  strength = 6,
  disabled = false,
  onSoundClick = true,
  onSoundHover = true,
}: MagneticWrapProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const active = !disabled && !reduceMotion;

  const handleMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!active || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      x.set(dx * strength);
      y.set(dy * strength);
    },
    [active, strength, x, y]
  );

  const handleEnter = useCallback(() => {
    if (onSoundHover) {
      soundEngine.play('hover');
    }
  }, [onSoundHover]);

  const handleLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  const handleClick = useCallback(() => {
    if (onSoundClick) {
      soundEngine.play('click');
    }
  }, [onSoundClick]);

  return (
    <motion.div
      ref={ref}
      style={active ? { x: sx, y: sy } : undefined}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
