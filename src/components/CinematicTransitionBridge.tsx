import { motion, useReducedMotion } from 'framer-motion';

interface CinematicTransitionBridgeProps {
  visible: boolean;
}

/**
 * Seamless atmospheric dissolve between the 33.3s VS Code closing frame
 * ("VITE v6.2.0 ready in 312 ms") and the live Hero assembly canvas.
 */
export function CinematicTransitionBridge({ visible }: CinematicTransitionBridgeProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative -mt-20 h-24 w-full overflow-hidden z-20"
    >
      <motion.div
        initial={{ opacity: 0.45 }}
        animate={{ opacity: visible ? 1 : 0.45 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-gradient-to-b from-transparent via-[#040711]/80 to-[#040711]"
      />
      <motion.div
        initial={{ scaleX: 0.25, opacity: 0 }}
        animate={{
          scaleX: visible ? 1 : 0.25,
          opacity: visible ? 0.65 : 0,
        }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-1/2 inset-x-0 mx-auto max-w-4xl h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
      />
    </div>
  );
}
