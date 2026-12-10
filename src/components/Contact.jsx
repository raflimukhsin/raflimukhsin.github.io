import { useEffect, useRef, useState } from 'react'
import EmailAction from './EmailAction.jsx'
import GoldSculpture from './GoldSculpture.jsx'
import Scribble from './Scribble.jsx'
import { useInView } from '../hooks/useInView.js'
import { isFilled } from '../lib/placeholder.js'

function CopyEmail({ email }) {
  const [state, setState] = useState('idle')
  const timer = useRef(0)
  const filled = isFilled(email)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setState('copied')
    } catch {
      setState('error')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2400)
  }

  const label = {
    idle: 'Copy email address',
    copied: 'Copied',
    error: 'Could not copy, please copy it manually',
  }[state]

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={copy}
        disabled={!filled}
        className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-6 text-sm font-medium transition-colors hover:border-gold hover:text-gold active:scale-95 disabled:opacity-50 disabled:hover:border-white/15 disabled:hover:text-bone"
      >
        {label}
      </button>
      <span aria-live="polite" className="sr-only">
        {state === 'copied' ? 'Email copied to clipboard' : state === 'error' ? 'Could not copy email' : ''}
      </span>
      {!filled && <span className="text-sm text-dim">Add your email in src/data/profile.js to enable this.</span>}
    </div>
  )
}

export default function Contact({ profile, paused, reducedMotion }) {
  const ref = useInView()
  const socials = profile.socials.filter((s) => isFilled(s.url))
  const tel = isFilled(profile.phone) ? profile.phone.replace(/[^\d+]/g, '') : ''

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative px-4 pt-20 pb-14 sm:px-8 md:pt-28 lg:px-12"
    >
      {/* Fills the gap under the stacked profile card on phones and tablets; on wide screens the
          About star already sits beside the text, so one is enough. */}
      <GoldSculpture
        shape="star"
        paused={paused}
        reducedMotion={reducedMotion}
        drift={20}
        className="absolute -top-4 right-[20%] h-24 w-24 sm:h-28 sm:w-28 lg:hidden"
      />
      <div ref={ref} className="relative mx-auto max-w-[1280px]">
        <div className="mb-6 flex items-center gap-4 text-sm text-ash">
          <span className="text-gold tabular-nums">03</span>
          <span aria-hidden="true" className="hairline h-px flex-1 bg-gradient-to-r from-gold/60 to-white/5" />
        </div>

        <h2 id="contact-title" className="mb-12 overflow-hidden pb-[0.15em] md:mb-16">
          <span className="reveal-mask block text-[clamp(2.75rem,8.5vw,8rem)] leading-[0.9]">
            <span className="wide font-extrabold tracking-[-0.04em] uppercase">Let's</span>{' '}
            <span className="relative inline-block font-serif text-gold italic">
              talk.
              <Scribble className="-bottom-[0.05em]" />
            </span>
          </span>
        </h2>

        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="mb-3 text-sm text-ash">Email</p>
            <div className="mb-8 max-w-full">
              <EmailAction
                email={profile.email}
                className="group inline-block max-w-full py-2.5 text-[clamp(1rem,1.3vw,1.25rem)] font-medium tracking-[-0.01em] break-all"
              >
                <span className="sweep">{profile.email}</span>
              </EmailAction>
            </div>
            <CopyEmail email={profile.email} />

            {tel && (
              <div className="mt-10">
                <p className="mb-3 text-sm text-ash">Phone</p>
                <a
                  href={`tel:${tel}`}
                  className="inline-flex min-h-11 items-center text-[clamp(1rem,1.3vw,1.25rem)] font-medium tracking-[-0.01em] transition-colors hover:text-gold"
                >
                  {profile.phone}
                </a>
              </div>
            )}
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <p className="mb-3 text-sm text-ash">Elsewhere</p>
            {socials.length > 0 ? (
              <ul>
                {socials.map((s) => (
                  <li key={s.label} className="border-t border-white/10 last:border-b">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex min-h-14 items-center justify-between py-3 text-lg transition-colors hover:text-gold"
                    >
                      {s.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-500 ease-lux group-hover:-translate-y-1 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M4 12L12 4M6 4h6v6" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-white/10 pt-4 text-sm text-dim">
                No social links yet. Add URLs in src/data/profile.js.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
