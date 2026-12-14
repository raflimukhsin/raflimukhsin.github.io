import { useState } from 'react'
import LiquidLight from './LiquidLight.jsx'
import Veins from './Veins.jsx'
import EmailAction from './EmailAction.jsx'
import Orbits from './Orbits.jsx'

function SplitName({ text }) {
  let i = 0
  const words = text.split(' ')
  return (
    <span aria-hidden="true">
      {words.map((word, w) => (
        <span key={w} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          {[...word].map((ch, c) => (
            <span key={c} className="char" style={{ '--i': i++ }}>
              {ch}
            </span>
          ))}
          {w < words.length - 1 && <span className="inline-block w-[0.24em]" />}
        </span>
      ))}
    </span>
  )
}

// Four-point gold sparkle, the same mark as the big star, flat.
function Sparkle({ className = '', style }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={`twinkle pointer-events-none absolute text-gold ${className}`} style={style}>
      <path
        fill="currentColor"
        d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z"
      />
    </svg>
  )
}

// The hero name drops the leading initial ("M.") so the two words fill the line.
function displayName(name) {
  return name.replace(/^[A-Z]\.\s+/, '')
}

export default function Hero({ profile, started, reducedMotion, paused, onTogglePause, onSceneReady }) {
  const [portraitFailed, setPortraitFailed] = useState(false)
  const name = displayName(profile.name)

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className={`relative isolate overflow-hidden lg:h-[100svh] lg:min-h-[720px] ${started ? 'is-started' : ''} ${paused ? 'is-paused' : ''}`}
    >
      <LiquidLight reducedMotion={reducedMotion} paused={paused} onReady={onSceneReady} gold={[0.56, 0.86]} />
      {/* Wide screens: the light is dimmed softly behind the headline line and the name, so a bright
          pool drifting behind them never washes the type out. */}
      <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0 hidden lg:block">
        <span className="absolute top-[8%] left-[30%] h-[48%] w-[52%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.62),rgba(0,0,0,0.3)_60%,transparent)]" />
        <span className="absolute top-[56%] left-[30%] h-[38%] w-[72%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.5),rgba(0,0,0,0.22)_60%,transparent)]" />
      </div>
      {/* On phones the text sits on the light, so the lower part is dimmed to keep it readable. */}
      <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.4)_35%,rgba(0,0,0,0.75)_100%)] lg:hidden" />
      {/* The veins start here, over the light, and carry on down the page behind the sections. */}
      <Veins flow paused={paused || reducedMotion} className="max-lg:hidden" />

      {/* Ornaments: engraved orbits, a long tilted orbit behind the name, sparkles. */}
      <div aria-hidden="true" className="fade-late pointer-events-none absolute inset-0 hidden lg:block" style={{ '--d': '900ms' }}>
        <div className="absolute top-[6%] right-[-22%] h-[70vw] w-[70vw] max-w-[420px] max-h-[420px] text-gold sm:right-[-6%] lg:top-[45.5%] lg:right-auto lg:left-[83.3%] lg:h-[min(29vw,46svh)] lg:max-h-none lg:w-[min(29vw,46svh)] lg:max-w-none lg:-translate-x-1/2 lg:-translate-y-1/2">
          <Orbits className="absolute inset-0 h-full w-full" rings={[0.34, 0.67, 1]} dashed={[1]} />
          {/* A small moon travelling the middle orbit. */}
          <div className="orbit-spin absolute inset-[16.5%]">
            <span className="absolute top-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(211,217,225,0.9)]" />
          </div>
        </div>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute top-[40%] left-[24%] hidden h-[24%] w-[80%] -rotate-[5deg] text-gold lg:block" fill="none">
          <ellipse cx="500" cy="100" rx="498" ry="98" stroke="currentColor" strokeOpacity="0.22" vectorEffect="non-scaling-stroke" />
        </svg>
        <Sparkle className="h-4 w-4 top-[13%] left-[36.5%] hidden lg:block" style={{ '--t': '0s' }} />
        <Sparkle className="h-5 w-5 top-[15%] right-[6%]" style={{ '--t': '1.2s' }} />
        <Sparkle className="h-3.5 w-3.5 top-[52%] left-[65.5%] hidden lg:block" style={{ '--t': '2.1s' }} />
        <span className="absolute top-[33%] left-[52.8%] hidden h-1 w-1 rounded-full bg-gold/70 lg:block" />
        <span className="absolute top-[68%] left-[82%] h-1 w-1 rounded-full bg-gold/60" />
        <span className="absolute top-[33%] right-[3.5%] h-0.5 w-0.5 rounded-full bg-gold" />
      </div>

      <div className="relative mx-auto flex max-w-[1440px] flex-col px-5 pt-12 pb-12 sm:px-8 lg:block lg:h-full lg:p-0">
        {/* Portrait: rises from the bottom edge; on wide screens it stands in front of the name,
            so the first letter tucks behind the arm. */}
        <div className="rise-late relative z-20 order-2 mx-auto -mt-[7vw] aspect-[920/1600] h-[min(44svh,440px)] lg:absolute lg:bottom-[-8.9%] lg:left-[0.7%] lg:mx-0 lg:h-[104.5%] lg:max-h-none">
          <span
            aria-hidden="true"
            className="absolute inset-[10%_5%_20%] rounded-full bg-[radial-gradient(closest-side,rgba(211,217,225,0.22),transparent)] blur-2xl"
          />
          {!portraitFailed && (
            <img
              src={profile.portrait}
              srcSet={`${profile.portraitSmall} 575w, ${profile.portrait} 920w`}
              sizes="(min-width: 1024px) 38vw, 60vw"
              width="920"
              height="1600"
              fetchPriority="high"
              alt={`Portrait of ${profile.name}`}
              onError={() => setPortraitFailed(true)}
              className="relative h-full w-full object-contain object-bottom max-lg:[mask-image:linear-gradient(to_bottom,#000_72%,transparent_98%)]"
            />
          )}
          {/* Three quick gold strokes beside the head, like a sketch mark of light. */}
          <svg aria-hidden="true" viewBox="0 0 60 80" className="absolute top-[2.5%] left-[64%] w-[11%] text-gold max-lg:hidden" fill="none">
            <path d="M8 22 L28 2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M12 38 L48 33" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M10 56 L40 74" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        <h1
          id="hero-title"
          aria-label={profile.name}
          className="relative z-10 order-1 mt-[5svh] text-center text-[clamp(2.5rem,21vw,8rem)] leading-[0.9] max-lg:whitespace-normal font-extralight tracking-[-0.04em] whitespace-nowrap text-bone lg:absolute lg:top-[61%] lg:left-[35.2%] lg:z-10 lg:mt-0 lg:text-left lg:text-[min(10.9vw,17.4svh)] lg:leading-[1.15]"
        >
          <SplitName text={name} />
        </h1>

        {/* On phones this block dissolves (display: contents) so the buttons can sit straight under the
            headline line and stay on the first screen; the study line and intro follow them. */}
        <div className="hero-copy relative z-30 lg:absolute lg:top-[16%] lg:left-[39%] lg:w-[34%]">
          <p style={{ '--d': '600ms' }} className="fade-late relative z-30 order-3 mx-auto -mt-2 max-w-[20ch] text-center text-[clamp(1.6rem,7vw,2.5rem)] lg:mx-0 lg:mt-0 lg:max-w-none lg:text-left leading-[1.18] font-extralight tracking-[-0.02em] text-bone lg:text-[min(3.35vw,5.3svh)]">
            {profile.heroLine}
          </p>
          <p className="label-caps fade-late relative z-30 order-5 mt-12 text-center text-[0.75rem] lg:mt-[min(2.6vw,4svh)] lg:text-left lg:text-[0.68rem]" style={{ '--d': '700ms' }}>
            {profile.education}, <span className="whitespace-nowrap">{profile.city}</span>
          </p>
          <p style={{ '--d': '800ms' }} className="fade-late relative z-30 order-6 mx-auto mt-4 max-w-[46ch] text-center text-[0.95rem] lg:mx-0 lg:text-left leading-relaxed text-bone/80 lg:text-ash">{profile.intro}</p>
        </div>

        <div
          className="fade-late relative z-30 order-4 mt-7 flex flex-wrap items-center justify-center gap-3 lg:absolute lg:justify-start lg:right-[5.5%] lg:bottom-[6.5%] lg:mt-0"
          style={{ '--d': '1000ms' }}
        >
          {!reducedMotion && (
            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePause}
              className="order-last inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-xs text-ash transition-colors hover:text-white lg:order-first lg:mr-3"
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
                {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
              </svg>
              {paused ? 'Play motion' : 'Pause motion'}
            </button>
          )}
          <a
            href="#work"
            className="inline-flex min-h-12 items-center rounded-full bg-bone px-8 text-sm font-medium text-obsidian transition-colors duration-500 hover:bg-white"
          >
            See my work
          </a>
          <EmailAction
            email={profile.email}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bone/40 px-8 text-sm font-medium text-bone transition-colors duration-500 hover:border-white/70 hover:text-white"
          >
            Email me <span aria-hidden="true">→</span>
          </EmailAction>
        </div>
      </div>
    </section>
  )
}
