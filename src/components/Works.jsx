import { useEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import ProjectCover from "./ProjectCover.jsx";
import ProjectDialog from "./ProjectDialog.jsx";
import TiltCard from "./TiltCard.jsx";
import Scribble from "./Scribble.jsx";
import GoldSculpture from "./GoldSculpture.jsx";
import { isFilled } from "../lib/placeholder.js";

const GAP = 32;
const STACK_ROT = [-6, 4, -2.5, 7, -8, 2];

function cardSize(width) {
  if (width < 640) {
    const w = Math.min(width - 56, 320);
    return { w, h: Math.round(w * 1.3) };
  }
  const w = Math.min(280, Math.max(220, (width - GAP * 3) / 4));
  return { w, h: Math.round(w * 1.38) };
}

// Positions for every card in both states. Spread fans each row into a shallow arc.
function computeLayout(n, width, spread, peek) {
  const { w, h } = cardSize(width);
  if (!spread) {
    const x = (width - w) / 2;
    return {
      w,
      h,
      height: h + 70,
      items: Array.from({ length: n }, (_, i) => {
        const rot = STACK_ROT[i % STACK_ROT.length] * (peek ? 1.7 : 1);
        return {
          x: x + (peek ? (i - (n - 1) / 2) * 18 : i * 3),
          y: 20 + (peek ? -Math.abs(i - (n - 1) / 2) * 6 : i * 4),
          rot,
          z: n - i,
        };
      }),
    };
  }

  const cols = Math.max(1, Math.min(n, Math.floor((width + GAP) / (w + GAP))));
  const rows = Math.ceil(n / cols);
  const arc = cols > 1 ? 22 : 0;
  const items = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const inRow = Math.min(cols, n - row * cols);
    const rowW = inRow * w + (inRow - 1) * GAP;
    const c = col - (inRow - 1) / 2;
    return {
      x: (width - rowW) / 2 + col * (w + GAP),
      y: row * (h + GAP + arc) + c * c * (arc / 2),
      rot: cols > 1 ? c * 3.5 : 0,
      z: n - i,
    };
  });
  return { w, h, height: rows * (h + GAP + arc) + arc, items };
}

// Shared back of every card, like a deck lying face down: engraved rings around the same
// ringed-planet mark as the hero, with the owner's initials as corner indices.
function CardBack({ initials }) {
  return (
    <span className="flip-side flip-back absolute inset-0 overflow-hidden rounded-[1.25rem] border border-gold/40 bg-onyx">
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(231,184,101,0.16),transparent_65%)]" />
      <span className="absolute inset-3 rounded-[0.9rem] border border-gold/25" />
      <svg
        viewBox="0 0 200 200"
        className="absolute top-1/2 left-1/2 w-[78%] -translate-x-1/2 -translate-y-1/2 text-gold"
      >
        {[96, 84, 72, 60].map((r, i) => (
          <circle
            key={r}
            cx="100"
            cy="100"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.1 + i * 0.05}
            strokeWidth="0.6"
            strokeDasharray={i % 2 ? "1 3" : undefined}
          />
        ))}
        <circle
          cx="100"
          cy="100"
          r="26"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <ellipse
          cx="100"
          cy="100"
          rx="46"
          ry="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.8"
          transform="rotate(-18 100 100)"
        />
        <circle cx="111" cy="89" r="4.5" fill="currentColor" />
      </svg>
      <span className="absolute top-6 left-6 font-serif text-xl leading-none text-gold italic">
        {initials}
      </span>
      <span className="absolute right-6 bottom-6 rotate-180 font-serif text-xl leading-none text-gold italic">
        {initials}
      </span>
    </span>
  );
}

