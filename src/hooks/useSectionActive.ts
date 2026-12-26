import { RefObject, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Reliable section visibility/activation hook that prevents the blank-section bug
 * seen with IntersectionObserver alone on instant anchor jumps or tall viewports.
 * Returns `true` immediately under reduced-motion, or as soon as the section
 * enters or has been scrolled past in the viewport.
 */
export function useSectionActive(ref: RefObject<HTMLElement | null>): {
  active: boolean;
  inView: boolean;
} {
  const reduceMotion = useReducedMotion();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      setEntered(true);
      return undefined;
    }

    const check = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Active if top is inside/above viewport (and bottom hasn't completely left above, or already passed)
      if (rect.top <= vh * 0.96) {
        setEntered(true);
      }
    };

    check();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 900) * 0.96) {
                  setEntered(true);
                }
              }
            },
            { threshold: [0, 0.01, 0.05] }
          )
        : null;

    if (observer && ref.current) {
      observer.observe(ref.current);
    }

    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check, { passive: true });
    window.addEventListener('hashchange', check);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      window.removeEventListener('hashchange', check);
    };
  }, [ref, reduceMotion]);

  const active = Boolean(reduceMotion || entered);
  return { active, inView: entered };
}
