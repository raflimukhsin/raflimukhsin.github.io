import EmailAction from './EmailAction.jsx'
import GoldSculpture from './GoldSculpture.jsx'

// What the owner builds, taken from their own About text, so the band carries real information.
const OFFERS = [
  { title: 'Responsive front ends', detail: 'Semantic HTML, Tailwind CSS and JavaScript' },
  { title: 'Laravel back ends', detail: 'Blade, MySQL and clean, maintainable code' },
  { title: 'Interface design', detail: 'Clear, accessible and intuitive layouts' },
]

// The one loud moment on the page: right after the work, a band of solid gold asks for the next
// project. Engraved orbits and a lacquered planet tie it to the hero's world.
export default function CtaBand({ email, paused, reducedMotion }) {
  return (
    <section aria-labelledby="cta-title" className="px-4 py-10 sm:px-8 md:py-14 lg:px-12">
      <div className="relative mx-auto max-w-[1280px]">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(115deg,#f3d293_0%,#e7b865_40%,#c48f42_100%)] text-obsidian">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(255,248,232,0.6),transparent_45%)]"
          />
          {/* Engraved orbit lines, like a guilloché plate, centred on the planet. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 800"
            className="pointer-events-none absolute -top-[22rem] -right-[18rem] h-[50rem] w-[50rem] text-obsidian md:-top-[24rem] md:-right-[14rem]"
          >
            {Array.from({ length: 14 }, (_, i) => (
              <ellipse
                key={i}
                cx="400"
                cy="400"
                rx={90 + i * 22}
                ry={(90 + i * 22) * 0.42}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.16 - i * 0.008}
                strokeWidth="1"
                strokeDasharray={i % 3 === 2 ? '2 6' : undefined}
                transform="rotate(-18 400 400)"
              />
            ))}
          </svg>
          <span aria-hidden="true" className="absolute inset-3 rounded-[1.1rem] border border-obsidian/10" />

          <div className="relative grid gap-10 px-6 py-10 sm:px-10 md:grid-cols-12 md:items-end md:px-14 md:py-14">
            <div className="md:col-span-6">
              <p className="mb-3 flex items-center gap-3 text-sm font-medium text-obsidian/75">
                <span aria-hidden="true" className="h-px w-8 bg-obsidian/40" />
                Have a project in mind?
              </p>
              <h2
                id="cta-title"
                className="text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.03] font-semibold tracking-[-0.025em] text-balance"
              >
                Let's build the next one <span className="font-serif font-normal italic">together.</span>
              </h2>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <EmailAction
                  email={email}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-obsidian px-7 text-sm font-semibold text-bone transition-colors duration-300 hover:bg-graphite active:bg-onyx"
                >
                  Email me about a project
                </EmailAction>
                <a
                  href="#contact"
                  className="inline-flex min-h-12 items-center rounded-full border border-obsidian/30 px-6 text-sm font-semibold transition-colors duration-300 hover:border-obsidian hover:bg-obsidian/5"
                >
                  Other ways to reach me
                </a>
              </div>
            </div>

            <div className="md:col-span-5 md:col-start-8 md:pt-28">
              <p className="mb-3 font-serif text-lg italic">What I can build</p>
              <ol>
                {OFFERS.map((o, i) => (
                  <li key={o.title} className="flex items-baseline gap-4 border-t border-obsidian/20 py-3 last:border-b">
                    <span className="w-6 text-xs font-semibold tabular-nums text-obsidian/80">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <span className="block text-base font-semibold">{o.title}</span>
                      <span className="block text-sm text-obsidian/80">{o.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
        <GoldSculpture
          shape="planet"
          dark
          paused={paused}
          reducedMotion={reducedMotion}
          drift={24}
          className="absolute -top-20 right-0 h-36 w-36 sm:right-4 md:-top-24 md:right-[7%] md:h-72 md:w-72 lg:h-80 lg:w-80"
        />
      </div>
    </section>
  )
}
