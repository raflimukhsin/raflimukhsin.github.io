import { useEffect, useRef, useState } from 'react'
import { FRAGMENT, VERTEX } from './obsidianShader.js'

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  if (!vs || !fs) return null
  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    return null
  }
  return program
}

// Deterministic PRNG so the planet looks the same on every visit.
function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildParticles(count) {
  const rand = mulberry32(7)
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const r0 = rand()
    let x, y, z, group, size
    if (r0 < 0.58) {
      // Sphere shell, slightly denser toward the equator for a banded look.
      const u = rand() * 2 - 1
      const v = Math.sign(u) * Math.pow(Math.abs(u), 1.15)
      const th = rand() * Math.PI * 2
      const s = Math.sqrt(1 - v * v)
      const r = 1 + (rand() - 0.5) * 0.025
      x = s * Math.cos(th) * r
      y = v * r
      z = s * Math.sin(th) * r
      group = 0
      size = 1.4 + rand() * 1.8
    } else if (r0 < 0.93) {
      // Ring lanes with gaps, like a planetary ring.
      let r
      do {
        r = 1.45 + Math.pow(rand(), 1.4) * 1.05
      } while (Math.abs(r - 1.86) < 0.035 || Math.abs(r - 2.2) < 0.02)
      const th = rand() * Math.PI * 2
      x = Math.cos(th) * r
      z = Math.sin(th) * r
      y = (rand() - 0.5) * 0.018
      group = 1
      size = 1.2 + rand() * 1.5
    } else {
      // Sparse halo of drifting dust with a few soft bokeh motes.
      const u = rand() * 2 - 1
      const th = rand() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      const r = 2.4 + rand() * 2.6
      x = s * Math.cos(th) * r
      y = u * r * 0.7
      z = s * Math.sin(th) * r
      group = 2
      size = rand() < 0.025 ? 4 + rand() * 4 : 1 + rand() * 1.4
    }
    pos.set([x, y, z], i * 3)
    seed.set([rand(), rand(), group, size], i * 4)
  }
  return { pos, seed }
}

// Where the planet sits: right of the headline on wide screens, above it on tall ones.
// On-screen radius of the sphere (with its glowing rim) per unit of uScale, as a fraction of half the height.
const SPHERE = (2 / 5.4) * 1.2

/**
 * Finds the largest open area of the hero that no text touches and fits the planet there.
 * Text boxes are measured line by line, so the planet can tuck in beside a short line.
 */
function fitLayout(canvas) {
  const W = canvas.clientWidth
  const H = canvas.clientHeight
  const box = canvas.getBoundingClientRect()
  const pad = Math.max(16, Math.min(W, H) * 0.03)
  const rects = [{ left: 0, right: W, top: 0, bottom: 76 }]
  const range = document.createRange()
  canvas
    .closest('section')
    ?.querySelectorAll('[data-keepout]')
    .forEach((el) => {
      range.selectNodeContents(el)
      for (const r of range.getClientRects()) {
        if (r.width < 1 || r.height < 1) continue
        rects.push({ left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top })
      }
    })

  const rMax = Math.min(H * 0.27, W * 0.3)
  let best = { r: -1, x: W * 0.7, y: H * 0.35, score: -Infinity }
  for (let i = 0; i <= 28; i++) {
    for (let j = 0; j <= 20; j++) {
      const x = W * (0.08 + (0.9 * i) / 28)
      const y = H * (0.06 + (0.88 * j) / 20)
      // The planet may bleed a little past the screen edge, never much.
      let r = Math.min(rMax, Math.min(x, W - x, y, H - y) / 0.85)
      for (const b of rects) {
        const dx = Math.max(b.left - x, 0, x - b.right)
        const dy = Math.max(b.top - y, 0, y - b.bottom)
        r = Math.min(r, Math.hypot(dx, dy) - pad)
        if (r <= best.r) break
      }
      // Slight preference for the right and the upper half, where the eye expects it.
      const score = r + (x / W) * 6 - (y / H) * 4
      if (r > 0 && score > best.score) best = { r, x, y, score }
    }
  }

  const aspect = W / H
  const r = Math.max(best.r, H * 0.1)
  return {
    offset: [((best.x / W) * 2 - 1) * aspect, 1 - (best.y / H) * 2],
    scale: Math.min(1.35, r / (SPHERE * (H / 2))),
    px: [best.x, best.y, r],
  }
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3)

/**
 * Full-bleed WebGL canvas. Calls onReady once the first frame is drawn
 * (or immediately if WebGL is unavailable, in which case a CSS fallback renders).
 */
