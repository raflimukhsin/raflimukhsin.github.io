import { useCallback, useEffect, useState } from 'react'
import Intro from './components/Intro.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Works from './components/Works.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import SkillBand from './components/SkillBand.jsx'
import CtaBand from './components/CtaBand.jsx'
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
        {/* A low horizon of light rising from the very bottom of the page, behind the contact block
            and the footer alike, so the page ends where the hero began: at the gold source. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[min(900px,140vh)] bg-[radial-gradient(ellipse_65%_60%_at_50%_100%,rgba(231,184,101,0.17),rgba(231,184,101,0.05)_45%,transparent_75%)]"
        />
        <main>
          <Hero
            profile={profile}
            started={started}
            reducedMotion={reducedMotion}
            paused={paused}
            onTogglePause={() => setPaused((v) => !v)}
            onSceneReady={onSceneReady}
          />
          <Works projects={projects} ownerName={profile.name} paused={paused} reducedMotion={reducedMotion} />
          <CtaBand email={profile.email} paused={paused} reducedMotion={reducedMotion} />
          <SkillBand skills={profile.skills} paused={paused} />
          <About profile={profile} paused={paused} reducedMotion={reducedMotion} />
          <Contact profile={profile} paused={paused} reducedMotion={reducedMotion} />
        </main>
        <Footer name={profile.name} />
      </div>
    </>
  )
}
