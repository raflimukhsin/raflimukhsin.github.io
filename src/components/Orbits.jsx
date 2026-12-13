// Thin concentric orbit lines, drawn from the centre of their box. `rings` are radii as a
// fraction of half the box (1 touches the edge). Colour comes from the text colour.
export default function Orbits({ rings = [0.34, 0.67, 1], className = '', dashed = [] }) {
  return (
    <svg aria-hidden="true" viewBox="-101 -101 202 202" className={`pointer-events-none ${className}`} fill="none">
      {rings.map((r, i) => (
        <circle
          key={r}
          r={r * 100}
          stroke="currentColor"
          strokeOpacity={0.15 + i * 0.05}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeDasharray={dashed.includes(i) ? '2 6' : undefined}
        />
      ))}
    </svg>
  )
}
