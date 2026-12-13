// Quiet pools of the hero's liquid light behind a section. `pools` places each colour as
// [colour class, left, top, width] in percentages of the section box.
export default function Ambient({ pools, animated = true, className = '' }) {
  return (
    <div aria-hidden="true" className={`ambient liquid-fallback pointer-events-none absolute inset-0 -z-10 overflow-hidden ${animated ? 'is-animated' : ''} ${className}`}>
      {pools.map(([colour, left, top, width], i) => (
        <span key={i} className={`liquid-blob ${colour}`} style={{ left, top, width, aspectRatio: '1.2 / 1' }} />
      ))}
    </div>
  )
}
