// A slow river of the owner's real skills between chapters: solid and gold-outlined words
// alternate, so the band reads as texture at a glance and as information up close.
export default function SkillBand({ skills, paused }) {
  return (
    <section aria-label="Skills" className="relative overflow-hidden py-10 md:py-16">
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
            {skills.map((skill, i) => (
              <span
                key={`${copy}-${i}`}
                className={`px-[0.3em] text-[clamp(3.5rem,7.6vw,7rem)] leading-[1.1] font-extralight tracking-[-0.03em] whitespace-nowrap ${
                  i % 2 ? 'skill-outline' : 'text-bone'
                }`}
              >
                {skill}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
