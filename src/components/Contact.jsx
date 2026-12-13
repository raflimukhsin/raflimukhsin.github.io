import { useEffect, useRef, useState } from 'react'
import EmailAction from './EmailAction.jsx'
import Scribble from './Scribble.jsx'
import SectionHead from './SectionHead.jsx'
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
    idle: 'Copy email',
    copied: 'Copied',
    error: 'Could not copy, please copy it manually',
  }[state]

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={copy}
        disabled={!filled}
        className="inline-flex min-h-12 items-center rounded-full bg-bone px-8 text-sm font-medium text-obsidian transition-colors duration-500 hover:bg-white active:scale-95 disabled:opacity-50 disabled:hover:bg-bone"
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

export default function Contact({ profile }) {
  const ref = useInView()
  const socials = profile.socials.filter((s) => isFilled(s.url))

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative px-5 pt-24 pb-24 sm:px-8 md:pt-32 md:pb-40 lg:px-20">
      <div className="relative mx-auto max-w-[1280px]">
        <SectionHead index="04" label="Contact" id="contact-title" title="Let’s talk" className="mb-12 md:mb-16" />

        <div ref={ref} className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <EmailAction
              email={profile.email}
              className="group relative inline-block max-w-full pb-3 text-[clamp(1.35rem,3.05vw,2.75rem)] leading-tight font-extralight tracking-[-0.02em] break-all text-bone transition-colors duration-500 hover:text-white sm:break-normal"
            >
              {profile.email}
              <Scribble className="bottom-0 text-gold" />
            </EmailAction>
            <div className="mt-12">
              <CopyEmail email={profile.email} />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <h3 className="sr-only">Elsewhere</h3>
            {socials.length > 0 ? (
              <ul>
                {socials.map((s) => (
                  <li key={s.label} className="border-b border-white/12">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex min-h-14 items-center justify-between gap-4 py-3 text-base text-bone transition-colors duration-500 hover:text-white"
                    >
                      {s.label}
                      <span className="flex items-center gap-3 text-sm text-ash transition-colors duration-500 group-hover:text-white">
                        {s.handle}
                        <span aria-hidden="true" className="transition-transform duration-500 ease-glide group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          ↗
                        </span>
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-white/12 pt-4 text-sm text-dim">No social links yet. Add URLs in src/data/profile.js.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
