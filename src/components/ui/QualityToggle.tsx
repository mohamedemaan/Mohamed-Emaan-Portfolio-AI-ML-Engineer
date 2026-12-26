import { Sparkles, Zap } from 'lucide-react';
import { QualityTier } from '../../lib/scrollStore';

interface QualityToggleProps {
  qualityTier: QualityTier;
  onToggle: () => void;
}

export function QualityToggle({ qualityTier, onToggle }: QualityToggleProps) {
  const isLite = qualityTier === 'lite';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isLite ? 'Switch to Full 3D Mode' : 'Switch to Lite Mode'}
      title={isLite ? 'Enable Full 3D effects' : 'Reduce 3D effects for battery/performance'}
      className={`inline-flex items-center gap-1.5 font-mono-hud text-[11px] px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
        isLite
          ? 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-sky-400/45 hover:text-sky-200'
          : 'border-violet-400/35 bg-violet-500/12 text-violet-200 hover:border-sky-400/50 hover:text-sky-100'
      }`}
    >
      {isLite ? (
        <>
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>Lite</span>
        </>
      ) : (
        <>
          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
          <span>3D</span>
        </>
      )}
    </button>
  );
}
