import { useEffect, useRef } from 'react'
import SectionHead from './SectionHead.jsx'
import ProfileCard from './ProfileCard.jsx'
import Scribble from './Scribble.jsx'
import Ambient from './Ambient.jsx'
import GoldStar from './GoldStar.jsx'
import Orbits from './Orbits.jsx'
import { useReducedMotion } from '../hooks/useMedia.js'

// Splits the text into words and marks the run that matches `highlight`, so it can carry the
// gold scribble once it is lit.
function tokenize(text, highlight) {
  const words = text.split(/\s+/)
  const target = highlight ? highlight.split(/\s+/) : []
  let start = -1
  if (target.length) {
    start = words.findIndex((_, i) => target.every((t, j) => words[i + j]?.replace(/[.,]$/, '') === t))
  }
  return { words, start, end: start < 0 ? -1 : start + target.length }
}

// Words light up as the reader scrolls past them: the page's light motif applied to reading pace.
function LitParagraph({ text, highlight }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { words, start, end } = tokenize(text, highlight)

  useEffect(() => {
    const el = ref.current
    const spans = [...el.querySelectorAll('[data-word]')]
    const mark = el.querySelector('[data-mark]')
    const light = (lit) => {
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < lit))
      if (mark) mark.dataset.inview = String(end > 0 && lit >= end)
    }
    if (reduced) {
      light(spans.length)
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = Math.min(Math.max((vh * 0.8 - rect.top) / (rect.height + vh * 0.2), 0), 1)
      light(Math.round(progress * spans.length))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced, text, end])

  const word = (w, i) => (
    <span key={i} data-word className="lit-word">
      {w}{' '}
    </span>
  )

  return (
    <p ref={ref} className="text-[clamp(1.5rem,2.4vw,2.15rem)] leading-[1.36] font-extralight tracking-[-0.015em]">
      {start < 0 ? (
        words.map(word)
      ) : (
        <>
          {words.slice(0, start).map((w, i) => word(w, i))}
          <span data-mark className="relative inline-block">
            {words.slice(start, end).map((w, i) => word(w, start + i))}
            <Scribble className="-bottom-[0.02em] !w-[calc(100%-0.3em)] text-gold" />
          </span>{' '}
          {words.slice(end).map((w, i) => word(w, end + i))}
        </>
      )}
    </p>
  )
}

export default function About({ profile, paused = false, reducedMotion = false }) {
  const facts = [
    ['Study', profile.educationShort],
    ['Work', profile.workArea],
    ['Main tools', profile.mainTools],
  ]

  return (
    <section id="about" aria-labelledby="about-title" className={`relative isolate overflow-x-clip px-5 py-24 sm:px-8 md:py-32 lg:px-20 ${paused ? 'is-paused' : ''}`}>
      <Ambient
        animated={!paused && !reducedMotion}
        pools={[
          ['bg-green-deep', '-14%', '20%', '42%'],
          ['bg-gold/25', '62%', '18%', '38%'],
          ['bg-oxblood', '78%', '55%', '34%'],
        ]}
      />
      <div className="relative mx-auto max-w-[1280px]">
        <SectionHead index="03" label="About" id="about-title" title={null} className="mb-14 md:mb-20" />

        <div className="grid items-start gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <LitParagraph text={profile.about} highlight={profile.aboutHighlight} />
            <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 md:mt-16">
              {facts.map(([term, value]) => (
                <div key={term}>
                  <dt className="label-caps text-[0.68rem]">{term}</dt>
                  <dd className="mt-2 text-sm text-bone">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9">
            <div className="relative">
              <div aria-hidden="true" className="pointer-events-none absolute top-[42%] left-1/2 -z-10 aspect-square w-[175%] -translate-x-1/2 -translate-y-1/2">
                <Orbits className="absolute inset-0 h-full w-full text-gold opacity-70" rings={[0.6, 0.8, 1]} dashed={[2]} />
                <div className="orbit-spin absolute inset-[10%]">
                  <span className="absolute top-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(231,184,101,0.9)]" />
                </div>
              </div>
              <GoldStar className="absolute -top-10 -right-6 z-10 h-24 w-24 md:-right-12 md:h-28 md:w-28" />
              <ProfileCard profile={profile} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
