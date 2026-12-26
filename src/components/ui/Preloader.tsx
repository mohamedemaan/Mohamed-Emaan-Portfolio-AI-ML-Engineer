import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CANDIDATE_PROFILE } from '../../data/portfolioData';

interface PreloaderProps {
  sceneReady: boolean;
}

export function Preloader({ sceneReady }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const minTimer = window.setTimeout(() => setMinElapsed(true), 420);
    // Safety cap so slow/blocked GPUs never delay content access
    const maxTimer = window.setTimeout(() => setVisible(false), 1250);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  useEffect(() => {
    if (sceneReady && minElapsed) {
      const doneTimer = window.setTimeout(() => setVisible(false), 120);
      return () => window.clearTimeout(doneTimer);
    }
    return undefined;
  }, [sceneReady, minElapsed]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040711]"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative h-16 w-16 rounded-2xl border border-sky-400/40 bg-sky-400/10 flex items-center justify-center shadow-[0_0_40px_rgba(56,189,248,0.22)]"
            >
              <span className="font-display text-xl font-bold tracking-tight text-white">ME</span>
              <motion.span
                className="absolute inset-0 rounded-2xl border border-violet-400/50"
                animate={{ scale: [1, 1.24, 1], opacity: [0.65, 0, 0.65] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>

            <div className="text-center space-y-1.5">
              <p className="font-display text-sm font-semibold tracking-wide text-slate-100">
                {CANDIDATE_PROFILE.name}
              </p>
              <p className="font-mono-hud text-[10px] uppercase tracking-[0.24em] text-sky-400/85">
                Initializing 3D Environment
              </p>
            </div>

            <div className="h-[2px] w-40 overflow-hidden rounded-full bg-slate-800/90">
              <motion.div
                className="h-full w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
