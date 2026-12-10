import { useEffect, useRef } from 'react'
import SectionHead from './SectionHead.jsx'
import ProfileCard from './ProfileCard.jsx'
import GoldSculpture from './GoldSculpture.jsx'
import { useReducedMotion } from '../hooks/useMedia.js'

// Words light up as the reader scrolls past them: the page's light motif applied to reading pace.
function LitParagraph({ text }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const words = text.split(/\s+/)

  useEffect(() => {
    const el = ref.current
    const spans = [...el.querySelectorAll('[data-word]')]
    if (reduced) {
      spans.forEach((s) => {
        s.classList.add('text-bone')
        s.classList.remove('text-dim')
      })
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const progress = Math.min(Math.max((vh * 0.8 - rect.top) / (rect.height + vh * 0.25), 0), 1)
      const lit = Math.round(progress * spans.length)
      spans.forEach((s, i) => {
        s.classList.toggle('text-bone', i < lit)
        s.classList.toggle('text-dim', i >= lit)
      })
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
  }, [reduced, text])

  return (
    <p ref={ref} className="text-[clamp(1.25rem,2.1vw,1.85rem)] leading-[1.25] font-light tracking-[-0.01em]">
      {words.map((word, i) => (
        <span key={i} data-word className="text-dim transition-colors duration-300">
          {word}{' '}
        </span>
      ))}
    </p>
  )
}

export default function About({ profile, paused, reducedMotion }) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden px-4 py-20 sm:px-8 md:py-28 lg:px-12"
    >
      <div className="relative mx-auto max-w-[1280px]">
        <SectionHead
          index="02"
          id="about-title"
          title={
            <>
              <span className="font-serif text-gold italic">Behind the</span>{' '}
              <span className="wide font-extrabold tracking-[-0.03em] uppercase">screen</span>
            </>
          }
        />

        <div className="grid items-start gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <LitParagraph text={profile.about} />
            {/* In the text column's own flow, so it can never sit on the card or its button.
                On phones the columns stack, so it lands between the paragraph and the card. */}
            <div className="mt-10 flex justify-center lg:mt-14">
              <GoldSculpture
                shape="star"
                paused={paused}
                reducedMotion={reducedMotion}
                className="relative h-32 w-32 lg:h-52 lg:w-52"
              />
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9">
            <ProfileCard profile={profile} />
          </div>
        </div>
      </div>
    </section>
  )
}