export default function ObsidianScene({ started, reducedMotion, paused = false, onReady }) {
  const canvasRef = useRef(null)
  const onReadyRef = useRef(onReady)
  const startedRef = useRef(started)
  const pausedRef = useRef(paused)
  const wakeRef = useRef(null)
  const remeasureRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    startedRef.current = started
    wakeRef.current?.()
    // The headline settles into place after its entrance; fit the planet to where it ends up.
    if (!started) return
    const id = setTimeout(() => remeasureRef.current?.(), 1700)
    return () => clearTimeout(id)
  }, [started])

  useEffect(() => {
    pausedRef.current = paused
    wakeRef.current?.()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      depth: false,
      powerPreference: 'high-performance',
    })
    const program = gl && createProgram(gl)

    if (!gl || !program) {
      queueMicrotask(() => setFailed(true))
      onReadyRef.current?.()
      return
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches
    const count = coarse ? 28000 : 70000
    const { pos, seed } = buildParticles(count)

    gl.useProgram(program)
    const posBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0)

    const seedBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf)
    gl.bufferData(gl.ARRAY_BUFFER, seed, gl.STATIC_DRAW)
    const aSeed = gl.getAttribLocation(program, 'aSeed')
    gl.enableVertexAttribArray(aSeed)
    gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 0, 0)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.clearColor(0, 0, 0, 0)

    const u = Object.fromEntries(
      ['uTime', 'uReveal', 'uAspect', 'uScale', 'uDpr', 'uMouse', 'uOffset'].map((name) => [
        name,
        gl.getUniformLocation(program, name),
      ]),
    )

    let dpr = 1
    let layout = null
    const current = { ox: 0, oy: 0, scale: 1 }
    const onLayout = (next) => {
      const first = layout === null
      layout = next
      if (first || reducedMotion) Object.assign(current, { ox: next.offset[0], oy: next.offset[1], scale: next.scale })
      const root = canvas.parentElement
      root.style.setProperty('--bloom-x', `${next.px[0]}px`)
      root.style.setProperty('--bloom-y', `${next.px[1]}px`)
      root.style.setProperty('--bloom-r', `${next.px[2] * 2.2}px`)
    }
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      onLayout(fitLayout(canvas))
    }

    const target = { x: 0.1, y: 0.05 }
    const mouse = { x: 0.1, y: 0.05 }
    const setTarget = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect()
      target.x = ((clientX - rect.left) / rect.width) * 2 - 1
      target.y = -(((clientY - rect.top) / rect.height) * 2 - 1)
    }

    let raf = 0
    let visible = true
    let firstFrame = true
    let revealStart = null
    let clock = 0
    let last = performance.now()

    const draw = (now) => {
      const dt = Math.min(now - last, 100)
      last = now
      if (!reducedMotion && !pausedRef.current) clock += dt / 1000
      const ease = reducedMotion ? 1 : 0.05
      mouse.x += (target.x - mouse.x) * ease
      mouse.y += (target.y - mouse.y) * ease

      let reveal = 0
      if (startedRef.current) {
        if (revealStart === null) revealStart = now
        reveal = reducedMotion ? 1 : easeOut(Math.min((now - revealStart) / 2600, 1))
      }

      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(u.uTime, clock)
      gl.uniform1f(u.uReveal, reveal)
      gl.uniform1f(u.uAspect, canvas.width / canvas.height)
      // Glide to a new spot when the layout changes instead of jumping.
      const k = reducedMotion ? 1 : 0.07
      current.ox += (layout.offset[0] - current.ox) * k
      current.oy += (layout.offset[1] - current.oy) * k
      current.scale += (layout.scale - current.scale) * k
      gl.uniform1f(u.uScale, current.scale)
      gl.uniform1f(u.uDpr, dpr)
      gl.uniform2f(u.uMouse, mouse.x, mouse.y)
      gl.uniform2f(u.uOffset, current.ox, current.oy)
      gl.drawArrays(gl.POINTS, 0, count)

      if (firstFrame) {
        firstFrame = false
        onReadyRef.current?.()
      }
    }

    const loop = (now) => {
      draw(now)
      const revealDone = revealStart !== null && (reducedMotion || now - revealStart > 2700)
      const settled =
        (reducedMotion || pausedRef.current) &&
        revealDone &&
        Math.abs(target.x - mouse.x) < 0.001 &&
        Math.abs(target.y - mouse.y) < 0.001 &&
        Math.abs(layout.offset[0] - current.ox) < 0.001 &&
        Math.abs(layout.scale - current.scale) < 0.001
      raf = visible && !document.hidden && !settled ? requestAnimationFrame(loop) : 0
    }

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }
    wakeRef.current = wake

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      wake()
    })
    ro.observe(canvas)

    const onMove = (e) => {
      setTarget(e.clientX, e.clientY)
      wake()
    }
    const onTouchMove = (e) => {
      const t = e.touches[0]
      if (t) setTarget(t.clientX, t.clientY)
      wake()
    }
    const onVisibility = () => wake()

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    resize()
    wake()

    const remeasure = () => {
      onLayout(fitLayout(canvas))
      wake()
    }
    document.fonts?.ready.then(remeasure)
    remeasureRef.current = remeasure

    return () => {
      remeasureRef.current = null
      cancelAnimationFrame(raf)
      wakeRef.current = null
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(seedBuf)
      gl.deleteProgram(program)
    }
  }, [reducedMotion])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Soft bloom behind the planet; the particles add light on top of it. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_var(--bloom-r,30vmax)_at_var(--bloom-x,70%)_var(--bloom-y,40%),rgba(231,184,101,0.11),transparent)]" />
      <canvas ref={canvasRef} className={`relative block h-full w-full ${failed ? 'hidden' : ''}`} />
      {failed && (
        <div className="absolute inset-0 grid place-items-center md:place-items-end md:pr-[12vw] md:pb-[22vh]">
          <div className="aspect-square w-[min(60vw,26rem)] rounded-full border border-gold/30 bg-[radial-gradient(circle_at_35%_30%,rgba(231,184,101,0.35),transparent_60%)]" />
        </div>
      )}
    </div>
  )
}
