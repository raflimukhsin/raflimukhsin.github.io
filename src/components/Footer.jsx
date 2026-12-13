export default function Footer({ name }) {
  return (
    <footer className="relative px-5 pb-8 sm:px-8 lg:px-20">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 border-t border-white/12 pt-6">
        <p className="label-caps">
          © {new Date().getFullYear()} {name}
        </p>
        <a href="#top" className="label-caps -mx-2 inline-flex min-h-11 items-center px-2 text-bone transition-colors hover:text-white">
          Back to top <span aria-hidden="true" className="ml-2">↑</span>
        </a>
      </div>
    </footer>
  )
}
