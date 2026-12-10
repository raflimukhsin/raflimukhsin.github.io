import { useInView } from '../hooks/useInView.js'

// Recurring motif: index number, gold hairline drawing in, then the title lifting out of a mask.
export default function SectionHead({ index, title, id, aside }) {
  const ref = useInView()
  return (
    <div ref={ref} className="mb-10 md:mb-14">
      <div className="mb-6 flex items-center gap-4 text-sm text-ash">
        <span className="text-gold tabular-nums">{index}</span>
        <span aria-hidden="true" className="hairline h-px flex-1 bg-gradient-to-r from-gold/60 to-white/5" />
        {aside && <span className="tabular-nums">{aside}</span>}
      </div>
      <h2 id={id} className="overflow-hidden">
        <span className="reveal-mask block text-[clamp(2.25rem,5.5vw,5rem)] leading-[0.95]">
          {title}
        </span>
      </h2>
    </div>
  )
}
