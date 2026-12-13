# Portfolio Redesign (monopo dark + mystery cards) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every section of the one-page portfolio in the dark monopo style from the FigCraft mockup, keeping the old site's mystery cards, intro seam, gold band, skill river, scribbles and lit About text, with a WebGL liquid-light hero and Lenis smooth scrolling.

**Architecture:** Same React 19 + Tailwind 4 single page. A new `LiquidLight` WebGL component replaces `ObsidianScene` as the hero backdrop; a `useSmoothScroll` hook owns Lenis for the whole page. Sections keep their files and data flow (`App.jsx` → section components → `src/data/profile.js`); shared look lives in `index.css` tokens plus two small shared components (`SectionHead`, `Orbits`).

**Tech Stack:** React 19, Vite 8, Tailwind 4, raw WebGL 1, `lenis` (new, only new runtime dependency). No unit test runner in the repo: verification is ESLint, `vite build`, and browser checks in the built-in browser at 1440×900 and 390×844 against the mockup.

**Spec:** `docs/superpowers/specs/2026-12-13-portfolio-redesign-design.md`

## Global Constraints

- Mockup: `D:\dev\figcraft-agent\portfolio-redesign.figcraft`, frames `0 · Intro (loading)`, `1 · Hero` … `6 · Contact + Footer`; export a frame with the FigCraft `screenshot` tool to compare.
- Fonts: Plus Jakarta Sans (wght 200..800) + Instrument Serif (ital 0;1), Google Fonts `<link>` in `index.html`; Archivo removed.
- Colours: `#000000` page, bone `#ece7dd`, ash `#9a958c`, dim `#7d7972`, gold `#e7b865`, gold-deep `#b8873a`, oxblood `#5a1418`, green `#12382c`, onyx `#0e0e12`. Gold is the only UI accent.
- Corners: cards and images 0 radius; buttons and tags full pill (`rounded-full`).
- Easing token `--ease-glide: cubic-bezier(0.19, 1, 0.22, 1)`, durations 0.8–1.25 s.
- Copy: exactly the texts in the spec's "Isi teks (final)"; no technical jargon in sentences.
- `GoldSculpture` only in Hero (star) and gold band (planet, dark). Nowhere else.
- No three.js. Only new dependency: `lenis`.
- Every task ends with `npm run lint` and `npm run build` passing, then a commit on branch `redesign/monopo-dark`. Never push to `main` (it deploys).

## Review Focus

- WebGL unavailable or context lost → CSS gradient fallback shows, intro still ends (`onReady` fires). Pinned in Task 3.
- Anchor links, skip link and "Back to top" with Lenis → scroll to target and move focus; dialog and mobile menu stop Lenis while open. Pinned in Task 2 and Task 8.
- `prefers-reduced-motion: reduce` → no Lenis, no entrance animation, liquid light still, About fully lit. Pinned in Task 2, 3, 7.
- 360 px wide phone → hero name, email and skill words never overflow horizontally (`document.documentElement.scrollWidth === innerWidth`). Pinned in Task 9.
- Hero portrait fails to load → hero text and buttons stay in place and readable. Pinned in Task 4.

---

### Task 1: Baseline, assets, fonts, tokens, copy

**Files:**
- Create: `docs/superpowers/plans/2026-12-13-baseline.md` (Lighthouse numbers of the current site)
- Create: `public/profile/rafli-hero.webp`, `public/profile/rafli.webp`
- Modify: `index.html`, `src/index.css`, `src/data/profile.js`

**Interfaces:**
- Produces: Tailwind colours `black`, `oxblood`, `green-deep`, existing `bone/ash/dim/gold/gold-deep/onyx`; `--font-sans: "Plus Jakarta Sans"`, `--font-serif: "Instrument Serif"`; `--ease-glide`; utility class `label-caps` (12px, uppercase, tracking 0.12em, text-ash).
- Produces in `profile.js`: `profile.heroLine`, `profile.intro`, `profile.about`, `profile.education` (`'Information Systems, Universitas Ahmad Dahlan'`), `profile.educationShort` (`'Information Systems, UAD'`), `profile.workArea` (`'Websites & web apps'`), `profile.mainTools` (`'Laravel · React'`), `profile.portrait` (`'/profile/rafli-hero.webp'`), `profile.photo` (`'/profile/rafli.webp'`), `profile.cta = { heading, body, button }`, `profile.aboutHighlight` (`'Universitas Ahmad Dahlan'`).

