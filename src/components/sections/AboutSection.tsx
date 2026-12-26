import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Brain, Code2, Cpu, Globe, MapPin, Server } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { CANDIDATE_PROFILE, SKILL_GROUPS } from '../../data/portfolioData';
import { soundEngine } from '../../lib/soundEngine';
import {
  ClipImageReveal,
  DataDecodeText,
  MaskRevealText,
} from '../motion/MotionPrimitives';
import { TiltCard } from '../ui/TiltCard';

interface AboutSectionProps {
  liteMode?: boolean;
}

const CATEGORY_ICONS = [Brain, Cpu, Code2, Server];

export function AboutSection({ liteMode = false }: AboutSectionProps) {
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);

  const eyebrowPlaced = useTargetPlaced('about', 'about-eyebrow');
  const headingPlaced = useTargetPlaced('about', 'about-heading');
  const portraitPlaced = useTargetPlaced('about', 'about-portrait');
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: portraitWrapRef,
    offset: ['start end', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [14, -14]);

  return (
    <section id="about" className="scroll-mt-20 py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <AssemblyTarget sectionId="about" targetId="about-eyebrow" as="span" className="inline-block">
            <span className="font-mono-hud text-xs uppercase tracking-widest text-sky-400 block">
              <DataDecodeText
                text="02 // Identity & Technical Matrix"
                soundCue="about"
                immediate={eyebrowPlaced}
              />
            </span>
          </AssemblyTarget>
          <AssemblyTarget sectionId="about" targetId="about-heading">
            <MaskRevealText
              as="h2"
              delay={0.04}
              duration={0.5}
              immediate={headingPlaced}
              className="text-3xl sm:text-4xl font-bold text-white mt-2"
            >
              Engineering Scalable Intelligence
            </MaskRevealText>
          </AssemblyTarget>
        </div>

        <AssemblyTarget sectionId="about" targetId="about-location" className="inline-block">
          <div className="inline-flex items-center gap-2 font-mono-hud text-xs text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span>{CANDIDATE_PROFILE.location}</span>
          </div>
        </AssemblyTarget>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* 3D Tilt Identity & Portrait Frame */}
        <div ref={portraitWrapRef} className="lg:col-span-5">
          <TiltCard accent="cyan" maxTilt={5} disabled={liteMode} className="rounded-2xl p-6 space-y-6">
            <AssemblyTarget sectionId="about" targetId="about-portrait">
              <ClipImageReveal
                immediate={portraitPlaced}
                className="mx-auto w-56 h-64 sm:w-64 sm:h-72 rounded-2xl border border-sky-400/30 bg-gradient-to-br from-slate-800/90 via-[#070f22] to-[#0d0720] shadow-2xl"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(56,189,248,0.24),transparent_62%)] pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(139,92,246,0.22),transparent_58%)] pointer-events-none" />

                {!imgError ? (
                  <>
                    <motion.img
                      src={CANDIDATE_PROFILE.portraitPath}
                      alt={`${CANDIDATE_PROFILE.name} — Formal Portrait`}
                      loading="lazy"
                      onError={() => setImgError(true)}
                      style={liteMode || reduceMotion ? undefined : { y: portraitY }}
                      className="portrait-cinematic-blend w-full h-[108%] -mt-[4%] object-cover object-top contrast-[1.05] brightness-[0.93]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_74%_82%_at_50%_46%,transparent_42%,rgba(7,15,34,0.82)_80%,#040711_100%)]"
                    />
                  </>
                ) : (
                  <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 cyber-grid">
                    <div className="relative h-24 w-24 rounded-2xl border border-sky-400/40 bg-gradient-to-br from-sky-400/18 via-indigo-500/18 to-violet-500/22 flex items-center justify-center shadow-[0_0_40px_rgba(56,189,248,0.2)]">
                      <span className="font-display text-4xl font-bold text-gradient-hero">ME</span>
                    </div>
                    <span className="font-display font-semibold text-sm text-white mt-4">
                      {CANDIDATE_PROFILE.name}
                    </span>
                    <span className="font-mono-hud text-[11px] text-sky-300/90 mt-0.5">
                      {CANDIDATE_PROFILE.role}
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040711] via-[#040711]/75 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between font-mono-hud text-[11px] text-sky-200">
                  <span>ID: EMAAN-2027</span>
                  <span className="px-2 py-0.5 rounded bg-violet-500/25 border border-violet-400/35 text-violet-200">
                    AI &amp; DS
                  </span>
                </div>
              </ClipImageReveal>
            </AssemblyTarget>

            <AssemblyTarget sectionId="about" targetId="about-bio">
              <p className="text-sm text-slate-300 leading-relaxed">
                {CANDIDATE_PROFILE.summary}
              </p>
            </AssemblyTarget>

            <AssemblyTarget sectionId="about" targetId="about-languages">
              <div className="pt-3 border-t border-slate-800/90 space-y-2.5">
                <div className="flex items-center gap-2 font-mono-hud text-xs text-slate-400">
                  <Globe className="w-4 h-4 text-sky-400" />
                  <span>Languages</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CANDIDATE_PROFILE.languages.map((lang) => (
                    <div
                      key={lang.name}
                      className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/90 hover:border-sky-400/30 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-100">{lang.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{lang.level}</div>
                    </div>
                  ))}
                </div>
              </div>
            </AssemblyTarget>
          </TiltCard>
        </div>

        {/* Interactive 3D Technical Skills Matrix — placed sequentially card-by-card */}
        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          {SKILL_GROUPS.map((group, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            const accent =
              group.accent === 'emerald'
                ? 'emerald'
                : group.accent === 'indigo'
                ? 'violet'
                : 'cyan';

            const badgeStyle =
              group.accent === 'emerald'
                ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200 hover:border-emerald-300/60 hover:bg-emerald-400/18'
                : group.accent === 'indigo'
                ? 'border-violet-400/25 bg-violet-400/10 text-violet-200 hover:border-violet-300/60 hover:bg-violet-400/18'
                : 'border-sky-400/25 bg-sky-400/10 text-sky-200 hover:border-sky-300/60 hover:bg-sky-400/18';

            const iconWrap =
              group.accent === 'emerald'
                ? 'bg-emerald-400/15 border-emerald-400/30 text-emerald-300'
                : group.accent === 'indigo'
                ? 'bg-violet-400/15 border-violet-400/30 text-violet-300'
                : 'bg-sky-400/15 border-sky-400/30 text-sky-300';

            return (
              <AssemblyTarget
                key={group.category}
                sectionId="about"
                targetId={`about-skill-${idx}`}
                className="h-full"
              >
                <TiltCard
                  accent={accent}
                  maxTilt={7}
                  disabled={liteMode}
                  className="rounded-2xl p-5 space-y-4 h-full"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${iconWrap}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <h3 className="font-display font-semibold text-base text-white">
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono-hud text-[10px] text-slate-500">
                      {group.items.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        onMouseEnter={() => soundEngine.play('hover')}
                        className={`font-mono-hud text-xs px-2.5 py-1 rounded-lg border transition-all duration-200 hover:-translate-y-0.5 ${badgeStyle}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </TiltCard>
              </AssemblyTarget>
            );
          })}
        </div>
      </div>
    </section>
  );
}
