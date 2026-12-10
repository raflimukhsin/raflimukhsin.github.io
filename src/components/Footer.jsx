export default function Footer({ name }) {
  return (
    <footer className="relative px-4 py-8 sm:px-8 lg:px-12">
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent sm:inset-x-8 lg:inset-x-12"
      />
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 text-sm text-ash sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        <p>Built with React and WebGL</p>
        <a
          href="#top"
          className="-mx-2 inline-flex min-h-11 items-center self-start px-2 text-bone transition-colors hover:text-gold sm:self-auto"
        >
          Back to top
        </a>
      </div>
    </footer>
  )
}
