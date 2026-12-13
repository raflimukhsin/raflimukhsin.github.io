import { useState } from 'react'
import TiltCard from './TiltCard.jsx'
import { isFilled } from '../lib/placeholder.js'

function initials(name) {
  return name
    .replace(/[^A-Za-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join('')
}

// Both faces share one frame: a black panel inside the card, and a caption row underneath.
function Face({ back = false, caption, page, children }) {
  return (
    <div className={`flip-side absolute inset-0 flex flex-col border border-white/12 bg-onyx p-[6%] ${back ? 'flip-back' : ''}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-obsidian">{children}</div>
      <div className="flex items-baseline justify-between gap-4 pt-[6%]">
        {caption}
        <span className="label-caps text-[0.68rem] tabular-nums">{page}</span>
      </div>
    </div>
  )
}

// The closed side: the drawn face in gold line on black. The drawing is black on white, so it is
// inverted (white lines on black), tinted with the gold gradient, then screened onto the panel so
// the black drops out. Falls back to the initials if the file is missing.
function CoverFace({ cover, name }) {
  const [missing, setMissing] = useState(false)
  return (
    <Face caption={<span className="label-caps text-[0.68rem] text-gold">{name}</span>} page="1 / 2">
      {missing ? (
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-serif text-8xl text-gold italic">{initials(name)}</span>
        </div>
      ) : (
        <div role="img" aria-label={cover.alt} className="absolute inset-0 isolate mix-blend-screen">
          <img
            src={cover.image}
            alt=""
            onError={() => setMissing(true)}
            className="h-full w-full scale-[1.15] object-cover object-[48%_52%] invert transition-transform duration-1000 ease-glide group-hover:scale-[1.2]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(160deg,#f6dca3_0%,#e7b865_45%,#b8873a_100%)] mix-blend-multiply" />
        </div>
      )}
    </Face>
  )
}

// The reveal: the original colour photo, with the role underneath.
function PhotoFace({ profile, back = true }) {
  return (
    <Face back={back} caption={<span className="label-caps text-[0.68rem] text-gold">{profile.role}</span>} page={back ? "2 / 2" : ""}>
      {isFilled(profile.photo) ? (
        <img
          src={profile.photo}
          alt={`Portrait of ${profile.name}`}
          width="1000"
          height="1499"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        />
      ) : (
        <div className="grid h-full place-items-center">
          <span className="font-serif text-7xl text-gold italic">{initials(profile.name)}</span>
        </div>
      )}
    </Face>
  )
}

// Opens on the drawing and turns over to the photo.
export default function ProfileCard({ profile }) {
  const [flipped, setFlipped] = useState(false)
  const cover = profile.cover && isFilled(profile.cover.image) ? profile.cover : null

  return (
    <div className="mx-auto w-full max-w-[360px]">
      {/* Clicking the card is a mouse shortcut; the button below is the accessible control. */}
      <div onClick={() => setFlipped((v) => !v)} className="cursor-pointer">
        <TiltCard className={`aspect-[380/540] ${flipped ? 'is-flipped' : ''}`} faceClassName="group">
          <div className="flip-inner relative h-full">
            {cover ? <CoverFace cover={cover} name={profile.name} /> : <PhotoFace profile={profile} back={false} />}
            {cover && <PhotoFace profile={profile} />}
          </div>
        </TiltCard>
      </div>

      {cover && (
        <div className="mt-8 flex justify-center lg:justify-start">
          <button
            type="button"
            aria-pressed={flipped}
            onClick={() => setFlipped((v) => !v)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bone/40 px-7 text-sm font-medium text-bone transition-colors duration-500 hover:border-gold hover:text-gold"
          >
            {flipped ? 'Show the drawing' : 'Reveal my photo'} <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}
    </div>
  )
}
