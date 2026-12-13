import { useEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import Ambient from "./Ambient.jsx";
import GoldSculpture from "./GoldSculpture.jsx";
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

// Line icons that say at a glance what each project is.
const ICONS = {
  people: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2" />
      <circle cx="17" cy="9.5" r="2.4" />
      <path d="M16.2 14.2c2.4.2 4.2 1.8 4.8 4.8" />
    </>
  ),
  checklist: (
    <>
      <path d="M4 6.5l1.6 1.6L8.5 5" />
      <path d="M4 12.5l1.6 1.6L8.5 11" />
      <path d="M4 18.5l1.6 1.6L8.5 17" />
      <path d="M11.5 7h8.5M11.5 13h8.5M11.5 19h6" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-1 1.4-2.1-.6-1.2.1-2.4 1.5-2.4h1.9a3.7 3.7 0 0 0 3.7-3.7C20.5 7.3 16.7 3.5 12 3.5Z" />
      <circle cx="7.8" cy="11" r="1.1" />
      <circle cx="10.5" cy="7.3" r="1.1" />
      <circle cx="15" cy="7.6" r="1.1" />
    </>
  ),
};

function ProjectIcon({ name, className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {ICONS[name] ?? ICONS.checklist}
    </svg>
  );
}

// Shared back of every card, like a deck lying face down: an arched window of engraved rings
// around a gold ringed planet, with the owner's initials as corner indices.
function CardBack({ initials }) {
  return (
    <span aria-hidden="true" className="flip-side flip-back absolute inset-0 overflow-hidden rounded-[22px] border border-gold/55 bg-[radial-gradient(120%_80%_at_50%_0%,#1a1710_0%,#0b0b0e_60%)]">
      <span className="absolute inset-[4.5%] rounded-[16px] border border-gold/25" />
      <span className="absolute inset-x-[16%] top-[15%] bottom-[15%] rounded-t-full rounded-b-[14px] border border-gold/35 bg-[radial-gradient(circle_at_50%_45%,rgba(231,184,101,0.12),transparent_70%)]" />
      <svg viewBox="0 0 200 200" className="absolute top-[52%] left-1/2 w-[62%] -translate-x-1/2 -translate-y-1/2 text-white">
        <defs>
          <radialGradient id="card-planet" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#f6dca3" />
            <stop offset="55%" stopColor="#c9973f" />
            <stop offset="100%" stopColor="#6b4a17" />
          </radialGradient>
        </defs>
        {[92, 70, 48].map((r, i) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray={i === 1 ? "1.5 4" : undefined} />
        ))}
        <circle cx="100" cy="100" r="19" fill="url(#card-planet)" />
        <ellipse cx="100" cy="100" rx="36" ry="8.5" fill="none" stroke="#e7b865" strokeWidth="1.2" transform="rotate(-8 100 100)" />
      </svg>
      <span className="label-caps absolute top-[8%] left-[9%] text-[0.65rem] tracking-[0.3em] text-gold">{initials}</span>
      <span className="label-caps absolute right-[9%] bottom-[8%] rotate-180 text-[0.65rem] tracking-[0.3em] text-gold">{initials}</span>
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
      radius="rounded-[22px]"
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
          className="flip-side group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[linear-gradient(165deg,#17161a_0%,#0b0b0e_70%)] p-[3.5%] text-left transition-colors duration-500 hover:border-gold/70 focus-visible:border-gold"
        >
          <span className="relative block h-[43%] shrink-0 overflow-hidden rounded-[16px] border border-white/8">
            <ProjectCover
              project={project}
              index={index}
              showLabel={false}
              eager
              className="absolute inset-0 h-full object-cover object-top brightness-[0.85] transition-[filter,transform] duration-1000 ease-glide group-hover:scale-[1.04] group-hover:brightness-100 group-focus-visible:brightness-100"
            />
            {/* Screenshot dissolves into the card body instead of ending on a hard edge. */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#111114] to-transparent" />
            <span className="absolute top-3 left-3 grid h-10 w-10 place-items-center rounded-full border border-gold/45 bg-obsidian/70 text-gold backdrop-blur-sm">
              <ProjectIcon name={project.icon} className="h-5 w-5" />
            </span>
            <span className="label-caps absolute top-4 right-4 rounded-full bg-obsidian/60 px-2.5 py-1 text-[0.65rem] text-bone tabular-nums backdrop-blur-sm">
              {String(index + 1).padStart(2, "0")}
            </span>
          </span>

          <span className="relative flex flex-1 flex-col px-[5%] pt-4 pb-[4%]">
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
      <GoldSculpture
        shape="ring"
        paused={paused}
        reducedMotion={reducedMotion}
        className="absolute top-[7%] right-[6%] h-28 w-28 md:top-[10%] md:right-[11%] md:h-44 md:w-44"
      />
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
                  ? "Click a card to read about the project."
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