- [ ] **Step 1: Record the baseline.** `npm run build && npx vite preview --port 4173` (background), then `npx --yes lighthouse http://localhost:4173 --form-factor=mobile --only-categories=performance,accessibility,best-practices --output=json --output-path=D:\dev\figcraft-agent\lh-before.json --chrome-flags="--headless"` with `CHROME_PATH` set to Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`). Write the three scores plus LCP, CLS, TBT into the baseline file.
- [ ] **Step 2: Assets.** With `D:\dev\rembg\venv\Scripts\python.exe -I`: save `D:\dev\figcraft-agent\rafli-hero-graded.png` as WebP quality 82, max height 1600 → `public/profile/rafli-hero.webp`; save `D:\dev\figcraft-agent\rafli-photo.jpg` resized to 1000 px wide, WebP quality 80 → `public/profile/rafli.webp`. Expected: each file < 250 KB.
- [ ] **Step 3: Fonts and tokens.** Swap the Google Fonts URL to `family=Plus+Jakarta+Sans:wght@200..800&family=Instrument+Serif:ital@0;1&display=swap`; fix `Â·` → `·` in `<title>`; set `theme-color` `#000000`. In `index.css` add the tokens above, set `html, body` background `#000`, drop the `wide`/`narrow` utilities and `scroll-behavior: smooth` (Lenis owns scrolling).
- [ ] **Step 4: Copy.** Update `profile.js` with the fields above and the spec's final texts; rewrite the three project summaries in plain words (BoundTech text is fixed by the spec); fix `Team lead Â· Fullstack` → `Team lead · Fullstack`; remove `OLD_SITE` photo use.
- [ ] **Step 5: Verify.** `npm run lint && npm run build` pass. Old components may still read `wide`; replace those class names with nothing where the build or lint flags them.
- [ ] **Step 6: Commit** `feat: fonts, tokens, portrait assets and plain-language copy`.

### Task 2: Smooth scrolling

**Files:**
- Create: `src/hooks/useSmoothScroll.js`
- Modify: `src/App.jsx`, `package.json`

**Interfaces:**
- Produces: `useSmoothScroll(enabled: boolean): void` (call once in `App`), and module-level `scrollToHash(hash: string): void`, `stopScroll(): void`, `startScroll(): void` exported from the same file (no-ops when Lenis is off).

- [ ] **Step 1:** `npm install lenis`.
- [ ] **Step 2: Implement the hook.** Lenis with `lerp: 0.08`, `smoothWheel: true`, RAF loop started in the hook and cancelled on cleanup. Disabled when `enabled` is false (pass `!reducedMotion`). Intercept clicks on `a[href^="#"]` at document level: `lenis.scrollTo(target, { offset: -80 })`, then `target.focus({ preventScroll: true })` (add `tabIndex=-1` if the target is not focusable).
- [ ] **Step 3: Browser check** (dev server via `preview_start`): wheel scroll glides; clicking Nav "Work" lands on `#work` with focus on the section; with reduced motion emulated (`javascript_tool`: check `matchMedia`) the hook does not create Lenis (`document.documentElement.classList.contains('lenis')` is false).
- [ ] **Step 4:** lint + build, commit `feat: inertial scrolling with Lenis`.

### Task 3: Liquid light backdrop

**Files:**
- Create: `src/components/LiquidLight.jsx`, `src/components/liquidShader.js`
- Delete: `src/components/ObsidianScene.jsx`, `src/components/obsidianShader.js`

**Interfaces:**
- Produces: `<LiquidLight paused reducedMotion onReady className />`. Fills its positioned parent. Calls `onReady()` once after the first drawn frame, or immediately when WebGL is unavailable or the program fails.

- [ ] **Step 1: Shader.** Fragment shader: two-level domain-warped fbm (4 octaves) over `uv * 1.6`, time `t * 0.035`; mix black → green `#12382c` → oxblood `#5a1418` → gold `#e7b865` by warped value, gold weight capped at 0.55, vignette to black at edges, uniform `u_pointer` (0..1, eased) offsets the warp by ≤ 0.08. Output ≤ 0.85 brightness so white text keeps ≥ 4.5:1.
- [ ] **Step 2: Component.** Reuse `compile/createProgram` pattern from the deleted `ObsidianScene` (move it into `LiquidLight.jsx`). DPR cap 1.5 (1 on coarse pointer), render at 0.5× resolution and let CSS scale it (the image is soft by design). Stop the loop when `paused`, `reducedMotion` (draw one frame), tab hidden, or the canvas is off screen (IntersectionObserver). On `webglcontextlost` or no context: render the CSS fallback `div` with three blurred radial gradients in the same colours.
- [ ] **Step 3: Browser check.** In the hero (temporarily mounted in Task 4, or a throwaway mount here) the canvas animates slowly; `javascript_tool` forcing `HTMLCanvasElement.prototype.getContext = () => null` before load shows the fallback and the intro still ends.
- [ ] **Step 4:** lint + build, commit `feat: liquid light WebGL backdrop with CSS fallback`.

