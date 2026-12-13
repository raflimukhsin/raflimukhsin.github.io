import { useEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import Ambient from "./Ambient.jsx";
import GoldStar from "./GoldStar.jsx";
import Orbits from "./Orbits.jsx";
import ProjectCover from "./ProjectCover.jsx";
import ProjectDialog from "./ProjectDialog.jsx";
import TiltCard from "./TiltCard.jsx";
import { isFilled } from "../lib/placeholder.js";

const GAP = 32;
const STACK_ROT = [-6, 4, -2.5, 7, -8, 2];

function cardSize(width) {
  if (width < 640) {
    const w = Math.min(width - 56, 320);
    return { w, h: Math.round(w * 1.3) };
  }
  const w = Math.min(340, Math.max(230, (width - GAP * 3) / 3.4));
  return { w, h: Math.round(w * 1.45) };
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

// Shared back of every card, like a deck lying face down: engraved rings around a gold ringed
// planet, with the owner's initials as corner indices.
function CardBack({ initials }) {
  return (
    <span className="flip-side flip-back absolute inset-0 overflow-hidden border border-gold/60 bg-onyx">
      <span className="absolute inset-[6%] border border-gold/30" />
      <svg viewBox="0 0 200 200" className="absolute top-1/2 left-1/2 w-[86%] -translate-x-1/2 -translate-y-1/2 text-white">
        <defs>
          <radialGradient id="card-planet" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#f6dca3" />
            <stop offset="55%" stopColor="#c9973f" />
            <stop offset="100%" stopColor="#6b4a17" />
          </radialGradient>
        </defs>
        {[92, 70, 48].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.6" />
        ))}
        <circle cx="100" cy="100" r="17" fill="url(#card-planet)" />
        <ellipse cx="100" cy="100" rx="33" ry="8" fill="none" stroke="#e7b865" strokeWidth="1.2" transform="rotate(-8 100 100)" />
      </svg>
      <span className="label-caps absolute top-[10%] left-[11%] tracking-[0.3em] text-gold">{initials}</span>
      <span className="label-caps absolute right-[11%] bottom-[10%] rotate-180 tracking-[0.3em] text-gold">{initials}</span>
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
  const meta = [project.year, project.role].filter(isFilled);

  return (
    <TiltCard
      radius="rounded-none"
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
          className="flip-side group relative flex h-full w-full flex-col overflow-hidden border border-white/15 bg-onyx text-left transition-colors duration-500 hover:border-gold/70 focus-visible:border-gold"
        >
          <span className="relative block h-[42%] shrink-0 overflow-hidden">
            <ProjectCover
              project={project}
              index={index}
              showLabel={false}
              eager
              className="absolute inset-0 h-full object-cover object-top brightness-[0.85] transition-[filter,transform] duration-1000 ease-glide group-hover:scale-[1.04] group-hover:brightness-100 group-focus-visible:brightness-100"
            />
            {/* Screenshot dissolves into the card body instead of ending on a hard edge. */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-onyx to-transparent" />
          </span>

          <span className="relative flex flex-1 flex-col px-[8%] pt-2 pb-[7%]">
            {meta.length > 0 && <span className="label-caps text-gold">{meta.join(' · ')}</span>}
            <span className="mt-2 block text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.1] font-extralight tracking-[-0.02em] text-balance text-bone">
              {isFilled(project.shortTitle) ? project.shortTitle : project.title}
            </span>
            <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-ash">{project.summary}</span>
            <span className="label-caps mt-4 flex flex-wrap gap-x-3 gap-y-1 text-bone/80">
              {project.stack.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </span>
            <span className="mt-auto pt-4">
              <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-bone/40 px-5 text-sm text-bone transition-colors duration-500 group-hover:border-gold group-hover:text-gold">
                View project <span aria-hidden="true">→</span>
              </span>
            </span>
          </span>
        </button>
        <CardBack initials={initials} />
      </div>
    </TiltCard>
  );
}

export default function Works({ projects, ownerName = "", paused = false, reducedMotion = false }) {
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
      className={`relative isolate overflow-x-clip px-5 py-24 sm:px-8 md:py-32 lg:px-20 ${paused ? "is-paused" : ""}`}
    >
      <Ambient
        animated={!paused && !reducedMotion}
        pools={[
          ["bg-green-deep", "-12%", "38%", "46%"],
          ["bg-gold/30", "30%", "48%", "40%"],
          ["bg-oxblood", "70%", "30%", "40%"],
        ]}
      />
      {/* Orbits ringed around the deck, and the guiding star beside the title. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <Orbits
          className="absolute top-[62%] left-1/2 h-[min(150vw,1000px)] w-[min(150vw,1000px)] -translate-x-1/2 -translate-y-1/2 text-gold opacity-70"
          rings={[0.42, 0.7, 1]}
          dashed={[1]}
        />
      </div>
      <GoldStar className="absolute top-[9%] right-[8%] h-28 w-28 md:top-[12%] md:right-[12%] md:h-40 md:w-40" />
      <div className="relative mx-auto max-w-[1280px]">
        <SectionHead
          index="01"
          label="Selected work"
          id="work-title"
          title="Selected work"
          aside={projects.length > 0 ? `${projects.length} projects` : undefined}
          className="mb-14 md:mb-20"
        />

        {projects.length === 0 ? (
          <div className="border border-dashed border-white/15 px-6 py-16 text-center">
            <p className="mb-2 text-lg font-light">No projects yet</p>
            <p className="text-ash">
              Add projects in src/data/profile.js to show them here.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={containerRef}
              className="relative transition-[height] duration-[1100ms] ease-glide"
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
                      className={`absolute top-0 left-0 transition-transform duration-[1100ms] ease-glide ${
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
                className="inline-flex min-h-12 items-center rounded-full border border-bone/40 px-8 text-sm font-medium text-bone transition-colors duration-500 hover:border-gold hover:text-gold active:scale-95"
              >
                {spread
                  ? "Stack them back"
                  : `Deal ${projects.length} project cards`}
              </button>
              <p className="text-sm text-dim">
                {spread
                  ? "Click a card to turn it over."
                  : "Click the deck to deal the cards."}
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
