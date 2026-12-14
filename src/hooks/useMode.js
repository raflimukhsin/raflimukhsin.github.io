import { useCallback, useEffect, useState } from 'react'

const KEY = 'mode'
const LIGHT = '(prefers-color-scheme: light)'

function stored() {
  try {
    const m = localStorage.getItem(KEY)
    return m === 'light' || m === 'dark' ? m : null
  } catch {
    return null
  }
}

function apply(mode) {
  document.documentElement.dataset.mode = mode
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'light' ? '#eef0f3' : '#000000')
}

// Light or dark. index.html sets the first value before paint; this keeps it in step with the toggle
// and, until the visitor picks one, with their system setting.
export function useMode() {
  const [mode, setMode] = useState(() => document.documentElement.dataset.mode || 'dark')

  useEffect(() => {
    const mq = window.matchMedia(LIGHT)
    const onChange = (e) => {
      if (stored()) return
      const next = e.matches ? 'light' : 'dark'
      apply(next)
      setMode(next)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    const next = document.documentElement.dataset.mode === 'light' ? 'dark' : 'light'
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Private mode: the choice lasts until the page closes.
    }
    const swap = () => {
      apply(next)
      setMode(next)
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !still) document.startViewTransition(swap)
    else swap()
  }, [])

  return [mode, toggle]
}