### Task 4: Hero

**Files:**
- Modify: `src/components/Hero.jsx`, `src/App.jsx` (`onSceneReady` now from `LiquidLight`)
- Create: `src/components/Orbits.jsx`

**Interfaces:**
- Consumes: `LiquidLight` (Task 3), `GoldSculpture shape="star"`, profile fields (Task 1).
- Produces: `<Orbits rings={number[]} className tilt? />` — SVG concentric circles in gold at opacities 0.15/0.2/0.25, optional `tilt` draws one rotated ellipse (rotation −6°). Reused by the gold band (Task 6).

- [ ] **Step 1: Layout (≥ 1024 px)** per mockup frame `1 · Hero`: portrait `<img src={profile.portrait}>` absolutely positioned left, height ≈ 104% of hero, bottom fading (already in the image), soft gold glow behind; heading `profile.heroLine` top right (≈ 48 px / weight 300), `label-caps` line with `profile.education` · `profile.location`, `profile.intro` under it; name `profile.name` minus the leading "M. " (≈ 220 px, weight 200, tracking −0.03em) bottom right with `z-index` below the portrait so the "R" tucks behind the arm; pills "See my work" (`#work`, white fill) and "Email me →" (EmailAction, outline). Orbits (3 rings) + `GoldSculpture shape="star"` inside them on the right; tilted orbit behind the name; three gold spark strokes (SVG) beside the head; 3–4 small sparkles and motes. Keep the split-letter name animation and the "Pause motion" button.
- [ ] **Step 2: Layout (< 1024 px):** portrait on top, full width, max-height 62svh, then name (clamp to fit 360 px), heading, intro, pills; orbits scaled to 60%, sculpture 96 px.
- [ ] **Step 3: Broken image case.** Give the portrait wrapper fixed dimensions (aspect 920/1600) and `alt={`Portrait of ${profile.name}`}`; in the browser, set `src` to a missing file via `javascript_tool` and confirm the text and buttons do not move.
- [ ] **Step 4: Compare** a 1440×900 screenshot with the FigCraft `1 · Hero` export; fix spacing until they match within ~16 px.
- [ ] **Step 5:** lint + build, commit `feat: monopo hero with graded portrait, orbits and gold star`.

### Task 5: Shared section head, Nav, Intro, Footer

**Files:**
- Modify: `src/components/SectionHead.jsx`, `src/components/Nav.jsx`, `src/components/Intro.jsx`, `src/components/Footer.jsx`

**Interfaces:**
- Produces: `SectionHead({ index: string, label: string, title: ReactNode, id: string, aside?: string, tone?: 'light'|'dark' })` — hairline, then `(01)  SELECTED WORK` + aside in `label-caps`, then the giant light title (clamp 3rem → 9.5rem, weight 300, leading 0.9) with the existing reveal mask. `tone="dark"` for the gold band. `title={null}` renders only the label row plus an `sr-only` `<h2 id={id}>{label}</h2>` (About and Contact use this; Contact then renders its own giant "Let’s talk" as visible text).

- [ ] **Step 1:** SectionHead as above.
- [ ] **Step 2:** Nav: name left, links WORK / ABOUT / CONTACT in `label-caps` (bone), no index numbers; mobile menu keeps its behaviour, calls `stopScroll()` while open and `startScroll()` on close.
- [ ] **Step 3:** Intro: Plus Jakarta Sans weight 200 "Welcome", "PORTFOLIO — 2026" caps label above, name in gold below; keep seam, halves and timings.
- [ ] **Step 4:** Footer: hairline, `© {year} {name}` left, "BACK TO TOP ↑" right in `label-caps`; remove "Built with React and WebGL".
- [ ] **Step 5:** Browser check at 1440 and 390; lint + build; commit `feat: monopo section heads, nav, intro and footer`.

### Task 6: Works deck, gold band, skill band

**Files:**
- Modify: `src/components/Works.jsx`, `src/components/TiltCard.jsx`, `src/components/CtaBand.jsx`, `src/components/SkillBand.jsx`, `src/components/ProjectDialog.jsx`, `src/index.css`

**Interfaces:**
- Consumes: `SectionHead` (Task 5), `Orbits` (Task 4), `profile.cta` (Task 1), `stopScroll/startScroll` (Task 2).
- Produces: `TiltCard` default `radius` becomes `'rounded-none'`.

