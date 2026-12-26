import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, Sparkles } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { PROJECTS, ProjectItem } from '../../data/portfolioData';
import { soundEngine } from '../../lib/soundEngine';
import {
  DataDecodeText,
  MagneticWrap,
  MaskRevealText,
} from '../motion/MotionPrimitives';
import { ProjectPreview } from '../ui/ProjectPreview';
import { TiltCard } from '../ui/TiltCard';

type FilterOption = 'All' | ProjectItem['category'];
const FILTERS: FilterOption[] = ['All', 'AI / ML', 'Decision Systems', 'Full-Stack AI'];

interface ProjectsSectionProps {
  liteMode?: boolean;
}

const ACCENT_BY_CATEGORY: Record<ProjectItem['category'], 'cyan' | 'violet' | 'emerald'> = {
  'AI / ML': 'cyan',
  'Decision Systems': 'emerald',
  'Full-Stack AI': 'violet',
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProjectsSection({ liteMode = false }: ProjectsSectionProps) {
  const reduceMotion = useReducedMotion();
  const headingPlaced = useTargetPlaced('projects', 'projects-heading');

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');
  const [userFiltered, setUserFiltered] = useState(false);

  const filteredProjects =
    selectedFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedFilter);

  return (
    <section id="projects" className="scroll-mt-20 py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <AssemblyTarget sectionId="projects" targetId="projects-heading">
          <span className="font-mono-hud text-xs uppercase tracking-widest text-sky-400 block">
            <DataDecodeText
              text="03 // Production Deployments & Research Builds"
              soundCue="projects"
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
            AI/ML &amp; Software Architecture
          </MaskRevealText>
        </AssemblyTarget>

        <AssemblyTarget sectionId="projects" targetId="projects-filters">
          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((filter) => {
              const isTabActive = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isTabActive}
                  onClick={() => {
                    soundEngine.play('click');
                    setUserFiltered(true);
                    setSelectedFilter(filter);
                  }}
                  className={`relative font-mono-hud text-xs px-3.5 py-2 rounded-xl border transition-colors cursor-pointer ${
                    isTabActive
                      ? 'text-slate-950 border-sky-300 font-semibold'
                      : 'hud-glass text-slate-300 hover:text-white hover:border-violet-400/40'
                  }`}
                >
                  {isTabActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-300 -z-0"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>
        </AssemblyTarget>
      </div>

      <motion.div layout className="space-y-6">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => {
            const accent = ACCENT_BY_CATEGORY[project.category];
            const isFeatured = project.id === 'salesmind-ai';
            const badgeColor =
              accent === 'emerald'
                ? 'bg-emerald-400/15 border-emerald-400/35 text-emerald-300'
                : accent === 'violet'
                ? 'bg-violet-400/15 border-violet-400/35 text-violet-300'
                : 'bg-sky-400/15 border-sky-400/35 text-sky-300';

            const id = project.id;
            const bypass = userFiltered;

            return (
              <motion.article
                key={id}
                layout
                initial={reduceMotion ? undefined : { opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <AssemblyTarget sectionId="projects" targetId={`project-shell-${id}`} bypass={bypass}>
                  <TiltCard
                    accent={accent}
                    maxTilt={3.5}
                    disabled={liteMode}
                    className={`rounded-2xl p-6 sm:p-8 ${
                      isFeatured ? 'ring-1 ring-sky-400/20' : ''
                    }`}
                  >
                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                      {/* Visual Architecture Preview + Telemetry */}
                      <div className="lg:col-span-5 space-y-4">
                        <AssemblyTarget
                          sectionId="projects"
                          targetId={`project-preview-${id}`}
                          bypass={bypass}
                        >
                          <ProjectPreview projectId={id} />
                        </AssemblyTarget>

                        <AssemblyTarget
                          sectionId="projects"
                          targetId={id === 'salesmind-ai' ? 'project-metrics-salesmind-ai' : `project-stack-${id}`}
                          bypass={bypass}
                          className="grid grid-cols-2 gap-2.5"
                        >
                          {project.metrics.map((metric) => (
                            <div
                              key={metric.label}
                              className="p-3 rounded-xl bg-slate-950/75 border border-slate-800/90 hover:border-sky-400/30 transition-colors"
                            >
                              <div className="font-display text-lg font-bold text-emerald-300 tabular-nums">
                                {metric.value}
                              </div>
                              <div className="font-mono-hud text-[10px] text-slate-400">
                                {metric.label}
                              </div>
                            </div>
                          ))}
                        </AssemblyTarget>
                      </div>

                      {/* Project Details & Links */}
                      <div className="lg:col-span-7 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <AssemblyTarget
                            sectionId="projects"
                            targetId={`project-title-${id}`}
                            bypass={bypass}
                          >
                            <div className="flex flex-wrap items-center gap-2.5">
                              {isFeatured && (
                                <span className="inline-flex items-center gap-1 font-mono-hud text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-gradient-to-r from-sky-400/20 to-violet-400/20 border border-sky-400/35 text-sky-200">
                                  <Sparkles className="w-3 h-3 text-sky-300" />
                                  <span>Flagship</span>
                                </span>
                              )}
                              <span
                                className={`font-mono-hud text-xs px-2.5 py-0.5 rounded-md border ${badgeColor}`}
                              >
                                {project.category}
                              </span>
                              <span className="font-mono-hud text-xs text-slate-400">
                                {project.period}
                              </span>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                              {project.title}
                            </h3>
                            <p className="text-sm sm:text-base text-sky-200/90 mt-1">
                              {project.subtitle}
                            </p>
                          </AssemblyTarget>

                          <AssemblyTarget
                            sectionId="projects"
                            targetId={
                              id === 'hexamind' ? `project-title-hexamind` : `project-actions-${id}`
                            }
                            bypass={bypass}
                            className="flex flex-wrap items-center gap-2.5 shrink-0"
                          >
                            {project.liveUrl && (
                              <MagneticWrap strength={5}>
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-300 text-slate-950 font-semibold text-xs hover:shadow-[0_0_24px_rgba(56,189,248,0.35)] transition-all"
                                >
                                  <span>Live App</span>
                                  <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </a>
                              </MagneticWrap>
                            )}
                            {project.repoUrl && (
                              <MagneticWrap strength={5}>
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 font-medium text-xs hover:border-violet-400/55 hover:text-white transition-colors"
                                >
                                  <Github className="w-3.5 h-3.5" />
                                  <span>GitHub Repo</span>
                                </a>
                              </MagneticWrap>
                            )}
                          </AssemblyTarget>
                        </div>

                        {/* Architecture & Engineering Highlights */}
                        <AssemblyTarget
                          sectionId="projects"
                          targetId={
                            id === 'ahnaf-co' ? `project-title-ahnaf-co` : `project-highlights-${id}`
                          }
                          bypass={bypass}
                        >
                          <ul className="space-y-2.5">
                            {project.highlights.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                              >
                                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </AssemblyTarget>

                        {/* Stack Tags */}
                        <AssemblyTarget
                          sectionId="projects"
                          targetId={
                            id === 'ahnaf-co' ? `project-actions-ahnaf-co` : `project-stack-${id}`
                          }
                          bypass={bypass}
                          className="flex flex-wrap gap-2 pt-3 border-t border-slate-800/80"
                        >
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="font-mono-hud text-[11px] px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:border-sky-400/40 hover:text-sky-200 transition-colors"
                            >
                              {tech}
                            </span>
                          ))}
                        </AssemblyTarget>
                      </div>
                    </div>
                  </TiltCard>
                </AssemblyTarget>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
