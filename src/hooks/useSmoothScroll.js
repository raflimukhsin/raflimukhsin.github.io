import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// One Lenis instance for the whole page. Module-level so dialogs and menus can pause it
// without threading a ref through every component.
let lenis = null

function focusTarget(target) {
  if (!target.matches('a, button, input, textarea, select, [tabindex]')) {
    target.setAttribute('tabindex', '-1')
  }
  target.focus({ preventScroll: true })
}

// Scrolls to an in-page anchor and moves keyboard focus there, with or without Lenis.
// Ids such as "2026-work" are not valid CSS selectors, so look them up by id.
const byHash = (hash) => document.getElementById(decodeURIComponent(hash.slice(1)))

export function scrollToHash(hash) {
  const target = hash === '#top' || hash === '#' ? document.getElementById('top') : byHash(hash)
  if (!target) return
  if (lenis) {
    // The CSS scroll-margin-top on [id] already clears the fixed nav; Lenis honours it.
    lenis.scrollTo(target, { duration: 1.6 })
  } else {
    target.scrollIntoView({ block: 'start' })
  }
  focusTarget(target)
  history.replaceState(null, '', hash)
}

export function stopScroll() {
  lenis?.stop()
}

export function startScroll() {
  lenis?.start()
}

/** Inertial scrolling for the page. Off when `enabled` is false (reduced motion). */
export function useSmoothScroll(enabled) {
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = e.target.closest('a[href^="#"]')
      if (!link) return
      const hash = link.getAttribute('href')
      if (hash.length > 1 && !byHash(hash)) return
      e.preventDefault()
      scrollToHash(hash.length > 1 ? hash : '#top')
    }
    document.addEventListener('click', onClick)

    if (!enabled) return () => document.removeEventListener('click', onClick)

    lenis = new Lenis({ lerp: 0.08, smoothWheel: true })
    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    })

    return () => {
      document.removeEventListener('click', onClick)
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenis = null
    }
  }, [enabled])
}
