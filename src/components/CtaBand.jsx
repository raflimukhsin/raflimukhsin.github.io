import EmailAction from './EmailAction.jsx'
import GoldSculpture from './GoldSculpture.jsx'
import Orbits from './Orbits.jsx'
import { useInView } from '../hooks/useInView.js'

// The one loud moment on the page: right after the work, a full-width field of gold asks for the
// next project. Engraved orbits and a lacquered black planet tie it to the hero's star.
export default function CtaBand({ cta, email, paused, reducedMotion }) {
  const ref = useInView()

  return (
    <section
      ref={ref}
      aria-labelledby="cta-title"
      className="relative overflow-hidden bg-[linear-gradient(115deg,#efc87e_0%,#e7b865_45%,#d9a552_100%)] px-5 py-20 text-obsidian sm:px-8 max-md:pb-[58vw] md:py-28 lg:px-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute right-[-35vw] bottom-[-50vw] h-[150vw] w-[150vw] md:top-1/2 md:right-[-8%] md:bottom-auto md:-translate-y-1/2 md:h-[min(62vw,860px)] md:w-[min(62vw,860px)]">
        <Orbits className="absolute inset-0 h-full w-full text-obsidian" rings={[0.28, 0.47, 0.66, 0.84, 1]} />
        <GoldSculpture
          shape="planet"
          dark
          paused={paused}
          reducedMotion={reducedMotion}
          drift={24}
          className="absolute top-1/2 left-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2"
        />
      </div>

      <div className="relative mx-auto max-w-[1280px]">
        <p className="label-caps text-obsidian/70">
          <span className="tabular-nums">(02)</span>
          <span className="ml-3">Next project</span>
        </p>
        <h2 id="cta-title" className="mt-8 overflow-hidden pb-[0.12em] md:mt-10">
          <span className="reveal-mask block max-w-[9ch] text-[clamp(3rem,8.4vw,7.5rem)] leading-[0.98] font-extralight tracking-[-0.04em] [word-spacing:0.08em]">
            {cta.heading}
          </span>
        </h2>
        <p className="mt-8 max-w-[38ch] text-base leading-relaxed text-obsidian/80 md:text-lg">{cta.body}</p>
        <EmailAction
          email={email}
          className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-obsidian px-8 text-sm font-medium text-gold transition-colors duration-500 hover:bg-onyx hover:text-bone"
        >
          {cta.button} <span aria-hidden="true">→</span>
        </EmailAction>
      </div>
    </section>
  )
}
