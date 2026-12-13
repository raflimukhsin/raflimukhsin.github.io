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
          `radial-gradient(circle at ${x}% ${y}%, rgba(231,184,101,0.55), rgba(231,184,101,0.08) 18%, transparent 42%)`,
          `conic-gradient(from ${angle}deg at ${100 - x}% ${100 - y}%, #0e0e12, #1b1b21 25%, #0e0e12 50%, #15151a 75%, #0e0e12)`,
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

// Screenshot when available, then the fallback image, then a labelled light study.
export default function ProjectCover({
  project,
  index,
  className = 'aspect-[16/10]',
  eager = false,
  showLabel = true,
}) {
  const sources = [project.image, project.fallbackImage].filter(isFilled)
  const [attempt, setAttempt] = useState(0)
  const src = sources[attempt]

  if (!src) return <LightStudy index={index} className={className} showLabel={showLabel} />

  return (
    <img
      key={src}
      src={src}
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
