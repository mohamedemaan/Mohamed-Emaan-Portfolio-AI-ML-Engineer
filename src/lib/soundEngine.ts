/**
 * Lightweight, copyright-safe Web Audio API synthesizer for subtle UI,
 * cursor choreography, and cinematic section cues.
 * - Defaults to MUTED (enabled = false) to respect autoplay & professional UX.
 * - Only initializes AudioContext after explicit user interaction/toggle.
 * - Enforces simultaneous voice caps, cooldowns, and reverse-scroll suppression.
 */

export type SoundCueId =
  | 'intro-transition'
  | 'hero'
  | 'about'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'contact'
  | 'hover'
  | 'click'
  | 'confirm'
  | 'modal-open'
  | 'modal-close'
  | 'cursor-enter'
  | 'cursor-select'
  | 'cursor-pickup'
  | 'cursor-carry'
  | 'cursor-snap'
  | 'image-focus'
  | 'border-draw'
  | 'section-complete'
  | 'finale-resolve';

const STORAGE_KEY = 'emaan_portfolio_sound_enabled';
const MAX_ACTIVE_VOICES = 5;

class PortfolioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  // Default muted per accessibility & autoplay policy
  private enabled = false;
  private unlocked = false;
  private activeVoices = 0;
  private lastPlayedAt: Partial<Record<SoundCueId, number>> = {};
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === 'true') {
          this.enabled = true;
        }
      } catch {
        // Ignore storage restrictions
      }
      this.installGestureUnlock();
    }
  }

  private installGestureUnlock() {
    const unlock = () => {
      this.unlocked = true;
      if (this.enabled) {
        this.ensureContext();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  private isReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.enabled || !this.unlocked) {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  subscribe(cb: (enabled: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
    if (next) {
      this.unlocked = true;
      this.ensureContext();
      this.play('confirm');
    }
    this.listeners.forEach((cb) => cb(this.enabled));
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  private canPlay(cue: SoundCueId, cooldownMs: number): boolean {
    if (!this.enabled || !this.unlocked) return false;
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return false;
    const now = performance.now();
    const prev = this.lastPlayedAt[cue] ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedAt[cue] = now;
    return true;
  }

  private tone(
    ctx: AudioContext,
    dest: AudioNode,
    opts: {
      type: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      duration: number;
      gain: number;
      delay?: number;
    }
  ) {
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return;
    this.activeVoices += 1;
    const start = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = opts.type;
    osc.frequency.setValueAtTime(opts.freqStart, start);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        start + opts.duration
      );
    }

    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.linearRampToValueAtTime(opts.gain, start + Math.min(0.02, opts.duration * 0.25));
    amp.gain.exponentialRampToValueAtTime(0.0001, start + opts.duration);

    osc.connect(amp);
    amp.connect(dest);
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    osc.start(start);
    osc.stop(start + opts.duration + 0.02);
  }

  private filteredSweep(
    ctx: AudioContext,
    dest: AudioNode,
    opts: { freqStart: number; freqEnd: number; duration: number; gain: number }
  ) {
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return;
    this.activeVoices += 1;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * opts.duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(opts.freqStart, now);
    filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, now + opts.duration);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(opts.gain, now + opts.duration * 0.35);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    src.start(now);
    src.stop(now + opts.duration + 0.02);
  }

  playChoreographyCue(cue: SoundCueId, direction: 'forward' | 'backward'): void {
    // Never spam sounds when reversing scroll
    if (direction === 'backward') return;
    this.play(cue);
  }

  play(cue: SoundCueId): void {
    const isScrollOrChoreography =
      cue === 'intro-transition' ||
      cue === 'hero' ||
      cue === 'about' ||
      cue === 'projects' ||
      cue === 'experience' ||
      cue === 'certifications' ||
      cue === 'contact' ||
      cue.startsWith('cursor-') ||
      cue === 'image-focus' ||
      cue === 'border-draw' ||
      cue === 'section-complete' ||
      cue === 'finale-resolve';

    if (isScrollOrChoreography && this.isReducedMotion()) return;

    const cooldown =
      cue === 'hover'
        ? 180
        : cue === 'click'
        ? 85
        : cue.startsWith('cursor-')
        ? 260
        : isScrollOrChoreography
        ? 900
        : 180;

    if (!this.canPlay(cue, cooldown)) return;

    const ctx = this.ensureContext();
    const dest = this.masterGain;
    if (!ctx || !dest) return;

    switch (cue) {
      case 'hover':
        this.tone(ctx, dest, { type: 'sine', freqStart: 920, freqEnd: 1240, duration: 0.032, gain: 0.02 });
        break;
      case 'click':
        this.tone(ctx, dest, { type: 'triangle', freqStart: 420, freqEnd: 210, duration: 0.055, gain: 0.05 });
        break;
      case 'confirm':
        this.tone(ctx, dest, { type: 'sine', freqStart: 587.33, duration: 0.14, gain: 0.045 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 880, duration: 0.22, gain: 0.045, delay: 0.075 });
        break;
      case 'modal-open':
        this.filteredSweep(ctx, dest, { freqStart: 280, freqEnd: 1100, duration: 0.22, gain: 0.032 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 440, freqEnd: 660, duration: 0.22, gain: 0.038 });
        break;
      case 'modal-close':
        this.tone(ctx, dest, { type: 'sine', freqStart: 520, freqEnd: 310, duration: 0.16, gain: 0.038 });
        break;
      case 'cursor-enter':
        this.filteredSweep(ctx, dest, { freqStart: 260, freqEnd: 780, duration: 0.18, gain: 0.018 });
        break;
      case 'cursor-select':
        this.tone(ctx, dest, { type: 'sine', freqStart: 1080, freqEnd: 1320, duration: 0.038, gain: 0.022 });
        break;
      case 'cursor-pickup':
        this.tone(ctx, dest, { type: 'triangle', freqStart: 540, freqEnd: 720, duration: 0.045, gain: 0.026 });
        break;
      case 'cursor-carry':
        this.filteredSweep(ctx, dest, { freqStart: 360, freqEnd: 520, duration: 0.14, gain: 0.012 });
        break;
      case 'cursor-snap':
        this.tone(ctx, dest, { type: 'triangle', freqStart: 640, freqEnd: 960, duration: 0.06, gain: 0.032 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 1280, duration: 0.07, gain: 0.018, delay: 0.02 });
        break;
      case 'image-focus':
        this.filteredSweep(ctx, dest, { freqStart: 220, freqEnd: 940, duration: 0.28, gain: 0.024 });
        break;
      case 'border-draw':
        this.tone(ctx, dest, { type: 'sine', freqStart: 440, freqEnd: 660, duration: 0.22, gain: 0.02 });
        break;
      case 'section-complete':
        this.tone(ctx, dest, { type: 'sine', freqStart: 523.25, duration: 0.24, gain: 0.026 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 783.99, duration: 0.3, gain: 0.022, delay: 0.08 });
        break;
      case 'finale-resolve':
        this.tone(ctx, dest, { type: 'sine', freqStart: 261.63, duration: 0.65, gain: 0.034 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 329.63, duration: 0.65, gain: 0.028, delay: 0.07 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 392.0, duration: 0.7, gain: 0.028, delay: 0.14 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 523.25, duration: 0.85, gain: 0.026, delay: 0.21 });
        break;
      case 'intro-transition':
      case 'hero':
        this.filteredSweep(ctx, dest, { freqStart: 140, freqEnd: 760, duration: 0.65, gain: 0.04 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 110, freqEnd: 73.42, duration: 0.7, gain: 0.065 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 659.25, duration: 0.45, gain: 0.022, delay: 0.18 });
        break;
      case 'about':
        this.tone(ctx, dest, { type: 'sine', freqStart: 480, freqEnd: 740, duration: 0.16, gain: 0.028 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 960, duration: 0.14, gain: 0.02, delay: 0.09 });
        break;
      case 'projects':
        this.tone(ctx, dest, { type: 'triangle', freqStart: 220, duration: 0.36, gain: 0.036 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 329.63, duration: 0.38, gain: 0.026, delay: 0.06 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 659.25, duration: 0.32, gain: 0.02, delay: 0.12 });
        break;
      case 'experience':
        this.tone(ctx, dest, { type: 'sine', freqStart: 392, duration: 0.22, gain: 0.028 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 523.25, duration: 0.28, gain: 0.024, delay: 0.1 });
        break;
      case 'certifications':
        this.tone(ctx, dest, { type: 'sine', freqStart: 783.99, duration: 0.3, gain: 0.028 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 1174.66, duration: 0.35, gain: 0.022, delay: 0.08 });
        break;
      case 'contact':
        this.filteredSweep(ctx, dest, { freqStart: 180, freqEnd: 540, duration: 0.45, gain: 0.028 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 261.63, duration: 0.55, gain: 0.036 });
        this.tone(ctx, dest, { type: 'sine', freqStart: 392, duration: 0.55, gain: 0.024, delay: 0.1 });
        break;
    }
  }
}

export const soundEngine = new PortfolioSoundEngine();
