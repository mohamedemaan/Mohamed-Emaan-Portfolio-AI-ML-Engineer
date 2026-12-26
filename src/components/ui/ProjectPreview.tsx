import { motion, useReducedMotion } from 'framer-motion';
import { Activity, Bot, Cpu, Database, Layers, ShieldCheck, ShoppingBag, Sprout } from 'lucide-react';
import { ProjectItem } from '../../data/portfolioData';

interface ProjectPreviewProps {
  projectId: ProjectItem['id'];
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProjectPreview({ projectId }: ProjectPreviewProps) {
  const reduceMotion = useReducedMotion();

  if (projectId === 'salesmind-ai') {
    return (
      <div className="group/preview relative h-44 sm:h-48 w-full rounded-xl overflow-hidden border border-sky-400/20 bg-gradient-to-br from-[#071126] via-[#060d1f] to-[#0a0820] p-4 flex flex-col justify-between transition-transform duration-500 hover:scale-[1.015]">
        <div className="absolute inset-0 cyber-grid opacity-45" aria-hidden="true" />
        <div className="relative flex items-center justify-between text-[10px] font-mono-hud text-sky-300/90">
          <span className="inline-flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Forecast &amp; Anomaly Pipeline</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-sky-400/15 border border-sky-400/25 text-sky-200">
            Architecture Preview
          </span>
        </div>

        {/* Stylized time-series forecast curve echoing SalesMind AI with animated draw-on */}
        <svg
          viewBox="0 0 360 90"
          className="relative w-full h-24 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sm-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="sm-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0 70 C 40 62, 65 44, 100 50 C 135 56, 155 28, 195 32 C 235 36, 260 18, 300 22 C 325 24, 342 14, 360 12 L 360 90 L 0 90 Z"
            fill="url(#sm-area)"
            initial={reduceMotion ? undefined : { opacity: 0 }}
            whileInView={reduceMotion ? undefined : { opacity: 1 }}
            viewport={{ once: true, amount: 0.01 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
          <motion.path
            d="M0 70 C 40 62, 65 44, 100 50 C 135 56, 155 28, 195 32 C 235 36, 260 18, 300 22 C 325 24, 342 14, 360 12"
            fill="none"
            stroke="url(#sm-line)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={reduceMotion ? undefined : { pathLength: 0, opacity: 0.4 }}
            whileInView={reduceMotion ? undefined : { pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.01 }}
            transition={{ duration: 1.05, ease: EASE }}
          />
          <motion.path
            d="M220 34 C 260 22, 300 18, 360 8"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            initial={reduceMotion ? undefined : { opacity: 0 }}
            whileInView={reduceMotion ? undefined : { opacity: 0.85 }}
            viewport={{ once: true, amount: 0.01 }}
            transition={{ duration: 0.5, delay: 0.55 }}
          />
          {/* Anomaly marker pins */}
          {[
            { cx: 100, cy: 50, fill: '#34D399', delay: 0.35 },
            { cx: 195, cy: 32, fill: '#34D399', delay: 0.55 },
            { cx: 300, cy: 22, fill: '#38BDF8', delay: 0.75 },
          ].map((pt) => (
            <motion.g
              key={`${pt.cx}-${pt.cy}`}
              initial={reduceMotion ? undefined : { scale: 0, opacity: 0 }}
              whileInView={reduceMotion ? undefined : { scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.01 }}
              transition={{ duration: 0.35, delay: pt.delay, ease: EASE }}
            >
              <circle cx={pt.cx} cy={pt.cy} r="4" fill={pt.fill} />
              <circle cx={pt.cx} cy={pt.cy} r="8" fill={pt.fill} opacity="0.22" />
            </motion.g>
          ))}
        </svg>

        <div className="relative flex flex-wrap items-center gap-2 font-mono-hud text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
            <Database className="w-3 h-3 text-sky-400" />
            <span>FAISS RAG</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
            <Bot className="w-3 h-3 text-violet-400" />
            <span>Gemini Advisor</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
            <Cpu className="w-3 h-3 text-emerald-400" />
            <span>FastAPI + Prometheus</span>
          </span>
        </div>
      </div>
    );
  }

  if (projectId === 'hexamind') {
    const services = [
      { label: 'Crop Yield', color: 'border-sky-400/35 text-sky-200 bg-sky-400/10' },
      { label: 'Plant Disease', color: 'border-emerald-400/35 text-emerald-200 bg-emerald-400/10' },
      { label: 'Seed Advisory', color: 'border-violet-400/35 text-violet-200 bg-violet-400/10' },
      { label: 'Crop Rotation', color: 'border-indigo-400/35 text-indigo-200 bg-indigo-400/10' },
    ];
    return (
      <div className="relative h-44 sm:h-48 w-full rounded-xl overflow-hidden border border-emerald-400/20 bg-gradient-to-br from-[#06181a] via-[#070f20] to-[#110c24] p-4 flex flex-col justify-between transition-transform duration-500 hover:scale-[1.015]">
        <div className="absolute inset-0 cyber-grid opacity-40" aria-hidden="true" />
        <div className="relative flex items-center justify-between text-[10px] font-mono-hud text-emerald-300/90">
          <span className="inline-flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-emerald-400" />
            <span>4-Service ML Topology</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-400/15 border border-emerald-400/25 text-emerald-200">
            Architecture Preview
          </span>
        </div>

        <div className="relative grid grid-cols-2 gap-2.5 my-auto">
          {services.map((svc, idx) => (
            <motion.div
              key={svc.label}
              initial={reduceMotion ? undefined : { opacity: 0, scale: 0.9, y: 8 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.01 }}
              transition={{ duration: 0.42, delay: 0.1 + idx * 0.08, ease: EASE }}
              className={`px-3 py-2 rounded-lg border font-mono-hud text-[11px] flex items-center justify-between ${svc.color}`}
            >
              <span>{svc.label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85 animate-pulse" />
            </motion.div>
          ))}
        </div>

        <div className="relative flex flex-wrap items-center gap-2 font-mono-hud text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
            <Layers className="w-3 h-3 text-emerald-400" />
            <span>Flask Inference API</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
            <Database className="w-3 h-3 text-sky-400" />
            <span>PHP / MySQL Dashboard</span>
          </span>
        </div>
      </div>
    );
  }

  // Ahnaf & Co preview
  return (
    <div className="relative h-44 sm:h-48 w-full rounded-xl overflow-hidden border border-violet-400/20 bg-gradient-to-br from-[#100a24] via-[#090e22] to-[#061522] p-4 flex flex-col justify-between transition-transform duration-500 hover:scale-[1.015]">
      <div className="absolute inset-0 cyber-grid opacity-40" aria-hidden="true" />
      <div className="relative flex items-center justify-between text-[10px] font-mono-hud text-violet-300/90">
        <span className="inline-flex items-center gap-1.5">
          <ShoppingBag className="w-3.5 h-3.5 text-violet-400" />
          <span>Dual-Portal MERN + LLM</span>
        </span>
        <span className="px-2 py-0.5 rounded bg-violet-400/15 border border-violet-400/25 text-violet-200">
          Architecture Preview
        </span>
      </div>

      <div className="relative grid grid-cols-2 gap-3 my-auto">
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0, x: -12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.01 }}
          transition={{ duration: 0.48, delay: 0.12, ease: EASE }}
          className="rounded-lg border border-sky-400/30 bg-slate-950/75 p-2.5 space-y-1.5"
        >
          <div className="font-mono-hud text-[10px] text-sky-300">Storefront Portal</div>
          <div className="h-1.5 w-3/4 rounded-full bg-sky-400/30" />
          <div className="h-1.5 w-1/2 rounded-full bg-slate-700/80" />
          <div className="pt-1 flex gap-1.5">
            <span className="h-3.5 w-8 rounded bg-sky-400/20 border border-sky-400/30" />
            <span className="h-3.5 w-10 rounded bg-emerald-400/20 border border-emerald-400/30" />
          </div>
        </motion.div>
        <motion.div
          initial={reduceMotion ? undefined : { opacity: 0, x: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.01 }}
          transition={{ duration: 0.48, delay: 0.2, ease: EASE }}
          className="rounded-lg border border-violet-400/30 bg-slate-950/75 p-2.5 space-y-1.5"
        >
          <div className="font-mono-hud text-[10px] text-violet-300">Admin Console</div>
          <div className="h-1.5 w-4/5 rounded-full bg-violet-400/35" />
          <div className="h-1.5 w-2/3 rounded-full bg-slate-700/80" />
          <div className="pt-1 flex gap-1.5">
            <span className="h-3.5 w-10 rounded bg-violet-400/20 border border-violet-400/30" />
            <span className="h-3.5 w-8 rounded bg-indigo-400/20 border border-indigo-400/30" />
          </div>
        </motion.div>
      </div>

      <div className="relative flex flex-wrap items-center gap-2 font-mono-hud text-[10px] text-slate-300">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
          <Bot className="w-3 h-3 text-violet-400" />
          <span>Ollama LLM</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/80">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>JWT + OTP Auth</span>
        </span>
      </div>
    </div>
  );
}
