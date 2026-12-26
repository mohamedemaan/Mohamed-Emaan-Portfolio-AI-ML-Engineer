export function FallbackBackdrop() {
  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#040711]"
      aria-hidden="true"
    >
      {/* Layered deep-navy / blue / purple atmospheric auroras */}
      <div className="absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-sky-500/18 blur-[120px]" />
      <div className="absolute top-16 right-[-6rem] h-[38rem] w-[38rem] rounded-full bg-violet-600/20 blur-[130px]" />
      <div className="absolute bottom-[-8rem] left-1/3 h-[30rem] w-[30rem] rounded-full bg-indigo-500/16 blur-[120px]" />
      <div className="absolute inset-0 cyber-grid opacity-55" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,transparent_12%,#040711_88%)]" />
    </div>
  );
}
