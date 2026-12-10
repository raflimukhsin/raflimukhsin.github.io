# Hero Obsidian Stone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hero's particle planet with a calm, polished obsidian stone with thin gold veins, add a quiet info row with a live WIB clock at the top of the hero, and show the About star on phones.

**Architecture:** One raymarched fragment shader (`obsidianShader.js`) drawn into a canvas that only covers the box around the stone. `ObsidianScene.jsx` keeps the existing `fitLayout` + `data-keepout` placement and positions that canvas from the fit. The hero gets a new top row; the old status/location line is removed.

**Tech Stack:** React 19, Vite 8, Tailwind 4, raw WebGL 1. No new dependencies. No unit test runner in the repo: verification is ESLint plus browser checks.

**Spec:** `docs/superpowers/specs/2026-12-11-hero-obsidian-stone-design.md`

## Global Constraints

- No new libraries (no three.js).
- Calm motion: about one turn per minute, no flashing, no thick glow.
- The stone never touches hero text at 1280×800 or 390×844.
- Pause motion stops rotation and sway; reduced motion = still stone, no intro animation.
- `onReady` still fires after the first drawn frame (or immediately when WebGL fails).
- DPR cap: 2, or 1.5 on coarse pointers.

## Review Focus

- WebGL unavailable → CSS fallback oval with one gold line, intro still ends.
- Resizing the window → stone refits and moves without touching text.
- Hidden tab / scrolled away → render loop stops.
- Very narrow phones (≤360px) → top info row wraps, nothing is cut off.
- Minute rollover → clock updates on the minute, with no drift.

---

### Task 1: Hero top info row with WIB clock

**Files:** Modify `src/components/Hero.jsx`

- [ ] Add `HeroClock()` rendering `<time dateTime="HH:mm">HH:mm WIB</time>` from `Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })`, rescheduled with `setTimeout` to the next minute boundary.
- [ ] Add the top row below the nav: hairline on top, `profile.status` left, `profile.location · <HeroClock/>` right, `data-keepout="box"`.
- [ ] Remove `StatusLine` and both of its usages (next to the role, and under the buttons).
- [ ] Verify: `npx eslint src` passes; at 390px and 1280px the row sits under the nav, and the clock matches Jakarta time.

### Task 2: Obsidian stone shader

**Files:** Rewrite `src/components/obsidianShader.js` (exports `VERTEX`, `FRAGMENT`)

- [ ] Fullscreen-triangle vertex shader (`attribute vec2 aPos`).
- [ ] Fragment uniforms: `uRes vec2`, `uTime float`, `uReveal float` (0→1), `uMouse vec2` (-1..1, hero space).
- [ ] Stone SDF: ellipsoid radii `(1.0, 0.72, 0.86)` plus small low-frequency displacement (amplitude ≤ 0.04). Rotation `t*0.1` around y, with small sways. Camera at z=4, focal 1.54, so the canvas half-size equals 1.3 units.
- [ ] Material: obsidian clear-coat mirror (F0 0.04), a very faint warm grazing sheen, and 2–3 tapered gold veins (metal F0 `(1.0,0.76,0.34)`). Studio env as in `GoldSculpture.jsx`, with the key light direction steered by `uMouse`.
- [ ] Reveal: body fades in from dark over `uReveal 0→0.6`; veins draw along +x with a soft front.
- [ ] Anti-aliased silhouette alpha; premultiplied output.

### Task 3: Stone scene

**Files:** Modify `src/components/ObsidianScene.jsx`

- [ ] `fitLayout(root)` measures the root element instead of the canvas. `data-keepout="box"` uses the element's bounding box. Remove the `SPHERE`/scale output; return `{ x, y, r }` in CSS px.
- [ ] Canvas: absolute, size `2.6r`, centred on `(x, y)`, with a CSS transform transition (none for reduced motion). Backing size = CSS size × DPR cap.
- [ ] Keep the reveal timing (2600 ms), pointer easing, pause/settle logic, IntersectionObserver, ResizeObserver (on root), fonts-ready remeasure, and `onReady` after the first frame.
- [ ] Fallback: dark oval with a sheen and one gold line. Softer bloom.
- [ ] Remove particle code (`buildParticles`, `mulberry32`).

### Task 4: About star on phones

**Files:** Modify `src/components/About.jsx:80-85`

- [ ] Star wrapper: `mt-10 flex justify-center lg:mt-14`. Sculpture: `h-32 w-32 lg:h-52 lg:w-52`. Update the comment.

### Task 5: Verify

- [ ] `npx eslint src` and `npm run build` pass.
- [ ] Browser checks at 1280×800 and 390×844: no overlap between the stone and any `[data-keepout]` rect, no console errors, Pause motion stops rotation, the About star and Work ring are visible on phones.
