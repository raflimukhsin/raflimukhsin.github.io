import { useState } from 'react'
import { isFilled } from '../lib/placeholder.js'

function LightStudy({ index, className, showLabel }) {
  const angle = 25 + index * 67
  const x = 30 + ((index * 23) % 45)
  const y = 25 + ((index * 37) % 50)

  return (
    <div
      className={`relative w-full overflow-hidden bg-onyx ${className}`}
      style={{
        backgroundImage: [
          `radial-gradient(circle at ${x}% ${y}%, rgba(211,217,225,0.55), rgba(211,217,225,0.08) 18%, transparent 42%)`,
          `conic-gradient(from ${angle}deg at ${100 - x}% ${100 - y}%, var(--color-onyx), var(--color-graphite) 25%, var(--color-onyx) 50%, var(--color-graphite) 75%, var(--color-onyx))`,
        ].join(','),
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-[12%] rounded-full border border-gold/20"
        style={{ transform: `rotate(${angle}deg) scaleY(0.35)` }}
      />
      {showLabel && <span className="absolute bottom-3 left-3 text-xs text-ash">[Project image]</span>}
    </div>
  )
}

// Local screenshots in /projects/ also ship as 640 and 1280 px WebP copies
// (`name-640.webp`, `name-1280.webp`), so phones download a fraction of the PNG.
function responsive(src) {
  const m = /^\/projects\/([\w-]+)\.png$/.exec(src)
  if (!m) return { src }
  const base = `/projects/${m[1]}`
  return { src: `${base}-1280.webp`, srcSet: `${base}-640.webp 640w, ${base}-1280.webp 1280w` }
}

// Screenshot when available, then the fallback image, then a labelled light study.
export default function ProjectCover({
  project,
  index,
  className = 'aspect-[16/10]',
  eager = false,
  showLabel = true,
  sizes = '(min-width: 640px) 340px, 85vw',
}) {
  const sources = [project.image, project.fallbackImage].filter(isFilled)
  const [attempt, setAttempt] = useState(0)
  const src = sources[attempt]

  if (!src) return <LightStudy index={index} className={className} showLabel={showLabel} />
  const img = responsive(src)

  return (
    <img
      key={src}
      src={img.src}
      srcSet={img.srcSet}
      sizes={img.srcSet ? sizes : undefined}
      alt={`Screenshot of ${project.title}`}
      width="1600"
      height="1000"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setAttempt((a) => a + 1)}
      className={`w-full object-cover ${className}`}
      style={project.imagePosition ? { objectPosition: project.imagePosition } : undefined}
    />
  )
}
