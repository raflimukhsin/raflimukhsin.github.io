// A slow river of the owner's real skills between chapters: outlined and solid words alternate,
// so the band reads as texture at a glance and as information up close.
export default function SkillBand({ skills, paused }) {
  const row = [...skills, ...skills]

  return (
    <section aria-label="Skills" className="relative overflow-hidden border-y border-white/10 py-6 md:py-8">
      <ul className="sr-only">
        {skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="skill-band flex w-max items-center hover:[animation-play-state:paused]"
        style={{ animationPlayState: paused ? 'paused' : undefined }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center">
            {row.map((skill, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span
                  className={`wide px-6 text-[clamp(1.6rem,3.6vw,3.25rem)] leading-none font-extrabold whitespace-nowrap uppercase md:px-10 ${
                    i % 2 ? 'text-bone' : 'skill-outline'
                  }`}
                >
                  {skill}
                </span>
                <span className="h-3 w-3 shrink-0 rotate-45 bg-gold md:h-4 md:w-4" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
