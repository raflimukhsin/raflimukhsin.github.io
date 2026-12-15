import { memo, useEffect, useRef, useState } from "react";
import SectionHead from "./SectionHead.jsx";
import Ambient from "./Ambient.jsx";
import Orbits from "./Orbits.jsx";
import ProjectCover from "./ProjectCover.jsx";
import ProjectDialog from "./ProjectDialog.jsx";
import TiltCard from "./TiltCard.jsx";
import { isFilled } from "../lib/placeholder.js";

const GAP = 32;
const STACK_ROT = [-6, 4, -2.5, 7, -8, 2];
// Phones: the closed deck is drawn smaller, and the dealt cards sit side by side to swipe through.
const PHONE = 640;
const PHONE_DECK_SCALE = 0.72;
const PHONE_GAP = 14;
const SWIPE = 40;
// A quick flick turns the page even when it is shorter than SWIPE (px per ms).
const FLICK = 0.35;

function cardSize(width) {
  if (width < 640) {
    const w = Math.min(width - 56, 320);
    return { w, h: Math.round(w * (w < 245 ? 1.9 : 1.55)) };
  }
  const w = Math.min(340, Math.max(230, (width - GAP * 3) / 3.4));
  // Narrow cards wrap their text onto more lines, so they get taller.
  return { w, h: Math.round(w * (w < 270 ? 1.9 : 1.55)) };
}

