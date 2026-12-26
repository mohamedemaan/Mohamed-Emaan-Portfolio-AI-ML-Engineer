/**
 * Graceful zero-WebGL / context-lost deep-space fallback rendered strictly
 * with layered CSS gradients so no device is left with a blank screen.
 */
export function UniverseFallback() {
  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#010207]"
      aria-hidden="true"
    >
      {/* Subtle tilted nebula pockets */}
      <div
        className="absolute -top-24 -left-20 h-[36rem] w-[36rem] rounded-full opacity-35 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.45) 0%, rgba(30,27,75,0.22) 48%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-24 -right-24 h-[40rem] w-[40rem] rounded-full opacity-35 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.38) 0%, rgba(29,78,216,0.18) 52%, transparent 76%)',
        }}
      />
      {/* Stylized spiral galaxy core glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[22rem] w-[38rem] rounded-full -rotate-12 opacity-60 blur-[52px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,246,229,0.58) 0%, rgba(147,197,253,0.34) 28%, rgba(109,40,217,0.26) 56%, transparent 78%)',
        }}
      />
      {/* Tiny CSS star specks */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage: [
            'radial-gradient(1.5px 1.5px at 14% 22%, #e2e8f0, transparent)',
            'radial-gradient(1px 1px at 28% 68%, #93c5fd, transparent)',
            'radial-gradient(1.5px 1.5px at 42% 18%, #ffffff, transparent)',
            'radial-gradient(1px 1px at 61% 34%, #ddd6fe, transparent)',
            'radial-gradient(2px 2px at 76% 19%, #fff7e8, transparent)',
            'radial-gradient(1px 1px at 84% 72%, #bae6fd, transparent)',
            'radial-gradient(1.5px 1.5px at 21% 84%, #c4b5fd, transparent)',
            'radial-gradient(1px 1px at 54% 81%, #e0f2fe, transparent)',
            'radial-gradient(1px 1px at 91% 41%, #f8fafc, transparent)',
            'radial-gradient(1.5px 1.5px at 7% 52%, #fde68a, transparent)',
          ].join(', '),
          backgroundSize: '280px 280px',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_20%,rgba(1,2,7,0.88)_92%)]" />
    </div>
  );
}
