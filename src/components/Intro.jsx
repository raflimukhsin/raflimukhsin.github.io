// Loading state and greeting in one: while the light compiles and fonts swap, the page says
// welcome. When it is ready, a gold seam opens across the middle and the two halves part.
export default function Intro({ done, name }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-hidden={done}
      className={`intro fixed inset-0 z-[60] ${done ? 'is-done' : ''}`}
    >
      <div className="intro-half intro-top absolute inset-x-0 top-0 h-1/2 bg-obsidian" />
      <div className="intro-half intro-bottom absolute inset-x-0 bottom-0 h-1/2 bg-obsidian" />
      <div className="intro-content absolute inset-0">
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 h-[40vh] w-[min(70vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(231,184,101,0.28),transparent)] blur-2xl"
        />
        <span
          aria-hidden="true"
          className="intro-line absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
          style={{ '--i': 1 }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="intro-line label-caps text-[0.68rem] tracking-[0.3em]" style={{ '--i': 0 }}>
            Portfolio — {new Date().getFullYear()}
          </p>
          <p
            className="intro-line mt-4 pb-6 text-[clamp(3.5rem,10vw,7.5rem)] leading-none font-extralight tracking-[-0.04em] text-bone"
            style={{ '--i': 1 }}
          >
            Welcome
          </p>
          <p className="intro-line mt-6 text-lg font-light text-gold md:text-xl" style={{ '--i': 2 }}>
            {name}
          </p>
          <div className="intro-line mt-10 h-px w-28 overflow-hidden bg-white/10" style={{ '--i': 3 }}>
            <div className="intro-bar h-full origin-left bg-gold" />
          </div>
        </div>
      </div>
      <div className="intro-seam absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <span className="sr-only">{done ? 'Page ready' : 'Loading page'}</span>
    </div>
  )
}
