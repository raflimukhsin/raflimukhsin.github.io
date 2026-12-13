import { useCallback, useEffect, useRef, useState } from 'react'
import Intro from './components/Intro.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Works from './components/Works.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import SkillBand from './components/SkillBand.jsx'
import CtaBand from './components/CtaBand.jsx'
import GuideLines from './components/GuideLines.jsx'
import { profile, projects } from './data/profile.js'
import { useReducedMotion } from './hooks/useMedia.js'
import { isFilled } from './lib/placeholder.js'
import { useSmoothScroll } from './hooks/useSmoothScroll.js'

// Long enough to read the welcome; the page is usually ready well before this.
const MIN_INTRO_MS = 2300
const MAX_INTRO_MS = 4500

export default function App() {
  const reducedMotion = useReducedMotion()
  const [sceneReady, setSceneReady] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)
  const [minElapsed, setMinElapsed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  // One switch pauses every looping animation on the page (WCAG 2.2.2).
  const [paused, setPaused] = useState(false)
  const guideRef = useRef(null)
  useSmoothScroll(!reducedMotion)

  const onSceneReady = useCallback(() => setSceneReady(true), [])

  useEffect(() => {
    let alive = true
    document.fonts?.ready.then(() => alive && setFontsReady(true))
    const min = setTimeout(() => setMinElapsed(true), reducedMotion ? 0 : MIN_INTRO_MS)
    const max = setTimeout(() => setTimedOut(true), MAX_INTRO_MS)
    return () => {
      alive = false
      clearTimeout(min)
      clearTimeout(max)
    }
  }, [reducedMotion])

  useEffect(() => {
    document.title = isFilled(profile.name) ? `${profile.name} · Portfolio` : 'Portfolio'
  }, [])

  const started = timedOut || (sceneReady && fontsReady && minElapsed)

  return (
    <>
      <a
        href="#work"
        className="fixed top-3 left-3 z-[70] -translate-y-20 rounded-sm bg-gold px-4 py-3 text-sm font-semibold text-obsidian focus:translate-y-0"
      >
        Skip to work
      </a>
      <Intro done={started} name={profile.name} />
      <Nav name={profile.name} />
      <div className="relative isolate">
        {/* The liquid light rises again at the very bottom, behind the contact block and the footer,
            so the page ends where the hero began. */}
        <div aria-hidden="true" className={`liquid-horizon pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[min(720px,110vh)] overflow-hidden ${paused || reducedMotion ? '' : 'is-animated'}`}>
          <span className="liquid-blob bg-green-deep" style={{ left: '-10%', bottom: '-30%', width: 'max(45vw, 340px)', height: 'max(34vw, 300px)' }} />
          <span className="liquid-blob bg-gold/35" style={{ left: '28%', bottom: '-28%', width: 'max(44vw, 320px)', height: 'max(34vw, 300px)' }} />
          <span className="liquid-blob bg-oxblood" style={{ right: '-8%', bottom: '-30%', width: 'max(40vw, 320px)', height: 'max(36vw, 300px)' }} />
        </div>
        <main>
          <Hero
            profile={profile}
            started={started}
            reducedMotion={reducedMotion}
            paused={paused}
            onTogglePause={() => setPaused((v) => !v)}
            onSceneReady={onSceneReady}
          />
          <div ref={guideRef} className="relative">
          <GuideLines wrapRef={guideRef} />
          <Works projects={projects} paused={paused} reducedMotion={reducedMotion} />
          <CtaBand cta={profile.cta} email={profile.email} city={profile.city} paused={paused} reducedMotion={reducedMotion} />
          <SkillBand skills={profile.skills} paused={paused} />
          <About profile={profile} paused={paused} reducedMotion={reducedMotion} />
          <Contact profile={profile} />
          </div>
        </main>
        <Footer name={profile.name} />
      </div>
    </>
  )
}