- [ ] **Step 1: Works.** Head: `index="01" label="Selected work" title="Selected work" aside="3 projects"`. Remove the `GoldSculpture` ring. Card corners 0 (back, face, ghost). Face content order: screenshot fading into the body, gold `label-caps` meta (`year · role`), light 28–34 px title, summary (2 lines), stack as small caps tags, pill "View project →". Keep deal/stack logic, dialog, toggle button (pill). Hint text "Click a card to turn it over." when spread.
- [ ] **Step 2: Dialog.** Calls `stopScroll()` when opened and `startScroll()` on close; corners 0, pill buttons.
- [ ] **Step 3: Gold band.** Full-bleed gold section (no rounded inset card), `SectionHead tone="dark" index="02" label="Next project"` with title `profile.cta.heading`, body `profile.cta.body`, black pill `profile.cta.button` → mailto; `Orbits` (dark, right) + `GoldSculpture shape="planet" dark`. Remove `OFFERS`.
- [ ] **Step 4: Skill band.** Words in Plus Jakarta Sans weight 300, 110 px desktop / 56 px phone, not uppercase, alternating bone solid and gold outline (`.skill-outline` stroke 1px), gold diamond separators removed (space only). Keeps pause and hover-pause.
- [ ] **Step 5:** Compare with mockup frames `2 · Works`, `3 · Gold band`, `4 · Skill band`; lint + build; commit `feat: monopo works deck, gold band and skill river`.

### Task 7: About and profile card

**Files:**
- Modify: `src/components/About.jsx`, `src/components/ProfileCard.jsx`, `src/components/Scribble.jsx`

**Interfaces:**
- Consumes: `SectionHead`, `profile.about`, `profile.aboutHighlight`, `profile.educationShort`, `profile.workArea`, `profile.mainTools`, `profile.photo`, `profile.cover`.

- [ ] **Step 1: About.** `SectionHead index="03" label="About" title={null} id="about-title"` (the mockup has no giant title here). LitParagraph at 34 px / weight 300, dim colour `#3a3a3a` → bone; the phrase `profile.aboutHighlight` gets a `Scribble` under it once lit. Reduced motion: all words lit on mount. Info row: STUDY / WORK / MAIN TOOLS in `label-caps` over bone values. Remove the About `GoldSculpture`.
- [ ] **Step 2: Profile card.** Corners 0, gold ghost outline; front = gold line drawing (existing invert + multiply technique) with caption row "M. RAFLI MUKHSIN" (gold caps) and "1 / 2"; back = `profile.photo` in colour, name, role, skills as small pill tags, caption "2 / 2". Button pill "Reveal my photo ↻" / "Show the drawing ↻".
- [ ] **Step 3:** Browser check: scroll lights words progressively; reduced motion emulation shows all lit; flip works by click and by keyboard on the button. Compare with mockup `5 · About`. lint + build; commit `feat: monopo about with lit text and profile card`.

### Task 8: Contact

**Files:**
- Modify: `src/components/Contact.jsx`, `src/index.css`

- [ ] **Step 1:** Label row `(04) CONTACT`, giant "Let’s talk" (weight 200), email (≈ 44 px, weight 300, `break-all` on phones) as mailto with `Scribble` under it, white pill "Copy email" (existing copy logic and live region), right column rows: WhatsApp (`profile.phone`, `wa.me` link from `socials`), GitHub (handle from URL path), Instagram (`@` + handle) each with ↗ and "(opens in a new tab)" sr text. Rows built from `profile.socials` (skip empty URLs).
- [ ] **Step 2:** Bottom horizon: three blurred radial gradients (gold, oxblood, green) in a CSS class `.liquid-horizon`, drifting with a 40 s `alternate` keyframe, paused by the global pause state and reduced motion.
- [ ] **Step 3:** Browser check: "Back to top" and Nav "Contact" scroll correctly with Lenis and focus lands; compare with mockup `6 · Contact + Footer`. lint + build; commit `feat: monopo contact with liquid horizon`.

### Task 9: Phone pass and final verification

**Files:**
- Modify: any section file needing phone fixes; `docs/superpowers/plans/2026-12-13-baseline.md` (append "after" numbers)

- [ ] **Step 1: Phone layouts** at 390×844 and 360×740 (`resize_window`): each section stacks in mockup order, tap targets ≥ 44 px, `document.documentElement.scrollWidth === window.innerWidth` on every scroll position.
- [ ] **Step 2: Reduced motion and pause.** Emulate reduced motion: no Lenis, no entrance animations, still liquid light, all About words lit. Click "Pause motion": liquid light, skill band, sculptures and horizon stop.
- [ ] **Step 3: Lighthouse after.** Same command as Task 1 Step 1 → `lh-after.json`; Performance, Accessibility, Best Practices each ≥ baseline. If Performance drops, fix (image sizes, shader resolution, lazy sculpture) before continuing.
- [ ] **Step 4: Screenshots** of every section at 1440×900 and 390×844 sent to the owner with the before/after scores.
- [ ] **Step 5:** lint + build; commit `chore: phone polish and verification notes`.
