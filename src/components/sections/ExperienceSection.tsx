import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Briefcase, GraduationCap } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { EDUCATION, INTERNSHIPS } from '../../data/portfolioData';
import { DataDecodeText, MaskRevealText } from '../motion/MotionPrimitives';
import { TiltCard } from '../ui/TiltCard';

interface ExperienceSectionProps {
  liteMode?: boolean;
}

export function ExperienceSection({ liteMode = false }: ExperienceSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const headingPlaced = useTargetPlaced('experience', 'experience-heading');
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 55%'],
  });
  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className="scroll-mt-20 py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <AssemblyTarget sectionId="experience" targetId="experience-heading" className="mb-10">
        <span className="font-mono-hud text-xs uppercase tracking-widest text-sky-400 block">
          <DataDecodeText
            text="04 // Industry Internships & Academic Track"
            soundCue="experience"
            immediate={headingPlaced}
          />
        </span>
        <MaskRevealText
          as="h2"
          delay={0.04}
          duration={0.5}
          immediate={headingPlaced}
          className="text-3xl sm:text-4xl font-bold text-white mt-2"
        >
          Experience &amp; Education
        </MaskRevealText>
      </AssemblyTarget>

      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Interactive Vertical Glowing Internship Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <AssemblyTarget sectionId="experience" targetId="experience-intern-label">
            <div className="flex items-center gap-2 font-mono-hud text-xs uppercase tracking-wider text-slate-300">
              <Briefcase className="w-4 h-4 text-sky-400" />
              <span>Internship Experience</span>
            </div>
          </AssemblyTarget>

          <div ref={timelineRef} className="relative pl-7 sm:pl-9 space-y-6">
            <AssemblyTarget
              sectionId="experience"
              targetId="experience-spine"
              className="pointer-events-none absolute left-[11px] sm:left-[13px] top-3 bottom-3 w-[2px]"
            >
              <div
                aria-hidden="true"
                className="h-full w-full rounded-full bg-slate-800/90"
              />
              <motion.div
                aria-hidden="true"
                style={liteMode || reduceMotion ? { scaleY: 1 } : { scaleY: spineScaleY }}
                className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-sky-400 via-violet-400 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.55)]"
              />
            </AssemblyTarget>

            {INTERNSHIPS.map((intern, idx) => (
              <AssemblyTarget
                key={`${intern.company}-${intern.period}`}
                sectionId="experience"
                targetId={`experience-intern-${idx}`}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-7 sm:-left-9 top-6 h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-[#040711] border-2 border-sky-400 flex items-center justify-center shadow-[0_0_18px_rgba(56,189,248,0.6)]"
                >
                  <span className="h-2 w-2 rounded-full bg-sky-300" />
                </span>

                <TiltCard
                  accent={idx === 0 ? 'cyan' : 'violet'}
                  maxTilt={4.5}
                  disabled={liteMode}
                  className="rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-white">{intern.role}</h3>
                      <p className="text-sm text-sky-300 font-medium">{intern.company}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{intern.location}</p>
                    </div>
                    <span className="font-mono-hud text-xs px-3 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-300">
                      {intern.period}
                    </span>
                  </div>

                  {intern.project && (
                    <div className="font-mono-hud text-xs text-emerald-300 bg-emerald-400/10 border border-emerald-400/25 px-3 py-1.5 rounded-lg inline-block">
                      Project: {intern.project}
                    </div>
                  )}

                  <ul className="space-y-2 text-sm text-slate-300">
                    {intern.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/75">
                    {intern.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-hud text-[11px] px-2.5 py-0.5 rounded bg-slate-950/90 border border-slate-800 text-slate-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </TiltCard>
              </AssemblyTarget>
            ))}
          </div>
        </div>

        {/* Academic Background */}
        <div className="lg:col-span-5 space-y-6">
          <AssemblyTarget sectionId="experience" targetId="experience-edu-label">
            <div className="flex items-center gap-2 font-mono-hud text-xs uppercase tracking-wider text-slate-300">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              <span>Academic Background</span>
            </div>
          </AssemblyTarget>

          <div className="space-y-4">
            {EDUCATION.map((edu, idx) => (
              <AssemblyTarget
                key={edu.degree}
                sectionId="experience"
                targetId={`experience-edu-${idx}`}
              >
                <TiltCard
                  accent={idx === 0 ? 'emerald' : 'violet'}
                  maxTilt={5}
                  disabled={liteMode}
                  className="rounded-2xl p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-hud text-xs text-sky-300">{edu.period}</span>
                    <span className="font-mono-hud text-xs px-2.5 py-0.5 rounded bg-emerald-400/15 border border-emerald-400/30 text-emerald-300">
                      {edu.score}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-white">
                    {edu.degree}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400">{edu.institution}</p>
                </TiltCard>
              </AssemblyTarget>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
