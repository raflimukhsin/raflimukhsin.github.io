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

// The reveal side: photo, then who and what, ending with the skills.
function IdentityFace({ profile, className = '' }) {
  const hasPhoto = isFilled(profile.photo)
  return (
    <div className={`flip-side absolute inset-0 flex flex-col overflow-hidden rounded-[1.25rem] border border-gold/40 bg-onyx ${className}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {hasPhoto ? (
          <>
            <img
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width="1569"
              height="1600"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[48%_30%] grayscale brightness-[0.8] contrast-110 transition-[filter,transform] duration-700 ease-lux group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:brightness-100"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gold opacity-35 mix-blend-color transition-opacity duration-700 group-hover:opacity-0"
            />
          </>
        ) : (
          <div className="grid h-full place-items-center bg-graphite">
            <span className="font-serif text-7xl text-gold italic">{initials(profile.name)}</span>
          </div>
        )}
        <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-obsidian/80 px-3 py-1.5 text-xs text-bone backdrop-blur-sm">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-gold" />
          {profile.location}
        </span>
      </div>
      <div className="border-t border-white/10 px-5 pt-4 pb-5">
        <p className="wide text-base leading-tight font-bold uppercase">{profile.name}</p>
        <p className="mt-0.5 font-serif text-lg leading-snug text-gold italic">{profile.role}</p>
        <p className="text-xs text-ash">{profile.status}</p>
        <ul aria-label="Skills" className="mt-3 flex flex-wrap gap-1.5">
          {profile.skills.map((skill) => (
            <li key={skill} className="rounded-md border border-white/15 px-2 py-0.5 text-[0.72rem] text-bone/90">
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// The closed side: only the drawn face, in gold line on onyx. The drawing is black on white,
// so it is inverted (white lines on black), tinted with the gold gradient, then screened onto
// the card so the black drops out. Falls back to the initials if the file is missing.
function CoverFace({ cover, name }) {
  const [missing, setMissing] = useState(false)
  return (
    <div className="flip-side absolute inset-0 overflow-hidden rounded-[1.25rem] border border-gold/40 bg-onyx">
      <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(231,184,101,0.14),transparent_62%)]" />
      <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute top-[42%] left-1/2 w-[118%] -translate-x-1/2 -translate-y-1/2 text-gold/15">
        {[40, 62, 84].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="0.4" />
        ))}
      </svg>
      <span aria-hidden="true" className="absolute inset-3 rounded-[0.9rem] border border-gold/20" />

      {missing ? (
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-serif text-8xl text-gold italic">{initials(name)}</span>
        </div>
      ) : (
        <div role="img" aria-label={cover.alt} className="absolute inset-x-6 top-6 bottom-6 isolate mix-blend-screen">
          <img
            src={cover.image}
            alt=""
            onError={() => setMissing(true)}
            className="h-full w-full scale-[1.2] object-cover object-[48%_52%] invert transition-transform duration-700 ease-lux group-hover:scale-[1.24]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(160deg,#f6dca3_0%,#e7b865_45%,#b8873a_100%)] mix-blend-multiply" />
        </div>
      )}
    </div>
  )
}

function SkillsFace({ profile }) {
  return (
    <div className="flip-side flip-back absolute inset-0 flex flex-col overflow-hidden rounded-[1.25rem] border border-gold/40 bg-onyx p-6">
      <p className="flex items-baseline justify-between">
        <span className="font-serif text-2xl text-gold italic">Skills</span>
        <span className="text-xs text-ash tabular-nums">{profile.skills.length}</span>
      </p>
      <ul className="mt-4 flex flex-1 flex-col justify-evenly">
        {profile.skills.map((skill, i) => (
          <li key={skill} className="flex items-baseline gap-4 border-t border-white/10 py-1.5 text-sm text-bone sm:text-base">
            <span className="w-5 text-xs text-gold tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            <span className="wide font-semibold uppercase">{skill}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// With a cover drawing, the card opens on the drawing and flips to the photo with skills.
// Without one, it opens on the photo and flips to the skills list.
export default function ProfileCard({ profile }) {
  const [flipped, setFlipped] = useState(false)
  const cover = profile.cover && isFilled(profile.cover.image) ? profile.cover : null
  const labels = cover ? ['Reveal my photo', 'Show the drawing'] : ['Flip for skills', 'Show profile']

  return (
    <div className="mx-auto w-full max-w-[320px]">
      {/* Clicking the card is a mouse shortcut; the button below is the accessible control. */}
      <div onClick={() => setFlipped((v) => !v)} className="cursor-pointer">
        <TiltCard className={`aspect-[3/4.2] ${flipped ? 'is-flipped' : ''}`} faceClassName="group">
          <div className="flip-inner relative h-full">
            {cover ? (
              <>
                <CoverFace cover={cover} name={profile.name} />
                <IdentityFace profile={profile} className="flip-back" />
              </>
            ) : (
              <>
                <IdentityFace profile={profile} />
                <SkillsFace profile={profile} />
              </>
            )}
          </div>
        </TiltCard>
      </div>

      <div className="mt-7 flex justify-center">
        <button
          type="button"
          aria-pressed={flipped}
          onClick={() => setFlipped((v) => !v)}
          className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-6 text-sm font-semibold transition-colors hover:border-gold hover:text-gold active:border-gold-deep"
        >
          {flipped ? labels[1] : labels[0]}
        </button>
      </div>
    </div>
  )
}
