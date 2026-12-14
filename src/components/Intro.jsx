import { useEffect, useState } from 'react'
import { useReducedMotion } from '../hooks/useMedia.js'

// Counts toward 90 while the page loads, then jumps to 100 once it is ready.
function useProgress(done, still) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (done || still) return
    let raf = 0
    const start = performance.now()
    const tick = (now) => {
      setValue(Math.round(90 * (1 - Math.exp(-(now - start) / 1100))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done, still])
  return done ? 100 : value
}

// Loading state and greeting in one: the liquid light gathers in the middle,
// the name rises letter by letter, and a counter runs to 100. When the page is ready the curtain
// lifts with a curved, liquid edge.
export default function Intro({ done, name }) {
  const reducedMotion = useReducedMotion()
  const progress = useProgress(done, reducedMotion)
  const shortName = name.replace(/^M\.\s*/, '')

  return (
    <div role="status" aria-live="polite" aria-hidden={done} className={`intro fixed inset-0 z-[60] ${done ? 'is-done' : ''}`}>
      <div className="intro-curtain absolute inset-0 overflow-hidden bg-obsidian">
        <div aria-hidden="true" className="intro-pool absolute top-1/2 left-1/2 h-[min(80vw,620px)] w-[min(80vw,620px)]">
          <span className="intro-blob absolute top-[8%] left-[12%] h-[55%] w-[55%] rounded-full bg-gold/60" />
          <span className="intro-blob absolute top-[30%] left-[42%] h-[55%] w-[52%] rounded-full bg-oxblood" style={{ animationDelay: '-3s' }} />
          <span className="intro-blob absolute top-[42%] left-[6%] h-[50%] w-[55%] rounded-full bg-green-deep" style={{ animationDelay: '-6s' }} />
        </div>

        <div className="intro-content absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="intro-line label-caps text-[0.75rem] lg:text-[0.68rem] tracking-[0.35em]" style={{ '--i': 0 }}>
            Portfolio — {new Date().getFullYear()}
          </p>
          <p aria-label={shortName} className="mt-6 text-[clamp(2.75rem,9vw,7rem)] leading-none font-extralight tracking-[-0.04em] text-bone">
            {[...shortName].map((ch, i) => (
              <span key={i} aria-hidden="true" className="intro-char inline-block" style={{ '--i': i }}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </p>
        </div>

        <div className="intro-content absolute inset-x-5 bottom-6 sm:inset-x-8 md:bottom-10 lg:inset-x-20">
          <div className="flex items-end justify-between">
            <span className="label-caps text-[0.75rem] lg:text-[0.68rem]">{done ? 'Ready' : 'Loading'}</span>
            <span aria-hidden="true" className="text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extralight tracking-[-0.04em] text-bone tabular-nums">
              {String(progress).padStart(3, '0')}
            </span>
          </div>
          <div className="mt-4 h-px w-full bg-white/10">
            <div className="h-full origin-left bg-gradient-to-r from-gold/40 to-gold transition-transform duration-500 ease-glide" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>
      </div>

      <span className="sr-only">{done ? 'Page ready' : 'Loading page'}</span>
    </div>
  )
}
