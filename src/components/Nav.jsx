import { useEffect, useRef, useState } from 'react'
import { startScroll, stopScroll } from '../hooks/useSmoothScroll.js'
import { useMode } from '../hooks/useMode.js'

const LINKS = [
  { href: '#work', label: 'Work', index: '01' },
  { href: '#about', label: 'About', index: '02' },
  { href: '#contact', label: 'Contact', index: '03' },
]

// Sun in dark mode (go light), moon in light mode (go dark).
function ModeToggle({ className = '' }) {
  const [mode, toggle] = useMode()
  const light = mode === 'light'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      className={`relative z-[51] inline-flex h-11 w-11 items-center justify-center rounded-full text-bone transition-colors hover:text-gold active:scale-95 ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        {light ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  )
}

export default function Nav({ name }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const firstLinkRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const toggle = toggleRef.current
    document.body.style.overflow = 'hidden'
    stopScroll()
    firstLinkRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      startScroll()
      window.removeEventListener('keydown', onKey)
      toggle?.focus()
    }
  }, [open])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
        scrolled && !open
          ? 'bg-obsidian/90'
          : 'bg-transparent'
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 md:h-20 lg:px-[3.9%]"
      >
        <a
          href="#top"
          className="label-caps relative z-[51] -ml-2 inline-flex min-h-11 items-center px-2 text-bone transition-colors hover:text-white"
          onClick={() => setOpen(false)}
        >
          {name.replace(/^[A-Z]\.\s+/, '')}
        </a>

        <ul className="hidden items-center gap-2 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="label-caps inline-flex min-h-11 items-center px-3 text-bone transition-colors hover:text-white active:text-gold"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <ModeToggle className="ml-1" />
          </li>
        </ul>

        <div className="flex items-center md:hidden">
        <ModeToggle />
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
          className="relative z-[51] -mr-2 inline-flex h-11 w-11 items-center justify-center md:hidden"
        >
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span
              className={`absolute left-0 h-px w-6 bg-bone transition-transform duration-500 ease-lux ${
                open ? 'top-1.5 rotate-45' : 'top-[2px]'
              }`}
            />
            <span
              className={`absolute left-0 h-px bg-bone transition-all duration-500 ease-lux ${
                open ? 'top-1.5 w-6 -rotate-45' : 'top-[9px] w-6'
              }`}
            />
          </span>
        </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-0 z-50 flex flex-col justify-end bg-obsidian px-4 pb-12 transition-[clip-path,visibility] duration-700 ease-lux sm:px-8 md:hidden ${
          open ? 'visible [clip-path:inset(0)]' : 'invisible [clip-path:inset(0_0_100%_0)]'
        }`}
      >
        <ul className="flex flex-col">
          {LINKS.map((link, i) => (
            <li key={link.href} className="border-t border-white/10">
              <a
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-baseline justify-between py-5 text-5xl font-extralight tracking-[-0.03em] text-bone transition-colors active:text-gold"
              >
                {link.label}
                <span className="label-caps text-gold tabular-nums">({link.index})</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
