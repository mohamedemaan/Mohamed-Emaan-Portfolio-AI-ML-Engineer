import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, ShieldCheck, Trophy, X } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { CERTIFICATIONS, CertificationItem } from '../../data/portfolioData';
import { soundEngine } from '../../lib/soundEngine';
import { DataDecodeText, LightSweepText } from '../motion/MotionPrimitives';
import { TiltCard } from '../ui/TiltCard';

interface CertificationsSectionProps {
  liteMode?: boolean;
}

const CARD_STYLES: {
  accent: 'cyan' | 'violet' | 'emerald';
  iconWrap: string;
  issuerColor: string;
  Icon: typeof Award;
}[] = [
  {
    accent: 'cyan',
    iconWrap: 'bg-sky-400/15 border-sky-400/35 text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.18)]',
    issuerColor: 'text-sky-300',
    Icon: ShieldCheck,
  },
  {
    accent: 'violet',
    iconWrap: 'bg-violet-400/15 border-violet-400/35 text-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.18)]',
    issuerColor: 'text-violet-300',
    Icon: Award,
  },
  {
    accent: 'emerald',
    iconWrap: 'bg-emerald-400/15 border-emerald-400/35 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.18)]',
    issuerColor: 'text-emerald-300',
    Icon: Trophy,
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function CertificationsSection({ liteMode = false }: CertificationsSectionProps) {
  const headingPlaced = useTargetPlaced('certifications', 'certifications-heading');
  const reduceMotion = useReducedMotion();

  const [selectedCert, setSelectedCert] = useState<{
    item: CertificationItem;
    index: number;
  } | null>(null);

  useEffect(() => {
    if (!selectedCert) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.play('modal-close');
        setSelectedCert(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCert]);

  return (
    <section id="certifications" className="scroll-mt-20 py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <AssemblyTarget sectionId="certifications" targetId="certifications-heading" className="mb-10">
        <span className="font-mono-hud text-xs uppercase tracking-widest text-sky-400 block">
          <DataDecodeText
            text="05 // Verified Credentials & Honors"
            soundCue="certifications"
            immediate={headingPlaced}
          />
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
          <LightSweepText immediate={headingPlaced}>Certifications &amp; Achievements</LightSweepText>
        </h2>
      </AssemblyTarget>

      <div className="grid md:grid-cols-3 gap-5">
        {CERTIFICATIONS.map((cert, idx) => {
          const style = CARD_STYLES[idx % CARD_STYLES.length];
          const Icon = style.Icon;

          return (
            <AssemblyTarget
              key={cert.title}
              sectionId="certifications"
              targetId={`cert-card-${idx}`}
              className="h-full"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.play('modal-open');
                  setSelectedCert({ item: cert, index: idx });
                }}
                className="w-full h-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl"
              >
                <TiltCard
                  accent={style.accent}
                  maxTilt={7}
                  disabled={liteMode}
                  className="rounded-2xl p-6 flex flex-col justify-between space-y-5 h-full"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <AssemblyTarget sectionId="certifications" targetId={`cert-badge-${idx}`} as="span" className="inline-block">
                        <div
                          className={`h-11 w-11 rounded-xl border flex items-center justify-center ${style.iconWrap}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                      </AssemblyTarget>
                      <span className="font-mono-hud text-[10px] uppercase tracking-widest text-slate-500">
                        0{idx + 1}
                      </span>
                    </div>

                    <div>
                      <span className={`font-mono-hud text-xs block ${style.issuerColor}`}>
                        {cert.issuer}
                      </span>
                      <h3 className="font-display text-lg font-bold text-white mt-1.5 leading-snug">
                        {cert.title}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed">{cert.details}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 font-mono-hud text-[11px] text-slate-400">
                    <span>{cert.meta}</span>
                    <span className="text-[10px] text-sky-400/80 shrink-0">Inspect →</span>
                  </div>
                </TiltCard>
              </button>
            </AssemblyTarget>
          );
        })}
      </div>

      {/* Credential Spotlight Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              soundEngine.play('modal-close');
              setSelectedCert(null);
            }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            {(() => {
              const style = CARD_STYLES[selectedCert.index % CARD_STYLES.length];
              const Icon = style.Icon;
              return (
                <motion.div
                  initial={reduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 14 }}
                  animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.28, ease: EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg hud-glass rounded-2xl p-6 sm:p-8 space-y-5 relative"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className={`h-12 w-12 rounded-xl border flex items-center justify-center ${style.iconWrap}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('modal-close');
                        setSelectedCert(null);
                      }}
                      aria-label="Close credential details"
                      className="p-2 rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-300 hover:text-white hover:border-sky-400/50 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <span className={`font-mono-hud text-xs uppercase tracking-wider ${style.issuerColor}`}>
                      {selectedCert.item.issuer}
                    </span>
                    <h3 id="cert-modal-title" className="font-display text-2xl font-bold text-white mt-1.5">
                      {selectedCert.item.title}
                    </h3>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedCert.item.details}
                  </p>

                  <div className="pt-4 border-t border-slate-800/80 font-mono-hud text-xs text-slate-300">
                    {selectedCert.item.meta}
                  </div>
                </motion.div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
