import { useId } from 'react'

// The page's guiding star: a four-point gold star with a soft halo and two hairline flares.
// It breathes slowly; an `.is-paused` ancestor stops it.
export default function GoldStar({ className = '', flares = true }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={`gold-star pointer-events-none overflow-visible ${className}`}>
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0%" stopColor="#f6dca3" stopOpacity="0.55" />
          <stop offset="35%" stopColor="#e7b865" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#e7b865" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3d4" />
          <stop offset="45%" stopColor="#e7b865" />
          <stop offset="100%" stopColor="#9c6e2a" />
        </linearGradient>
        <linearGradient id={`${id}-flare-h`} x1="0" x2="1">
          <stop offset="0%" stopColor="#e7b865" stopOpacity="0" />
          <stop offset="50%" stopColor="#f6dca3" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#e7b865" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-flare-v`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#e7b865" stopOpacity="0" />
          <stop offset="50%" stopColor="#f6dca3" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#e7b865" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle r="100" fill={`url(#${id}-halo)`} className="gold-star-halo" />
      {flares && (
        <g className="gold-star-flare">
          <rect x="-100" y="-0.4" width="200" height="0.8" fill={`url(#${id}-flare-h)`} />
          <rect x="-0.4" y="-100" width="0.8" height="200" fill={`url(#${id}-flare-v)`} />
        </g>
      )}
      <g className="gold-star-body">
        <path
          transform="translate(-32 -32) scale(0.64)"
          fill={`url(#${id}-body)`}
          d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z"
        />
        <circle r="3.2" fill="#fffaf0" opacity="0.9" />
      </g>
    </svg>
  )
}
