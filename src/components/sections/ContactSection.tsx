import { FormEvent, useState } from 'react';
import { Check, CheckCircle2, Copy, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { AssemblyTarget, useTargetPlaced } from '../../cursor/AssemblyTarget';
import { CANDIDATE_PROFILE } from '../../data/portfolioData';
import { soundEngine } from '../../lib/soundEngine';
import {
  DataDecodeText,
  LetterStaggerText,
  MagneticWrap,
  WordBlurReveal,
} from '../motion/MotionPrimitives';
import { TiltCard } from '../ui/TiltCard';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactSectionProps {
  liteMode?: boolean;
}

export function ContactSection({ liteMode = false }: ContactSectionProps) {
  const eyebrowPlaced = useTargetPlaced('contact', 'contact-eyebrow');
  const headingPlaced = useTargetPlaced('contact', 'contact-heading');
  const copyPlaced = useTargetPlaced('contact', 'contact-copy');

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (key: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      soundEngine.play('confirm');
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable — silent no-op; direct links remain active
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || !form.email.includes('@') || form.message.trim().length < 10) {
      setErrorMsg('Please enter your name, a valid email address, and at least 10 characters.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error('Submission failed');
      } else {
        const mailto = `mailto:${CANDIDATE_PROFILE.email}?subject=${encodeURIComponent(
          form.subject || `Portfolio Inquiry from ${form.name}`
        )}&body=${encodeURIComponent(
          `From: ${form.name} (${form.email})\n\n${form.message}`
        )}`;
        window.location.href = mailto;
      }
      soundEngine.play('confirm');
      setStatus('sent');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      setErrorMsg(`Network error sending message. Please email ${CANDIDATE_PROFILE.email} directly.`);
      setStatus('error');
    }
  };

  return (
    <section
      id="contact"
      className="relative scroll-mt-20 py-24 px-4 sm:px-6 max-w-6xl mx-auto overflow-x-clip"
    >
      {/* Subtle final atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 h-72 w-[36rem] rounded-full bg-violet-600/10 blur-[120px]"
      />

      <div className="mb-10 relative">
        <AssemblyTarget sectionId="contact" targetId="contact-eyebrow" as="span" className="inline-block">
          <span className="font-mono-hud text-xs uppercase tracking-widest text-sky-400 inline-block">
            <DataDecodeText
              text="06 // Direct Communication Channel"
              soundCue="contact"
              immediate={eyebrowPlaced}
            />
          </span>
        </AssemblyTarget>
        <AssemblyTarget sectionId="contact" targetId="contact-heading">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            <LetterStaggerText
              text="Let's Build Intelligent Systems"
              delay={0.02}
              stagger={0.016}
              immediate={headingPlaced}
            />
          </h2>
        </AssemblyTarget>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 relative">
        <div className="lg:col-span-5">
          <TiltCard accent="violet" maxTilt={4.5} disabled={liteMode} className="rounded-2xl p-6 space-y-6 h-full">
            <AssemblyTarget sectionId="contact" targetId="contact-copy">
              <WordBlurReveal
                text="Available for AI/ML Engineering, Data Science, and Full-Stack AI product roles or collaborative technical builds."
                delay={0.04}
                wordStep={0.012}
                immediate={copyPlaced}
                className="text-sm text-slate-300 leading-relaxed"
              />
            </AssemblyTarget>

            <div className="space-y-3">
              <AssemblyTarget sectionId="contact" targetId="contact-email">
                <div className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-sky-400/40 transition-colors">
                  <a
                    href={`mailto:${CANDIDATE_PROFILE.email}`}
                    onClick={() => soundEngine.play('click')}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-sm text-slate-200 break-all">{CANDIDATE_PROFILE.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', CANDIDATE_PROFILE.email)}
                    aria-label="Copy email address"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-sky-400/10 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedKey === 'email' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </AssemblyTarget>

              <AssemblyTarget sectionId="contact" targetId="contact-phone">
                <div className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-emerald-400/40 transition-colors">
                  <a
                    href={`tel:${CANDIDATE_PROFILE.phone.replace(/\s+/g, '')}`}
                    onClick={() => soundEngine.play('click')}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-sm text-slate-200">{CANDIDATE_PROFILE.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', CANDIDATE_PROFILE.phone)}
                    aria-label="Copy phone number"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-300 hover:bg-emerald-400/10 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedKey === 'phone' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </AssemblyTarget>

              <div className="space-y-3">
                <AssemblyTarget sectionId="contact" targetId="contact-linkedin">
                  <a
                    href={CANDIDATE_PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-sky-400/40 transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-sm text-slate-200 break-all">
                      linkedin.com/in/mohamed-emaan-05b829408
                    </span>
                  </a>
                </AssemblyTarget>

                <AssemblyTarget sectionId="contact" targetId="contact-github">
                  <a
                    href={CANDIDATE_PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={() => soundEngine.play('hover')}
                    onClick={() => soundEngine.play('click')}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-violet-400/40 transition-colors"
                  >
                    <Github className="w-4 h-4 text-violet-400 shrink-0" />
                    <span className="text-sm text-slate-200">github.com/mohamedemaan</span>
                  </a>
                </AssemblyTarget>
              </div>
            </div>
          </TiltCard>
        </div>

        <AssemblyTarget sectionId="contact" targetId="contact-form" className="lg:col-span-7">
          <TiltCard accent="cyan" maxTilt={2.5} disabled={liteMode} className="rounded-2xl p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <AssemblyTarget sectionId="contact" targetId="contact-form-fields" className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block font-mono-hud text-xs text-slate-300 mb-1.5">
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Recruiter / Collaborator Name"
                      className="w-full rounded-xl bg-slate-950/90 border border-slate-700/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block font-mono-hud text-xs text-slate-300 mb-1.5">
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className="w-full rounded-xl bg-slate-950/90 border border-slate-700/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block font-mono-hud text-xs text-slate-300 mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="AI/ML Engineer Opportunity • Project Discussion"
                    className="w-full rounded-xl bg-slate-950/90 border border-slate-700/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono-hud text-xs text-slate-300 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share role details, ML problem scope, or collaboration notes..."
                    className="w-full rounded-xl bg-slate-950/90 border border-slate-700/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40 transition-all"
                  />
                </div>
              </AssemblyTarget>

              {status === 'error' && (
                <p role="alert" className="text-xs text-rose-400 font-mono-hud">
                  {errorMsg}
                </p>
              )}

              {status === 'sent' && (
                <p
                  role="status"
                  className="flex items-center gap-2 text-xs text-emerald-300 font-mono-hud"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Message prepared and dispatched. Thank you for reaching out.</span>
                </p>
              )}

              <AssemblyTarget sectionId="contact" targetId="contact-submit" as="span" className="inline-block">
                <MagneticWrap strength={5} onSoundClick={false}>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-300 text-slate-950 font-semibold text-sm shadow-[0_0_24px_rgba(56,189,248,0.22)] hover:shadow-[0_0_32px_rgba(56,189,248,0.4)] disabled:opacity-60 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    <span>{status === 'submitting' ? 'Transmitting...' : 'Send Message'}</span>
                  </button>
                </MagneticWrap>
              </AssemblyTarget>
            </form>
          </TiltCard>
        </AssemblyTarget>
      </div>
    </section>
  );
}
