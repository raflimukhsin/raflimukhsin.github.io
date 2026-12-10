/**
 * Card shell: a gold ghost outline sits behind, and the face lifts away from it on hover or focus,
 * while a band of light sweeps once across the surface. Nothing follows the pointer.
 */
export default function TiltCard({ className = '', faceClassName = '', radius = 'rounded-[1.25rem]', children }) {
  return (
    <div className={`tilt relative ${className}`}>
      <span aria-hidden="true" className={`tilt-ghost absolute inset-0 border border-gold/40 ${radius}`} />
      <div className={`tilt-face relative h-full ${faceClassName}`}>
        {children}
        <span aria-hidden="true" className={`tilt-sheen pointer-events-none absolute inset-0 overflow-hidden ${radius}`} />
      </div>
    </div>
  )
}
