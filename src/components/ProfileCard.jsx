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

// Both faces share one frame, cut like the project cards: an arched window inside a rounded
// card, a hairline inner border, and a caption row underneath.
function Face({ back = false, hidden = false, caption, page, children }) {
  return (
    <div
      aria-hidden={hidden || undefined}
      className={`flip-side absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-gold/30 bg-[linear-gradient(165deg,#17161a_0%,#0b0b0e_70%)] p-[7%] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] ${back ? 'flip-back' : ''}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-[3%] rounded-[20px] border border-white/8" />
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-t-full rounded-b-[16px] border border-gold/35 bg-obsidian">
        {children}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_30%_12%,rgba(255,250,235,0.16),transparent_35%)]" />
      </div>
      <div className="relative flex items-baseline justify-between gap-4 pt-[6%]">
        {caption}
        <span className="label-caps text-[0.75rem] lg:text-[0.68rem] tabular-nums">{page}</span>
      </div>
    </div>
  )
}

// The closed side: the drawn face in gold line on black. The drawing is black on white, so it is
// inverted (white lines on black), tinted with the gold gradient, then screened onto the panel so
// the black drops out. Falls back to the initials if the file is missing.
function CoverFace({ cover, name, hidden }) {
  const [missing, setMissing] = useState(false)
  return (
    <Face hidden={hidden} caption={<span className="label-caps text-[0.75rem] lg:text-[0.68rem] text-gold">{name}</span>} page="1 / 2">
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
function PhotoFace({ profile, back = true, hidden = false }) {
  return (
    <Face back={back} hidden={hidden} caption={<span className="label-caps text-[0.75rem] lg:text-[0.68rem] text-gold">{profile.role}</span>} page={back ? "2 / 2" : ""}>
      {isFilled(profile.photo) ? (
        <img
          src={profile.photo}
          srcSet={profile.photoSmall ? `${profile.photoSmall} 600w, ${profile.photo} 1000w` : undefined}
          sizes="(min-width: 1024px) 420px, 80vw"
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
        <TiltCard radius="rounded-[26px]" className={`aspect-[380/540] ${flipped ? 'is-flipped' : ''}`} faceClassName="group">
          <div className="flip-inner relative h-full">
            {cover ? <CoverFace cover={cover} name={profile.name} hidden={flipped} /> : <PhotoFace profile={profile} back={false} />}
            {cover && <PhotoFace profile={profile} hidden={!flipped} />}
          </div>
        </TiltCard>
      </div>

      {cover && (
        <div className="mt-8 flex justify-center lg:justify-start">
          <button
            type="button"
            aria-pressed={flipped}
            onClick={() => setFlipped((v) => !v)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bone/40 px-7 text-sm font-medium text-bone transition-colors duration-500 hover:border-white/70 hover:text-white"
          >
            {flipped ? 'Show the drawing' : 'Reveal my photo'} <span aria-hidden="true">↻</span>
          </button>
        </div>
      )}
    </div>
  )
}