// Positions for every card in both states. Spread fans each row into a shallow arc; on phones
// it lines the cards up in a row with `active` in the middle and its neighbours peeking in.
function computeLayout(n, width, spread, peek, active) {
  const { w, h } = cardSize(width);
  const phone = width < PHONE;
  if (!spread) {
    const x = (width - w) / 2;
    const s = phone ? PHONE_DECK_SCALE : 1;
    // Scaling is about the card's centre, so lift it by the space the scale frees at the top.
    const top = 20 - (h * (1 - s)) / 2;
    return {
      w,
      h,
      height: h * s + 70,
      items: Array.from({ length: n }, (_, i) => {
        const rot = STACK_ROT[i % STACK_ROT.length] * (peek ? 1.7 : 1);
        return {
          x: x + (peek ? (i - (n - 1) / 2) * 18 : i * 3),
          y: top + (peek ? -Math.abs(i - (n - 1) / 2) * 6 : i * 4),
          rot,
          s,
          z: n - i,
        };
      }),
    };
  }

  if (phone) {
    const x = (width - w) / 2;
    return {
      w,
      h,
      height: h + 10,
      items: Array.from({ length: n }, (_, i) => ({
        // Fixed places in a row; the track they sit on slides to bring one to the middle.
        x: x + i * (w + PHONE_GAP),
        y: 0,
        rot: 0,
        s: i === active ? 1 : 0.92,
        z: i === active ? n + 1 : n - Math.abs(i - active),
      })),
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
      s: 1,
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

// Shared back of every card, like a deck lying face down: an arched window onto the liquid
// light, moving slowly on hover, with the project's icon floating in a glass circle.
function CardBack({ icon }) {
  return (
    <span aria-hidden="true" className="flip-side flip-back absolute inset-0 overflow-hidden rounded-[22px] border border-gold/45 bg-[linear-gradient(165deg,var(--color-graphite)_0%,var(--color-onyx)_70%)]">
      <span className="absolute inset-[4.5%] rounded-[16px] border border-gold/20" />
      <span className="card-window absolute inset-x-[14%] top-[13%] bottom-[17%] overflow-hidden rounded-t-full rounded-b-[14px] border border-gold/40">
        <span className="card-liquid absolute inset-[-25%]" />
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_34%_18%,rgba(255,250,235,0.35),transparent_28%),linear-gradient(180deg,transparent_55%,rgba(0,0,0,0.55))]" />
        <span className="absolute top-[48%] left-1/2 grid aspect-square w-[42%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/40 text-bone shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_12px_30px_rgba(0,0,0,0.35)]">
          <ProjectIcon name={icon} className="h-[46%] w-[46%]" />
        </span>
      </span>
      <span className="label-caps absolute inset-x-0 bottom-[7.5%] text-center text-[0.68rem] tracking-[0.4em] lg:text-[0.6rem] text-gold/80">Portfolio</span>
    </span>
  );
}

const ProjectCard = memo(function ProjectCard({
  project,
  index,
  interactive,
  faceDown,
  flipDelay,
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
          onClick={interactive ? () => onOpen(index) : undefined}
          tabIndex={interactive ? 0 : -1}
          aria-hidden={!interactive}
          aria-haspopup="dialog"
          className="flip-side group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[linear-gradient(165deg,var(--color-graphite)_0%,var(--color-onyx)_70%)] p-[3.5%] text-left transition-colors duration-500 hover:border-white/70 focus-visible:border-white/80"
        >
          {/* The screenshot takes whatever height the text leaves, so the button is never cut off. */}
          <span className="relative block min-h-[30%] flex-1 basis-0 overflow-hidden rounded-[16px] border border-white/8">
            <ProjectCover
              project={project}
              index={index}
              showLabel={false}
              eager
              className="card-shot absolute inset-0 h-full object-cover object-top brightness-[0.85] transition-[filter,transform] duration-1000 ease-glide group-hover:scale-[1.04] group-hover:brightness-100 group-focus-visible:brightness-100"
            />
            {/* Screenshot dissolves into the card body instead of ending on a hard edge. */}
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-graphite to-transparent" />
            <span className="absolute top-3 left-3 grid h-10 w-10 place-items-center rounded-full border border-gold/45 bg-obsidian/80 text-gold">
              <ProjectIcon name={project.icon} className="h-5 w-5" />
            </span>
            <span className="label-caps absolute top-4 right-4 rounded-full bg-obsidian/75 px-2.5 py-1 text-[0.72rem] text-bone lg:text-[0.65rem] tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
          </span>

          <span className="relative flex shrink-0 flex-col px-[5%] pt-4 pb-[4%]">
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
            <span className="pt-5">
              <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-bone/40 px-5 text-sm text-bone transition-colors duration-500 group-hover:border-white/70 group-hover:text-white">
                View project <span aria-hidden="true">→</span>
              </span>
            </span>
          </span>
        </button>
        <CardBack icon={project.icon} />
      </div>
    </TiltCard>
  );
});

export default function Works({ projects, paused = false, reducedMotion = false }) {
  const containerRef = useRef(null);
  const toggleRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [spread, setSpread] = useState(false);
  const [peek, setPeek] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);
  const [active, setActive] = useState(0);
  const [touch, setTouch] = useState(false);
  const trackRef = useRef(null);
  const swipeRef = useRef({ id: null, x: 0, y: 0, t: 0, dx: 0, dragging: false, moved: false });

  useEffect(() => {
    const mq = window.matchMedia("(hover: none)");
    const sync = () => setTouch(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On wide screens there is room for all the cards, so the deck deals itself once the section
  // comes into view and the projects are on show without a click. It does this only once: after
  // that the button is in charge, so a reader who stacks the cards back keeps them stacked.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !window.matchMedia("(min-width: 1024px)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setSpread(true);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const layout = width
    ? computeLayout(projects.length, width, spread, peek && !spread, active)
    : null;
  const carousel = spread && width > 0 && width < PHONE;
  const go = (i) => setActive(Math.max(0, Math.min(projects.length - 1, i)));

  const trackX = (i) => (carousel ? -i * (layout.w + PHONE_GAP) : 0);

  // The row follows the finger. Each move writes one transform straight to the track, so React
  // renders only once, on release. Vertical drags stay page scrolls (touch-action: pan-y).
  const onPointerDown = (e) => {
    if (!carousel || !e.isPrimary) return;
    swipeRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dragging: false, moved: false };
  };
  const onPointerMove = (e) => {
    const s = swipeRef.current;
    if (!carousel || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (!s.dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
      s.dragging = true;
      s.moved = true;
      trackRef.current.style.transition = "none";
    }
    s.dx = dx;
    // Past the first or last card the row gives only a little.
    const atEnd = (active === 0 && dx > 0) || (active === projects.length - 1 && dx < 0);
    trackRef.current.style.transform = `translate3d(${trackX(active) + (atEnd ? dx * 0.25 : dx)}px, 0, 0)`;
  };
  const endSwipe = (e) => {
    const s = swipeRef.current;
    if (s.id !== e.pointerId) return;
    s.id = null;
    if (!s.dragging) return;
    s.dragging = false;
    const speed = Math.abs(s.dx) / Math.max(1, e.timeStamp - s.t);
    const turn = e.type !== "pointercancel" && (Math.abs(s.dx) > SWIPE || speed > FLICK);
    const next = turn ? Math.max(0, Math.min(projects.length - 1, active + (s.dx < 0 ? 1 : -1))) : active;
    trackRef.current.style.transition = "";
    trackRef.current.style.transform = `translate3d(${trackX(next)}px, 0, 0)`;
    setActive(next);
    // The click that can follow a drag is swallowed below; later clicks are real ones.
    setTimeout(() => {
      s.moved = false;
    }, 60);
  };

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className={`relative isolate overflow-x-clip px-5 pt-12 pb-24 sm:px-8 md:py-32 lg:px-20 ${paused ? "is-paused" : ""}`}
    >
      <Ambient
        animated={!paused && !reducedMotion}
        pools={[
          ["bg-green-deep", "-12%", "38%", "46%"],
          ["bg-gold/30", "30%", "48%", "40%"],
          ["bg-oxblood", "70%", "30%", "40%"],
        ]}
      />
      {/* Orbits ringed around the deck. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <Orbits
          className="absolute top-[62%] left-1/2 h-[min(150vw,1000px)] w-[min(150vw,1000px)] -translate-x-1/2 -translate-y-1/2 text-gold opacity-70"
          rings={[0.42, 0.7, 1]}
          dashed={[1]}
        />
      </div>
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
              // The height only glides on larger screens: animating it relays out the whole page below
              // on every frame, which stutters on phones.
              className={`relative sm:transition-[height] sm:duration-[1100ms] sm:ease-glide ${carousel ? "touch-pan-y" : ""}`}
              style={{ height: layout ? layout.height : 480 }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(true)}
              onPointerLeave={(e) => {
                setPeek(false);
                endSwipe(e);
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endSwipe}
              onPointerCancel={endSwipe}
            >
              <div
                ref={trackRef}
                className="absolute inset-0 transition-transform duration-[480ms] ease-lux"
                style={{ transform: `translate3d(${layout ? trackX(active) : 0}px, 0, 0)` }}
              >
              {layout &&
                projects.map((project, i) => {
                  const p = layout.items[i];
                  return (
                    <div
                      key={project.id}
                      onClick={spread ? undefined : () => setSpread(true)}
                      // In the phone carousel a swipe is not a tap, and tapping a side card
                      // brings it to the middle instead of opening it.
                      onClickCapture={(e) => {
                        if (!carousel) return;
                        if (swipeRef.current.moved || i !== active) {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!swipeRef.current.moved) go(i);
                        }
                      }}
                      onFocus={carousel ? (e) => e.target.matches(":focus-visible") && go(i) : undefined}
                      className={`absolute top-0 left-0 transition-transform duration-[1100ms] ease-glide ${
                        spread ? "" : "cursor-pointer"
                      }`}
                      style={{
                        width: layout.w,
                        height: layout.h,
                        zIndex: p.z,
                        willChange: "transform",
                        transform: `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.rot}deg) scale(${p.s})`,
                        // Carousel moves are immediate; dealing and stacking ripple card by card.
                        transitionDelay: carousel ? "0ms" : `${(spread ? i : projects.length - 1 - i) * 70}ms`,
                        transitionDuration: carousel ? "480ms" : undefined,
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
                        onOpen={setOpenIndex}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center gap-3 text-center">
              {carousel && (
                <div className="mb-2 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => go(active - 1)}
                    disabled={active === 0}
                    aria-label="Previous project"
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-bone transition-opacity disabled:opacity-30"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <div className="relative flex items-center" aria-live="polite">
                    <span className="sr-only">
                      Project {active + 1} of {projects.length}
                    </span>
                    {projects.map((p) => (
                      <span
                        key={p.id}
                        aria-hidden="true"
                        className="grid h-1.5 w-7 place-items-center"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                      </span>
                    ))}
                    {/* One pill slides over the dots, so nothing changes size while the cards move. */}
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0.5 h-1.5 w-6 rounded-full bg-gold transition-transform duration-[480ms] ease-lux"
                      style={{ transform: `translate3d(${active * 28}px, 0, 0)` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => go(active + 1)}
                    disabled={active === projects.length - 1}
                    aria-label="Next project"
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-bone transition-opacity disabled:opacity-30"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
              <button
                ref={toggleRef}
                type="button"
                aria-expanded={spread}
                onClick={() => {
                  setSpread((v) => !v);
                  setActive(0);
                }}
                className="inline-flex min-h-12 items-center rounded-full border border-bone/40 px-8 text-sm font-medium text-bone transition-colors duration-500 hover:border-white/70 hover:text-white active:scale-95"
              >
                {spread
                  ? "Stack them back"
                  : `Deal ${projects.length} project cards`}
              </button>
              <p className="text-sm text-dim">
                {spread
                  ? carousel
                    ? "Swipe to browse, tap a card to read about the project."
                    : `${touch ? "Tap" : "Click"} a card to read about the project.`
                  : `${touch ? "Tap" : "Click"} the deck to deal the cards.`}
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
