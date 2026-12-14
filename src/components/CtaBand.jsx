import LiquidLight from './LiquidLight.jsx'
import Orbits from './Orbits.jsx'
import { useInView } from '../hooks/useInView.js'
import { useMedia } from '../hooks/useMedia.js'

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

// Right after the work, laid out like a poster grid: a label row on top, the heading, text and
// button on the left, a framed window onto the liquid satin on the right as the visual hook,
// and a footer row with the email and city.
export default function CtaBand({ cta, email, city, paused, reducedMotion }) {
  const ref = useInView()
  // The satin window is the visual hook on wider screens; on phones it would only push the button
  // and email apart and run a second light, so phones get the plain poster.
  const wide = useMedia('(min-width: 640px)')

  return (
    <section
      ref={ref}
      aria-labelledby="cta-title"
      className={`relative isolate overflow-hidden border-y border-gold/15 px-5 py-20 text-bone sm:px-8 md:py-28 lg:px-20 ${paused ? 'is-paused' : ''}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-[-10%] -z-10 h-[60%] w-[50%] -translate-y-1/2 rounded-full bg-oxblood/40 blur-[120px]" />

      <div className="relative mx-auto max-w-[1280px]">
        {/* Top row */}
        <div className="flex items-center gap-4">
          <p className="label-caps shrink-0 text-gold">
            Next project
          </p>
          <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-gold/40 via-white/10 to-transparent" />
        </div>

        <div className="mt-10 grid items-stretch gap-10 md:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* Headline, description and action */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <h2 id="cta-title" className="overflow-hidden pb-[0.12em]">
              <span className="reveal-mask block max-w-[10ch] text-[clamp(3rem,7.6vw,7rem)] leading-[0.98] font-extralight tracking-[-0.04em] [word-spacing:0.08em]">
                <Heading text={cta.heading} accent={cta.accent} />
              </span>
            </h2>
            <p className="mt-8 max-w-[34ch] text-base leading-relaxed text-ash md:mt-10 md:text-lg">{cta.body}</p>
            <div className="mt-10">
              {/* Goes to the Contact section, where every channel is listed, rather than straight to a
                  mail app that many phones have not set up. */}
              <a
                href="#contact"
                className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-gold py-2 pr-2 pl-7 text-sm font-medium text-obsidian shadow-[0_10px_40px_-10px_rgba(211,217,225,0.5)] transition-colors duration-500 hover:bg-bone"
              >
                {cta.button}
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-obsidian text-gold transition-transform duration-500 ease-glide group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Visual hook: a window onto the liquid satin */}
          {wide && (
          <div aria-hidden="true" className="relative aspect-[16/7] overflow-hidden rounded-[28px] border border-gold/25 bg-obsidian shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] card-shadow sm:aspect-[5/4] lg:col-span-5 lg:aspect-auto lg:min-h-[480px]">
            <LiquidLight paused={paused} reducedMotion={reducedMotion} gold={[0.55, 0.6]} />
            <div className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[130%] -translate-x-1/2 -translate-y-1/2 text-gold">
              <Orbits className="absolute inset-0 h-full w-full" rings={[0.34, 0.58, 0.82, 1]} dashed={[1]} />
              <div className="orbit-spin absolute inset-[21%]">
                <span className="absolute top-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(211,217,225,0.9)]" />
              </div>
            </div>
            <span className="pointer-events-none absolute inset-3 rounded-[20px] border border-white/10" />
            <span className="label-caps absolute top-5 left-5 text-[0.7rem] sm:top-6 sm:left-6 lg:text-[0.62rem] text-bone/80">Websites</span>
            <span className="label-caps absolute right-5 bottom-5 text-[0.7rem] sm:right-6 sm:bottom-6 lg:text-[0.62rem] text-bone/80">Web applications</span>
          </div>
          )}
        </div>

        {/* Footer row */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 pt-6 md:mt-20">
          <a href={`mailto:${email}`} className="label-caps text-[0.75rem] lg:text-[0.68rem] break-all text-bone transition-colors duration-500 hover:text-white">
            {email}
          </a>
          {city && <span className="label-caps text-[0.75rem] lg:text-[0.68rem]">Based in {city}</span>}
        </div>
      </div>
    </section>
  )
}
