import { ArrowDown, RotateCcw, Sparkles, Zap } from 'lucide-react';
import type { QualityTier } from '../../../lib/scrollStore';
import { ACT_METADATA } from '../cinematics/timeline';
import { UNIVERSE_QUALITY_PRESETS } from '../qualityPresets';
import type { UniverseActId } from '../types';

interface UniverseHUDProps {
  activeAct: UniverseActId;
  qualityTier: QualityTier;
  progress: number;
  reducedMotion: boolean;
  onToggleQuality: () => void;
  onReplay: () => void;
  onSkipToPortfolio: () => void;
}

/**
 * Minimal science-fiction film overlay framing Scene 01 — THE UNIVERSE.
 * Keeps copy sparse and cinematic so the procedural galaxy remains the star.
 */
export function UniverseHUD({
  activeAct,
  qualityTier,
  progress,
  reducedMotion,
  onToggleQuality,
  onReplay,
  onSkipToPortfolio,
}: UniverseHUDProps) {
  const meta = ACT_METADATA[activeAct];
  const preset = UNIVERSE_QUALITY_PRESETS[qualityTier];
  const isLite = qualityTier === 'lite';
  const showOpeningTitle = progress < 0.34;
  const showHandoffHint = progress >= 0.78;
  const titleOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.14) / 0.22));

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
      {/* Top bar: scene badge + minimal utility controls */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 font-mono-hud text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-sky-300/90">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]" />
            <span>Scene 01 — The Universe</span>
          </div>
          <p className="font-mono-hud text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-slate-400/90">
            0{meta.index} / 05 • {meta.label}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {!reducedMotion && (
            <button
              type="button"
              onClick={onReplay}
              title="Replay opening sequence from darkness"
              aria-label="Replay Universe intro"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/60 px-2.5 py-1.5 font-mono-hud text-[10px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition-colors hover:border-sky-400/50 hover:text-sky-200 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleQuality}
            title={`Quality: ${preset.label} (~${preset.estimatedDrawCalls} draw calls)`}
            aria-label={`Switch rendering quality (current: ${preset.label})`}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono-hud text-[10px] uppercase tracking-wider backdrop-blur-md transition-colors cursor-pointer ${
              isLite
                ? 'border-amber-400/35 bg-slate-950/65 text-amber-200 hover:border-amber-300/60'
                : 'border-violet-400/35 bg-slate-950/65 text-violet-200 hover:border-sky-400/55 hover:text-sky-100'
            }`}
          >
            {isLite ? (
              <Zap className="h-3 w-3 text-amber-300" />
            ) : (
              <Sparkles className="h-3 w-3 text-sky-300" />
            )}
            <span>{preset.label}</span>
          </button>

          <button
            type="button"
            onClick={onSkipToPortfolio}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/75 bg-slate-950/70 px-3 py-1.5 font-mono-hud text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md transition-all hover:border-sky-400/55 hover:bg-sky-400/12 hover:text-white cursor-pointer"
          >
            <span>Enter Portfolio</span>
            <ArrowDown className="h-3 w-3 text-sky-300" />
          </button>
        </div>
      </div>

      {/* Center cinematic title card (fades gently as camera enters the nebula) */}
      {showOpeningTitle && (
        <div
          className="mx-auto max-w-2xl text-center transition-opacity duration-500"
          style={{ opacity: titleOpacity }}
        >
          <p className="font-mono-hud text-[10px] sm:text-xs uppercase tracking-[0.42em] text-indigo-300/80 mb-3">
            Mohamed Emaan A
          </p>
          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[0.14em] text-white/95 drop-shadow-[0_0_32px_rgba(99,102,241,0.35)]">
            THE UNIVERSE
          </h1>
          <p className="mt-3 font-mono-hud text-[11px] sm:text-xs tracking-[0.26em] uppercase text-slate-300/75">
            Procedural Spiral Galaxy • Deep Space Prelude
          </p>
        </div>
      )}

      {/* Scene 02 handoff title card at the outer spiral arm anchor */}
      {showHandoffHint && (
        <div className="mx-auto max-w-lg text-center">
          <p className="font-mono-hud text-[10px] uppercase tracking-[0.34em] text-amber-200/85">
            Next Sequence Prepared
          </p>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-[0.08em] text-white/95">
            Scene 02 — Solar System
          </p>
          <p className="mt-1.5 font-mono-hud text-[11px] text-slate-300/75">
            Outer spiral arm locked • Continue scrolling to enter the portfolio
          </p>
        </div>
      )}

      {/* Bottom strip: scroll cue & fine timeline scrubber bar */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full max-w-xs items-center gap-3">
          <span className="font-mono-hud text-[9px] uppercase tracking-widest text-slate-400">
            01
          </span>
          <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-violet-400 transition-[width] duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <span className="font-mono-hud text-[9px] uppercase tracking-widest text-slate-400">
            02
          </span>
        </div>

        <button
          type="button"
          onClick={onSkipToPortfolio}
          aria-label="Scroll to continue journey"
          className="pointer-events-auto inline-flex items-center gap-2 font-mono-hud text-[10px] uppercase tracking-[0.26em] text-slate-300/80 transition-colors hover:text-sky-300 cursor-pointer"
        >
          <span>{showHandoffHint ? 'Continue to Portfolio' : 'Scroll to Explore'}</span>
          <ArrowDown className={`h-3 w-3 text-sky-400 ${reducedMotion ? '' : 'animate-bounce'}`} />
        </button>
      </div>
    </div>
  );
}
