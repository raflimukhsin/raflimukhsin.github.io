import { useEffect, useMemo, useRef, useState } from 'react'

const STRANDS = 26
const WIDTH = 200

// The centre of the ribbon and how wide it fans out, at height y.
function centre(y) {
  return 112 + 58 * Math.sin(y / 190 + 0.6) + 14 * Math.sin(y / 85 + 2.1)
}
// The ribbon twists: its width swings through zero, so the strands cross like a turning sheet.
function spread(y) {
  return (42 + 20 * Math.sin(y / 260 + 1.3)) * Math.cos(y / 140 + 0.4)
}

// One strand: a smooth path down the page, offset across the ribbon by k (-1..1).
function strandPath(k, height, seed) {
  const step = 22
  const pts = []
  for (let y = -step; y <= height + step; y += step) {
    const wobble = 2.5 * Math.sin(y / (70 + seed * 9) + seed * 1.7)
    pts.push([centre(y) + k * spread(y) + wobble, y])
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i]
    const [nx, ny] = pts[i + 1]
    d += ` Q${x.toFixed(1)} ${y} ${((x + nx) / 2).toFixed(1)} ${(y + ny) / 2}`
  }
  return d
}

// Fades the ribbon out over the project deck so the lines never run across the cards.
function maskAround(el) {
  const work = document.getElementById('work')
  if (!work) return ''
  const top = Math.round(work.getBoundingClientRect().top - el.getBoundingClientRect().top)
  const bottom = top + work.offsetHeight
  if (bottom < 0 || top > el.clientHeight) return ''
  return `linear-gradient(to bottom, #000 0, #000 ${top - 160}px, transparent ${top + 120}px, transparent ${bottom - 160}px, #000 ${bottom + 80}px, #000 100%)`
}

// A ribbon of thin lines running down the right side of the whole page, like veins, in the
// liquid light's colours. With `flow`, a few strands carry small sparks of light flowing down;
// only the short hero copy does this, because animating a page-tall drawing repaints all of it.
export default function Veins({ paused = false, flow = false, className = '' }) {
  const ref = useRef(null)
  const [height, setHeight] = useState(0)
  const [mask, setMask] = useState('')

  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => {
      setHeight(Math.round(el.clientHeight))
      setMask(maskAround(el))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const strands = useMemo(
    () => (height ? Array.from({ length: STRANDS }, (_, i) => strandPath((i / (STRANDS - 1)) * 2 - 1, height, i)) : []),
    [height],
  )

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`veins pointer-events-none absolute inset-y-0 right-0 w-[42vw] opacity-25 md:w-[44vw] md:opacity-40 lg:w-[36vw] ${paused ? 'is-paused' : ''} ${className}`}
      style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
    >
      {height > 0 && (
        <svg viewBox={`0 0 ${WIDTH} ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="vein-ink" gradientUnits="userSpaceOnUse" spreadMethod="reflect" x1="0" y1="0" x2="0" y2="2600">
              <stop offset="0" style={{ stopColor: 'var(--color-gold)' }} />
              <stop offset="0.22" style={{ stopColor: 'var(--vein-red)' }} />
              <stop offset="0.45" style={{ stopColor: 'var(--vein-green)' }} />
              <stop offset="0.65" style={{ stopColor: 'var(--color-gold)' }} />
              <stop offset="0.85" style={{ stopColor: 'var(--vein-red)' }} />
              <stop offset="1" style={{ stopColor: 'var(--vein-green)' }} />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#vein-ink)" vectorEffect="non-scaling-stroke">
            {strands.map((d, i) => (
              <path key={i} d={d} strokeWidth={i % 5 === 0 ? 1.1 : 0.6} strokeOpacity={0.22 + 0.4 * Math.sin((i / (STRANDS - 1)) * Math.PI)} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          {/* Light flowing down a few strands. */}
          {flow && (
          <g fill="none" stroke="var(--color-gold-light)" strokeLinecap="round">
            {strands
              .filter((_, i) => i % 4 === 2)
              .map((d, i) => (
                <path key={i} d={d} className="vein-flow" strokeWidth="1.6" strokeDasharray="2 220" style={{ animationDelay: `${-i * 2.3}s` }} vectorEffect="non-scaling-stroke" />
              ))}
          </g>
          )}
        </svg>
      )}
    </div>
  )
}
