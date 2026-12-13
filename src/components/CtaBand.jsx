import EmailAction from './EmailAction.jsx'
import LiquidLight from './LiquidLight.jsx'
import Orbits from './Orbits.jsx'
import { useInView } from '../hooks/useInView.js'

// Puts the accent word of the heading in the italic serif, in gold.
function Heading({ text, accent }) {
  const at = accent ? text.indexOf(accent) : -1
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <em className="font-serif font-normal tracking-[-0.02em] text-gold italic">{accent}</em>
      {text.slice(at + accent.length)}
    </>
  )
}

// Right after the work: the hero's liquid light returns, pooled in gold, and asks for the next
// project. Engraved orbits ring the gold pool on the right.
export default function CtaBand({ cta, email, paused, reducedMotion }) {
  const ref = useInView()

  return (
    <section
      ref={ref}
      aria-labelledby="cta-title"
      className={`relative isolate overflow-hidden border-y border-gold/15 bg-obsidian px-5 py-24 text-bone sm:px-8 md:py-32 lg:px-20 ${paused ? 'is-paused' : ''}`}
    >
      <LiquidLight paused={paused} reducedMotion={reducedMotion} gold={[0.74, 0.62]} className="-z-10 opacity-90" />
      {/* Keeps the text side dark enough to read. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.78)_0%,rgba(0,0,0,0.35)_55%,transparent_100%)]" />

      <div aria-hidden="true" className="pointer-events-none absolute right-[-45vw] bottom-[-38vw] -z-10 h-[120vw] w-[120vw] text-gold md:top-1/2 md:right-[-6%] md:bottom-auto md:h-[min(56vw,780px)] md:w-[min(56vw,780px)] md:-translate-y-1/2">
        <Orbits className="absolute inset-0 h-full w-full" rings={[0.36, 0.6, 0.82, 1]} dashed={[2]} />
        <div className="orbit-spin absolute inset-[20%]">
          <span className="absolute top-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(231,184,101,0.9)]" />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1280px]">
        <div className="flex items-center gap-4">
          <p className="label-caps shrink-0 text-gold">
            <span className="tabular-nums">(02)</span>
            <span className="ml-3">Next project</span>
          </p>
          <span aria-hidden="true" className="h-px max-w-40 flex-1 bg-gradient-to-r from-gold/50 to-transparent" />
        </div>
        <h2 id="cta-title" className="mt-10 overflow-hidden pb-[0.12em] md:mt-12">
          <span className="reveal-mask block max-w-[10ch] text-[clamp(3rem,8.4vw,7.75rem)] leading-[0.98] font-extralight tracking-[-0.04em] [word-spacing:0.08em]">
            <Heading text={cta.heading} accent={cta.accent} />
          </span>
        </h2>
        <p className="mt-10 max-w-[34ch] text-base leading-relaxed text-ash md:mt-12 md:text-lg">{cta.body}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <EmailAction
            email={email}
            className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-gold py-2 pr-2 pl-7 text-sm font-medium text-obsidian shadow-[0_10px_40px_-10px_rgba(231,184,101,0.6)] transition-colors duration-500 hover:bg-bone"
          >
            {cta.button}
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-obsidian text-gold transition-transform duration-500 ease-glide group-hover:translate-x-1">
              →
            </span>
          </EmailAction>
        </div>
      </div>
    </section>
  )
}
