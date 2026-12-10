import ObsidianScene from './ObsidianScene.jsx'
import EmailAction from './EmailAction.jsx'
import { useFinePointer } from '../hooks/useMedia.js'

function SplitName({ text }) {
  let i = 0
  return (
    <span aria-hidden="true">
      {text.split(' ').map((word, w) => (
        <span key={w} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          {[...word].map((ch, c) => (
            <span key={c} className="char" style={{ '--i': i++ }}>
              {ch}
            </span>
          ))}
          {w < text.split(' ').length - 1 && <span className="inline-block w-[0.3em]" />}
        </span>
      ))}
    </span>
  )
}

export default function Hero({ profile, started, reducedMotion, paused, onTogglePause, onSceneReady }) {
  const fine = useFinePointer()

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className={`relative isolate flex min-h-[100svh] flex-col overflow-hidden ${started ? 'is-started' : ''}`}
    >
      <ObsidianScene started={started} reducedMotion={reducedMotion} paused={paused} onReady={onSceneReady} />

      {/* Keeps the headline legible where it overlaps the sculpture on narrow screens. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-obsidian via-obsidian/85 to-transparent md:h-[45%] md:via-obsidian/40"
      />

      <div className="relative mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-end px-4 pt-24 pb-10 sm:px-8 md:pb-12 lg:px-12">
        <p
          data-keepout
          className="fade-late mb-5 flex flex-col gap-1.5 text-sm text-ash md:mb-6 md:flex-row md:flex-wrap md:items-baseline md:gap-x-5"
          style={{ '--d': '500ms' }}
        >
          {/* Role on its own line on phones; status and place keep together so no line
              starts or ends with a stray separator. */}
          <span className="font-serif text-xl text-gold italic md:text-2xl">{profile.role}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="whitespace-nowrap">{profile.status}</span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold/70" />
              {profile.location}
            </span>
          </span>
        </p>
        {profile.availability && (
          <p
            data-keepout
            className="fade-late mb-6 inline-flex items-center gap-2.5 self-start rounded-full border border-gold/30 px-4 py-2 text-sm text-bone"
            style={{ '--d': '650ms' }}
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold shadow-[0_0_10px_rgba(231,184,101,0.8)]" />
            {profile.availability}
          </p>
        )}

        <h1
          id="hero-title"
          data-keepout
          aria-label={profile.name}
          className="wide max-w-[14ch] text-[clamp(2.4rem,7vw,6.75rem)] leading-[0.92] font-extrabold tracking-[-0.03em] text-bone uppercase [overflow-wrap:anywhere]"
        >
          <SplitName text={profile.name} />
        </h1>

        <div className="mt-7 flex flex-col gap-7 md:mt-9 md:flex-row md:items-end md:justify-between">
          <p
            data-keepout
            className="fade-late max-w-[42ch] text-base leading-relaxed text-ash"
            style={{ '--d': '800ms' }}
          >
            {profile.intro}
          </p>

          <div data-keepout className="fade-late flex flex-wrap items-center gap-3" style={{ '--d': '1000ms' }}>
            <a
              href="#work"
              className="inline-flex min-h-12 items-center rounded-full bg-gold px-7 text-sm font-semibold text-obsidian transition-colors duration-300 hover:bg-bone active:bg-gold-deep"
            >
              See my work
            </a>
            <EmailAction
              email={profile.email}
              className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-7 text-sm font-medium text-bone transition-colors hover:border-gold hover:text-gold active:scale-95"
            >
              Email me
            </EmailAction>
          </div>
        </div>

        <div data-keepout className="fade-late mt-8 flex items-center gap-4 md:mt-10" style={{ '--d': '1400ms' }}>
          {!reducedMotion && (
            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePause}
              className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-xs text-ash transition-colors hover:text-gold"
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
                {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
              </svg>
              {paused ? 'Play motion' : 'Pause motion'}
            </button>
          )}
          <p className="hidden text-xs text-ash md:block">
            {fine ? 'Move your cursor to move the light' : 'Drag across the screen to move the light'}
          </p>
        </div>
      </div>
    </section>
  )
}
