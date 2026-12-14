import { useEffect, useRef } from 'react'
import ProjectCover from './ProjectCover.jsx'
import { isFilled } from '../lib/placeholder.js'
import { startScroll, stopScroll } from '../hooks/useSmoothScroll.js'

export default function ProjectDialog({ project, index, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (project && !dialog.open) {
      dialog.showModal()
      stopScroll()
    }
    if (!project && dialog.open) dialog.close()
    if (!project) startScroll()
  }, [project])

  const meta = project ? [String(index + 1).padStart(2, '0'), project.year].filter(isFilled) : []

  return (
    <dialog data-lenis-prevent
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      aria-labelledby="dialog-title"
      className="project-dialog m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto border border-white/12 bg-onyx p-0 text-bone backdrop:bg-obsidian/75 backdrop:backdrop-blur-md"
    >
      {project && (
        <article>
          <ProjectCover
            sizes="(min-width: 768px) 672px, 100vw"
            project={project}
            index={index}
            eager
            className={
              isFilled(project.image)
                ? 'h-[min(24svh,200px)] object-top md:h-[min(34svh,280px)]'
                : 'aspect-[16/10] max-h-[min(24svh,200px)] md:max-h-[min(34svh,280px)]'
            }
          />
          <div className="p-5 md:p-8">
            <div className="mb-5 flex items-start justify-between gap-6">
              <div>
                <p className="label-caps mb-3 text-gold tabular-nums">{meta.join(' · ')}</p>
                <h3 id="dialog-title" className="text-2xl leading-tight font-extralight tracking-[-0.02em] text-balance md:text-[2.25rem]">
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="-mt-1 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white/70 hover:text-white active:scale-95"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
            </div>

            <dl className="mb-5 grid gap-4 border-y border-white/10 py-4 text-sm sm:grid-cols-2">
              {isFilled(project.role) && (
                <div>
                  <dt className="mb-1 text-ash">Role</dt>
                  <dd>{project.role}</dd>
                </div>
              )}
              <div>
                <dt className="mb-1 text-ash">Built with</dt>
                <dd className="flex flex-wrap gap-2">
                  {project.stack.map((tech, i) => (
                    <span key={i} className="rounded-full border border-white/15 px-2.5 py-0.5">
                      {tech}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <p className="mb-6 text-[0.95rem] leading-relaxed text-ash">{project.summary}</p>

            {isFilled(project.url) ? (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center rounded-full bg-bone px-8 text-sm font-medium text-obsidian transition-colors duration-500 hover:bg-white active:scale-95"
              >
                {project.url.includes('github.com') ? 'View on GitHub' : 'Open project'}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <p className="text-sm text-dim">No public link for this project yet.</p>
            )}
          </div>
        </article>
      )}
    </dialog>
  )
}
