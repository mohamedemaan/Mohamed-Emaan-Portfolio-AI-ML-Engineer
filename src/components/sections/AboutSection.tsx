import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Brain, Code2, Cpu, FileDown, Globe, MapPin, Phone, Server } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { CANDIDATE_PROFILE, PROFILE_ACTIONS, SKILL_GROUPS } from '../../data/portfolioData';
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

function LinkedInBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="w-[18px] h-[18px] fill-current"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function GitHubBrandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="w-[18px] h-[18px] fill-current"
    >
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

const ACTION_BASE_CLASSES =
  'group/btn relative w-11 h-11 sm:w-[38px] sm:h-[38px] rounded-[11px] sm:rounded-[10px] grid place-items-center bg-slate-950/85 border border-slate-800/90 text-slate-300 backdrop-blur-md transition-all duration-200 ease-out hover:scale-[1.08] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]';

const TOOLTIP_BASE_CLASSES =
  'pointer-events-none absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 bottom-full mb-2 z-30 whitespace-nowrap rounded-lg border border-slate-700/80 bg-[#040711]/95 px-2.5 py-1 font-mono-hud text-[10px] tracking-wide text-slate-100 shadow-lg opacity-0 translate-y-1 transition-all duration-200 group-hover/btn:opacity-100 group-hover/btn:translate-y-0 group-focus-visible/btn:opacity-100 group-focus-visible/btn:translate-y-0';

export function AboutSection({ liteMode = false }: AboutSectionProps) {
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);

  const eyebrowPlaced = useTargetPlaced('about', 'about-eyebrow');
  const headingPlaced = useTargetPlaced('about', 'about-heading');
  const portraitPlaced = useTargetPlaced('about', 'about-portrait');
  const linkedinPlaced = useTargetPlaced('about', 'about-linkedin-button');
  const githubPlaced = useTargetPlaced('about', 'about-github-button');
  const resumePlaced = useTargetPlaced('about', 'about-resume-button');
  const phonePlaced = useTargetPlaced('about', 'about-phone-button');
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
            <div className="profile-media-layout flex flex-col-reverse sm:grid sm:grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 sm:gap-4">
              {/* Four vertically aligned action buttons (horizontal centered row on narrow mobile) */}
              <div
                aria-label="Profile quick actions"
                className="profile-action-rail flex flex-row sm:flex-col items-center justify-center gap-2.5 sm:gap-[10px] shrink-0"
              >
                <AssemblyTarget sectionId="about" targetId="about-linkedin-button" as="span" className="inline-block">
                  <a
                    href={PROFILE_ACTIONS.linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={PROFILE_ACTIONS.linkedin.ariaLabel}
                    title={PROFILE_ACTIONS.linkedin.label}
                    tabIndex={linkedinPlaced ? undefined : -1}
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className={`${ACTION_BASE_CLASSES} hover:border-[#0A66C2]/75 hover:bg-[#0A66C2]/15 hover:text-[#60A5FA] hover:shadow-[0_0_20px_rgba(10,102,194,0.36)] focus-visible:ring-[#0A66C2]`}
                  >
                    <LinkedInBrandIcon />
                    <span role="tooltip" className={TOOLTIP_BASE_CLASSES}>
                      {PROFILE_ACTIONS.linkedin.label}
                    </span>
                  </a>
                </AssemblyTarget>

                <AssemblyTarget sectionId="about" targetId="about-github-button" as="span" className="inline-block">
                  <a
                    href={PROFILE_ACTIONS.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={PROFILE_ACTIONS.github.ariaLabel}
                    title={PROFILE_ACTIONS.github.label}
                    tabIndex={githubPlaced ? undefined : -1}
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className={`${ACTION_BASE_CLASSES} hover:border-[#E2E8F0]/60 hover:bg-slate-200/10 hover:text-[#F8FAFC] hover:shadow-[0_0_20px_rgba(226,232,240,0.22)] focus-visible:ring-[#E2E8F0]`}
                  >
                    <GitHubBrandIcon />
                    <span role="tooltip" className={TOOLTIP_BASE_CLASSES}>
                      {PROFILE_ACTIONS.github.label}
                    </span>
                  </a>
                </AssemblyTarget>

                <AssemblyTarget sectionId="about" targetId="about-resume-button" as="span" className="inline-block">
                  <a
                    href={PROFILE_ACTIONS.resume.url}
                    download={PROFILE_ACTIONS.resume.filename}
                    aria-label={PROFILE_ACTIONS.resume.ariaLabel}
                    title={PROFILE_ACTIONS.resume.label}
                    tabIndex={resumePlaced ? undefined : -1}
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className={`${ACTION_BASE_CLASSES} hover:border-[#34D399]/70 hover:bg-[#34D399]/15 hover:text-[#34D399] hover:shadow-[0_0_20px_rgba(52,211,153,0.3)] focus-visible:ring-[#34D399]`}
                  >
                    <FileDown className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span role="tooltip" className={TOOLTIP_BASE_CLASSES}>
                      {PROFILE_ACTIONS.resume.label}
                    </span>
                  </a>
                </AssemblyTarget>

                <AssemblyTarget sectionId="about" targetId="about-phone-button" as="span" className="inline-block">
                  <a
                    href={PROFILE_ACTIONS.phone.href}
                    aria-label={PROFILE_ACTIONS.phone.ariaLabel}
                    title={`${PROFILE_ACTIONS.phone.label} (${PROFILE_ACTIONS.phone.display})`}
                    tabIndex={phonePlaced ? undefined : -1}
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className={`${ACTION_BASE_CLASSES} hover:border-[#A78BFA]/70 hover:bg-[#A78BFA]/15 hover:text-[#A78BFA] hover:shadow-[0_0_20px_rgba(167,139,250,0.32)] focus-visible:ring-[#A78BFA]`}
                  >
                    <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span role="tooltip" className={TOOLTIP_BASE_CLASSES}>
                      {PROFILE_ACTIONS.phone.label}
                    </span>
                  </a>
                </AssemblyTarget>
              </div>

              {/* Portrait shifted right slightly inside the card */}
              <AssemblyTarget
                sectionId="about"
                targetId="about-portrait"
                className="w-full flex justify-center sm:justify-end"
              >
                <ClipImageReveal
                  immediate={portraitPlaced}
                  className="w-56 h-64 sm:w-64 sm:h-72 lg:w-60 lg:h-72 xl:w-64 xl:h-72 rounded-2xl border border-sky-400/30 bg-gradient-to-br from-slate-800/90 via-[#070f22] to-[#0d0720] shadow-2xl"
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
            </div>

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
