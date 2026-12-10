// Hand-drawn gold underline that draws itself when its parent section enters view.
// A human gesture against the machined type, borrowed in spirit from editorial markup.
export default function Scribble({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      className={`scribble pointer-events-none absolute left-0 h-[0.28em] w-full ${className}`}
      fill="none"
    >
      <path
        d="M3 15 C 60 6, 120 5, 180 9 S 270 16, 297 8 M 40 20 C 110 14, 190 13, 262 17"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        pathLength="1"
      />
    </svg>
  )
}