function ProjectCard({
  project,
  index,
  interactive,
  faceDown,
  flipDelay,
  initials,
  onOpen,
}) {
  const meta = [project.role, project.year].filter(isFilled);

  return (
    <TiltCard
      className={`h-full ${faceDown ? "is-flipped" : ""}`}
      faceClassName="group/card"
    >
      <div
        className="flip-inner relative h-full"
        style={{ transitionDelay: `${flipDelay}ms` }}
      >
        <button
          type="button"
          onClick={interactive ? onOpen : undefined}
          tabIndex={interactive ? 0 : -1}
          aria-hidden={!interactive}
          aria-haspopup="dialog"
          className="flip-side group relative flex h-full w-full flex-col overflow-hidden rounded-[1.25rem] border border-white/20 bg-graphite text-left transition-colors duration-300 hover:border-gold/70 focus-visible:border-gold"
        >
          <span className="relative block flex-[1.05] overflow-hidden">
            <ProjectCover
              project={project}
              index={index}
              showLabel={false}
              eager
              className="absolute inset-0 h-full object-cover object-top brightness-[0.82] transition-[filter,transform] duration-700 ease-lux group-hover:scale-[1.04] group-hover:brightness-100 group-focus-visible:brightness-100"
            />
            {/* Screenshot dissolves into the card body instead of ending on a hard edge. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-graphite to-transparent"
            />
            <span className="absolute top-3 left-3 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-obsidian/80 px-2 text-xs font-semibold text-gold tabular-nums backdrop-blur-sm">
              {String(index + 1).padStart(2, "0")}
            </span>
            {!isFilled(project.image) && (
              <span className="absolute top-4 right-4 text-xs text-ash">
                [Project image]
              </span>
            )}
          </span>

          {/* Reading order: what it's built with, what it is, what it does, then the way in. */}
          <span className="relative flex flex-1 flex-col gap-2 px-5 pt-1 pb-5">
            <span className="text-[0.8rem] text-gold">
              {project.stack.join(" · ")}
            </span>
            <span className="block text-[1.3rem] leading-[1.15] font-semibold tracking-[-0.015em] text-balance text-bone md:text-[1.4rem]">
              {isFilled(project.shortTitle) ? project.shortTitle : project.title}
            </span>
            {meta.length > 0 && (
              <span className="block text-sm text-ash">{meta.join(" · ")}</span>
            )}
            <span className="line-clamp-2 text-sm leading-relaxed text-ash">
              {project.summary}
            </span>
            <span className="mt-auto flex items-center gap-3 pt-3 text-sm font-medium text-bone">
              <span className="font-serif text-base text-gold italic">
                View details
              </span>
              <span
                aria-hidden="true"
                className="h-px flex-1 origin-left scale-x-50 bg-gold/50 transition-transform duration-500 ease-lux group-hover:scale-x-100 group-focus-visible:scale-x-100"
              />
            </span>
          </span>
        </button>
        <CardBack initials={initials} />
      </div>
    </TiltCard>
  );
}

export default function Works({ projects, ownerName = "", paused, reducedMotion }) {
  const initials = ownerName
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0].toUpperCase())
    .join("");
  const containerRef = useRef(null);
  const toggleRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [spread, setSpread] = useState(false);
  const [peek, setPeek] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = width
    ? computeLayout(projects.length, width, spread, peek && !spread)
    : null;

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative px-4 py-20 sm:px-8 md:py-28 lg:px-12"
    >
      <GoldSculpture
        shape="ring"
        paused={paused}
        reducedMotion={reducedMotion}
        className="absolute top-2 right-[26%] h-24 w-24 sm:right-[20%] sm:h-28 sm:w-28 md:top-14 md:right-[16%] md:h-44 md:w-44 lg:h-52 lg:w-52"
      />
      <div className="relative mx-auto max-w-[1280px]">
        <SectionHead
          index="01"
          id="work-title"
          title={
            <>
              <span className="font-serif text-gold italic">Selected</span>{" "}
              <span className="relative inline-block">
                <span className="wide font-extrabold tracking-[-0.03em] uppercase">
                  work
                </span>
                <Scribble className="-bottom-[0.12em] text-gold" />
              </span>
            </>
          }
          aside={
            projects.length > 0 ? `${projects.length} projects` : undefined
          }
        />

        {projects.length === 0 ? (
          <div className="border border-dashed border-white/15 px-6 py-16 text-center">
            <p className="wide mb-2 text-lg font-semibold">No projects yet</p>
            <p className="text-ash">
              Add projects in src/data/profile.js to show them here.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={containerRef}
              className="relative transition-[height] duration-[900ms] ease-lux"
              style={{ height: layout ? layout.height : 480 }}
              onPointerEnter={() => setPeek(true)}
              onPointerLeave={() => setPeek(false)}
            >
              {layout &&
                projects.map((project, i) => {
                  const p = layout.items[i];
                  return (
                    <div
                      key={project.id}
                      onClick={spread ? undefined : () => setSpread(true)}
                      className={`absolute top-0 left-0 transition-transform duration-[900ms] ease-lux ${
                        spread ? "" : "cursor-pointer"
                      }`}
                      style={{
                        width: layout.w,
                        height: layout.h,
                        zIndex: p.z,
                        transform: `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg)`,
                        transitionDelay: `${(spread ? i : projects.length - 1 - i) * 70}ms`,
                      }}
                    >
                      <ProjectCard
                        project={project}
                        index={i}
                        interactive={spread}
                        faceDown={!spread}
                        flipDelay={
                          spread ? 380 + i * 90 : (projects.length - 1 - i) * 40
                        }
                        initials={initials}
                        onOpen={() => setOpenIndex(i)}
                      />
                    </div>
                  );
                })}
            </div>

            <div className="mt-10 flex flex-col items-center gap-3 text-center">
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={spread}
                onClick={() => setSpread((v) => !v)}
                className="inline-flex min-h-12 items-center rounded-full border border-white/15 px-7 text-sm font-semibold transition-colors hover:border-gold hover:text-gold active:scale-95"
              >
                {spread
                  ? "Stack them back"
                  : `Deal ${projects.length} project cards`}
              </button>
              <p className="text-sm text-ash">
                {spread
                  ? "Click a card to see the project"
                  : "Click the deck to spread the cards"}
              </p>
            </div>
          </>
        )}
      </div>

      <ProjectDialog
        project={openIndex === null ? null : projects[openIndex]}
        index={openIndex ?? 0}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  );
}
