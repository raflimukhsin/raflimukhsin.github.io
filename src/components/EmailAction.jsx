import { isFilled } from '../lib/placeholder.js'

// A real mailto link once the email is filled in; until then, an honest disabled state.
export default function EmailAction({ email, className, children }) {
  if (isFilled(email)) {
    return (
      <a href={`mailto:${email}`} className={className}>
        {children}
      </a>
    )
  }
  return (
    <span
      role="link"
      aria-disabled="true"
      title="Add your email in src/data/profile.js"
      className={`${className} opacity-60`}
    >
      {children}
      <span className="sr-only"> (email not set yet)</span>
    </span>
  )
}
