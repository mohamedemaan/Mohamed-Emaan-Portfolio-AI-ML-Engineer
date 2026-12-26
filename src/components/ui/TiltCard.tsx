import { PointerEvent, ReactNode, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { soundEngine } from '../../lib/soundEngine';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'cyan' | 'violet' | 'emerald';
  maxTilt?: number;
  disabled?: boolean;
}

const GLOW_COLORS = {
  cyan: 'rgba(56, 189, 248, 0.16)',
  violet: 'rgba(139, 92, 246, 0.18)',
  emerald: 'rgba(52, 211, 153, 0.15)',
};

const BORDER_COLORS = {
  cyan: 'hover:border-sky-400/45',
  violet: 'hover:border-violet-400/45',
  emerald: 'hover:border-emerald-400/45',
};

export function TiltCard({
  children,
  className = '',
  accent = 'cyan',
  maxTilt = 6,
  disabled = false,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const smoothRotateX = useSpring(rotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 220, damping: 24, mass: 0.6 });
  const smoothMouseX = useSpring(mouseX, { stiffness: 260, damping: 28 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 260, damping: 28 });

  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${smoothMouseX}% ${smoothMouseY}%, ${GLOW_COLORS[accent]}, transparent 70%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;

    rotateY.set((xPct - 0.5) * 2 * maxTilt);
    rotateX.set((0.5 - yPct) * 2 * maxTilt);
    mouseX.set(xPct * 100);
    mouseY.set(yPct * 100);
  };

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    setHovered(true);
    soundEngine.play('hover');
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    mouseX.set(50);
    mouseY.set(50);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        style={
          disabled
            ? undefined
            : {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative overflow-hidden hud-glass transition-colors duration-300 ${BORDER_COLORS[accent]} ${className}`}
      >
        {/* Dynamic cursor-tracking specular spotlight */}
        {!disabled && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        {/* Top inner sheen edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/35 to-transparent"
        />
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </div>
  );
}
