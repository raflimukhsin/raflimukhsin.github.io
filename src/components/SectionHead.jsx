import { useInView } from '../hooks/useInView.js'

// Recurring motif: a hairline drawing in, the running label "(01)  SELECTED WORK", then the
// giant light title lifting out of a mask. With title={null} only the label row shows and the
// heading is kept for screen readers.
export default function SectionHead({ index, label, title, id, aside, tone = 'light', className = '' }) {
  const ref = useInView()
  const dark = tone === 'dark'
  const rule = dark ? 'bg-obsidian/25' : 'bg-white/12'
  const caps = dark ? 'text-obsidian/70' : ''

  return (
    <div ref={ref} className={className}>
      <span aria-hidden="true" className={`hairline block h-px w-full ${rule}`} />
      <div className="mt-5 flex items-baseline justify-between gap-6">
        <p className={`label-caps ${caps}`}>
          <span className="tabular-nums">({index})</span>
          <span className="ml-3">{label}</span>
        </p>
        {aside && <p className={`label-caps tabular-nums ${caps}`}>{aside}</p>}
      </div>
      {title === null ? (
        <h2 id={id} className="sr-only">
          {label}
        </h2>
      ) : (
        <h2 id={id} className="mt-8 overflow-hidden pb-[0.12em] md:mt-10">
          <span
            className={`reveal-mask block text-[clamp(3rem,10.4vw,9.5rem)] leading-[0.95] font-extralight tracking-[-0.04em] [word-spacing:0.08em] ${dark ? 'text-obsidian' : 'text-bone'}`}
          >
            {title}
          </span>
        </h2>
      )}
    </div>
  )
}
