import { useEffect, useState } from 'react';
import { SectionId } from '../data/portfolioData';
import { scrollStore } from '../lib/scrollStore';

const SECTION_ORDER: SectionId[] = [
  'hero',
  'about',
  'projects',
  'experience',
  'certifications',
  'contact',
];

export function useScrollSection() {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafId = 0;

    const updateScrollMetrics = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, currentY / docHeight)) : 0;
      const dt = Math.max(16, now - lastTime);
      const velocity = (currentY - lastScrollY) / dt;

      scrollStore.scrollProgress = progress;
      scrollStore.scrollVelocity = Math.max(-4, Math.min(4, velocity));

      lastScrollY = currentY;
      lastTime = now;
      rafId = 0;
    };

    const handleScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateScrollMetrics);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      scrollStore.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollStore.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handlePointerLeave = () => {
      scrollStore.pointerX = 0;
      scrollStore.pointerY = 0;
    };

    updateScrollMetrics();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id as SectionId;
          if (SECTION_ORDER.includes(id)) {
            scrollStore.activeSection = id;
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -35% 0px',
        threshold: [0.15, 0.35, 0.6],
      }
    );

    SECTION_ORDER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return { activeSection };
}
