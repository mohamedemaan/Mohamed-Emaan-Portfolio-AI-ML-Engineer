import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Mail, Volume2, VolumeX } from 'lucide-react';
import { CinematicTransitionBridge } from './components/CinematicTransitionBridge';
import { FallbackBackdrop } from './components/canvas/FallbackBackdrop';
import { ScrollVideoIntro } from './components/ScrollVideoIntro';
import { AboutSection } from './components/sections/AboutSection';
import { CertificationsSection } from './components/sections/CertificationsSection';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ScrollProgressBar } from './components/ui/ScrollProgressBar';
import { AssemblyTarget } from './cursor/AssemblyTarget';
import { CursorLayer } from './cursor/CursorLayer';
import { CANDIDATE_PROFILE } from './data/portfolioData';
import { detectQualityTier, QualityTier } from './lib/scrollStore';
import { soundEngine } from './lib/soundEngine';

// Legacy 14-scene WebGL intro remains in src/scenes/universe for rollback if ever needed.
const SceneCanvas = lazy(() => import('./components/canvas/SceneCanvas'));

export function App() {
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectQualityTier());
  const [portfolioActive, setPortfolioActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => soundEngine.isEnabled());

  const liteMode = qualityTier === 'lite';

  useEffect(() => soundEngine.subscribe(setSoundEnabled), []);

  const handleEnterPortfolio = useCallback(() => {
    setPortfolioActive(true);
    const hero = document.getElementById('hero');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => setQualityTier(detectQualityTier());
    media.addEventListener('change', handleMotionChange);
    return () => media.removeEventListener('change', handleMotionChange);
  }, []);

  // Activate the portfolio's background WebGL scene (and reveal the navbar)
  // once the user scrolls near or past the end of Scene 01 — THE UNIVERSE.
  // This guarantees at most ONE active WebGL context on AMD Athlon / 8GB RAM laptops.
  useEffect(() => {
    let rafId = 0;

    const evaluateViewport = () => {
      const hero = document.getElementById('hero');
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const enteredPortfolio = rect.top <= window.innerHeight * 0.88;
        setPortfolioActive((prev) => {
          if (!prev && enteredPortfolio) {
            soundEngine.play('intro-transition');
          }
          return enteredPortfolio;
        });
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(evaluateViewport);
      }
    };

    evaluateViewport();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-slate-100 overflow-x-clip">
        {portfolioActive && <ScrollProgressBar />}

        {/* Scroll-controlled 33.3s cinematic video intro (replaces active 14-scene WebGL intro) */}
        <ScrollVideoIntro onExitToPortfolio={handleEnterPortfolio} />

        {/* Atmospheric bridge matching the VS Code ending frame into the live portfolio */}
        <CinematicTransitionBridge visible={portfolioActive} />

        {/* 10-Agent Virtual Cursor Choreography Overlay (pointer-events: none, aria-hidden) */}
        <CursorLayer />

        {/* Existing portfolio background WebGL scene — mounted lazily after Scene 01 */}
        {portfolioActive ? (
          <Suspense fallback={<FallbackBackdrop />}>
            <SceneCanvas qualityTier={qualityTier} />
          </Suspense>
        ) : (
          <FallbackBackdrop />
        )}

        <main>
          <HeroSection />
          <AboutSection liteMode={liteMode} />
          <ProjectsSection liteMode={liteMode} />
          <ExperienceSection liteMode={liteMode} />
          <CertificationsSection liteMode={liteMode} />
          <ContactSection liteMode={liteMode} />
        </main>

        <footer className="border-t border-slate-800/80 py-8 px-4 sm:px-6 mt-8">
          <AssemblyTarget sectionId="contact" targetId="footer-bar">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-hud text-xs text-slate-400">
            <p>
              {CANDIDATE_PROFILE.name} | AI/ML Engineering
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => soundEngine.toggle()}
                aria-label={soundEnabled ? 'Mute UI sound effects' : 'Unmute UI sound effects'}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-800 hover:border-sky-400/40 hover:text-sky-200 transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-sky-300" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{soundEnabled ? 'SFX On' : 'Muted'}</span>
              </button>
              <a
                href={CANDIDATE_PROFILE.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="p-2 rounded-lg border border-slate-800 hover:border-sky-400/40 hover:text-sky-300 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={CANDIDATE_PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2 rounded-lg border border-slate-800 hover:border-violet-400/40 hover:text-violet-300 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${CANDIDATE_PROFILE.email}`}
                aria-label="Email"
                className="p-2 rounded-lg border border-slate-800 hover:border-emerald-400/40 hover:text-emerald-300 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="#universe"
                aria-label="Back to Scene 01 — The Universe"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 hover:border-sky-400/40 hover:text-sky-200 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Universe</span>
              </a>
            </div>
            </div>
          </AssemblyTarget>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default App;
