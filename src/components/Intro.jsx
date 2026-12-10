// Loading state and greeting in one: while the shader compiles and fonts swap, the page says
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
      <div className="intro-seam absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="intro-content absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <svg aria-hidden="true" viewBox="0 0 64 64" className="intro-mark mb-8 h-12 w-12 text-gold">
          <circle cx="32" cy="32" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" pathLength="1" />
          <ellipse cx="32" cy="32" rx="27" ry="7.5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(-18 32 32)" pathLength="1" />
          <circle className="intro-moon" cx="40" cy="24" r="2.6" fill="currentColor" />
        </svg>

        <p className="intro-line font-serif text-[clamp(3.25rem,9vw,7rem)] leading-none text-gold italic" style={{ '--i': 0 }}>
          Welcome
        </p>
        <p className="intro-line mt-5 text-sm text-ash md:text-base" style={{ '--i': 1 }}>
          to the portfolio of
        </p>
        <p className="intro-line wide mt-2 text-base font-bold tracking-[0.08em] text-bone uppercase md:text-lg" style={{ '--i': 2 }}>
          {name}
        </p>

        <div className="intro-line mt-10 h-px w-28 overflow-hidden bg-white/10" style={{ '--i': 3 }}>
          <div className="intro-bar h-full origin-left bg-gold" />
        </div>
      </div>

      <span className="sr-only">{done ? 'Page ready' : 'Loading page'}</span>
    </div>
  )
}
