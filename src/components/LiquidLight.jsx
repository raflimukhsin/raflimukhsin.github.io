import { useEffect, useRef, useState } from 'react'
import { FRAGMENT, VERTEX } from './liquidShader.js'

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

// Starts compiling and linking. Status is only read later (finishProgram): asking for it
// straight away makes the browser wait for the compiler, which on a phone blocks the page.
function startProgram(gl) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  return { program, vs, fs }
}

function finishProgram(gl, { program, vs, fs }) {
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  console.error(gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs), gl.getProgramInfoLog(program))
  gl.deleteProgram(program)
  return null
}

// Slate, indigo and silver, as 0..1 RGB.
const PALETTE = [
  [0.05, 0.12, 0.14],
  [0.1, 0.09, 0.22],
  [0.7, 0.76, 0.84],
]

// The same three colours as soft blurred pools, for browsers without WebGL.
function Fallback({ animated }) {
  return (
    <div className={`liquid-fallback absolute inset-0 overflow-hidden ${animated ? 'is-animated' : ''}`}>
      <span className="liquid-blob bg-gold/40" style={{ left: '22%', top: '-10%', width: '70%', height: '42%' }} />
      <span className="liquid-blob bg-oxblood" style={{ left: '55%', top: '28%', width: '60%', height: '45%' }} />
      <span className="liquid-blob bg-green-deep" style={{ left: '-8%', top: '55%', width: '60%', height: '40%' }} />
    </div>
  )
}

/**
 * Full-bleed liquid light behind the hero. Fills its positioned parent.
 * Calls onReady once the first frame is drawn, or at once when WebGL is unavailable.
 * `gold` is where the gold pours strongest, in 0..1 of the box (x right, y up).
 */
export default function LiquidLight({ paused = false, reducedMotion = false, onReady, gold = [0.56, 0.86], palette = PALETTE, className = '' }) {
  const canvasRef = useRef(null)
  const onReadyRef = useRef(onReady)
  const stillRef = useRef(paused || reducedMotion)
  const wakeRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const [live, setLive] = useState(false)
  // The CSS light stays underneath until the canvas has finished fading in over it.
  const [faded, setFaded] = useState(false)
  const [goldX, goldY] = gold
  const paletteKey = palette.flat().join(',')

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    if (!live) return
    const t = setTimeout(() => setFaded(true), 1700)
    return () => clearTimeout(t)
  }, [live])

  useEffect(() => {
    stillRef.current = paused || reducedMotion
    wakeRef.current?.()
  }, [paused, reducedMotion])

  useEffect(() => {
    // Phones show the soft CSS version of the light first and set up WebGL only once the page
    // has settled, a few seconds after load: building the shader is the heaviest single job on
    // the page, and this way it never holds up loading. The canvas fades in over the CSS light.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (!coarse) return init()
    onReadyRef.current?.()
    let later = null
    let startTimer = 0
    const go = () => {
      startTimer = setTimeout(() => {
        later = init()
      }, 2500)
    }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => {
      clearTimeout(startTimer)
      window.removeEventListener('load', go)
      later?.()
    }

    function init() {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' })
    if (!gl) {
      queueMicrotask(() => setFailed(true))
      onReadyRef.current?.()
      return
    }
    // With KHR_parallel_shader_compile the shaders build off the main thread; wait for them.
    const pending = startProgram(gl)
    const parallel = gl.getExtension('KHR_parallel_shader_compile')
    let cancelled = false
    let timer = 0
    let cleanup = null
    const poll = () => {
      if (cancelled) return
      if (parallel && !gl.getProgramParameter(pending.program, parallel.COMPLETION_STATUS_KHR)) {
        timer = setTimeout(poll, 30)
        return
      }
      cleanup = setup()
    }
    poll()
    return () => {
      cancelled = true
      clearTimeout(timer)
      cleanup?.()
    }

    function setup() {
    const program = finishProgram(gl, pending)
    if (!program) {
      setFailed(true)
      onReadyRef.current?.()
      return null
    }

    gl.useProgram(program)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    const u = Object.fromEntries(['uRes', 'uTime', 'uPointer', 'uGold', 'uColA', 'uColB', 'uColC'].map((n) => [n, gl.getUniformLocation(program, n)]))
    gl.uniform2f(u.uGold, goldX, goldY)
    const cols = paletteKey.split(',').map(Number)
    gl.uniform3f(u.uColA, cols[0], cols[1], cols[2])
    gl.uniform3f(u.uColB, cols[3], cols[4], cols[5])
    gl.uniform3f(u.uColC, cols[6], cols[7], cols[8])

    // The image is soft by design, so a reduced resolution costs nothing visible. Phones get
    // an even smaller buffer and 30 frames a second: the light moves slowly, so it still looks
    // smooth, and the phone does a fraction of the work.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const scale = coarse ? 0.35 : 0.5 * Math.min(window.devicePixelRatio || 1, 1.5)
    const frameMs = coarse ? 1000 / 30 : 0
    let lastDraw = -Infinity
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * scale))
      const h = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    // A fixed start time so the first frame is already a rich composition.
    let clock = 40
    let last = performance.now()
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    let raf = 0
    let visible = true
    let first = true

    // On phones the light holds still while the page is being scrolled, so it never competes
    // with scrolling or the card animations, and eases back into motion afterwards.
    let scrolling = false
    let scrollTimer = 0
    const held = () => coarse && scrolling
    let speed = coarse ? 0 : 1

    const draw = (now) => {
      const dt = Math.min(now - last, 100)
      last = now
      if (!stillRef.current) {
        // After being held, the flow eases back up to full speed over about 1.5 s.
        speed = held() ? 0 : Math.min(1, speed + dt / 1500)
        clock += (dt / 1000) * speed * speed
        pointer.x += (pointer.tx - pointer.x) * 0.03
        pointer.y += (pointer.ty - pointer.y) * 0.03
      }
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uTime, clock)
      gl.uniform2f(u.uPointer, pointer.x, pointer.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (first) {
        first = false
        setLive(true)
        onReadyRef.current?.()
      }
    }

    const loop = (now) => {
      if (now - lastDraw >= frameMs - 1) {
        lastDraw = now
        draw(now)
      }
      raf = visible && !document.hidden && !stillRef.current && !held() ? requestAnimationFrame(loop) : 0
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
      pointer.tx = e.clientX / window.innerWidth - 0.5
      pointer.ty = 0.5 - e.clientY / window.innerHeight
      if (!held()) wake()
    }
    const onVisibility = () => wake()
    const onLost = (e) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      setFailed(true)
    }
    const onScroll = () => {
      scrolling = true
      speed = 0
      clearTimeout(scrollTimer)
      scrollTimer = setTimeout(() => {
        scrolling = false
        wake()
      }, 250)
    }
    if (coarse) window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    canvas.addEventListener('webglcontextlost', onLost)

    resize()
    wake()

    return () => {
      wakeRef.current = null
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      clearTimeout(scrollTimer)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(buf)
      gl.deleteProgram(program)
    }
    }
    }
  }, [goldX, goldY, paletteKey])

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* The CSS light stands in until the first WebGL frame, and for good if WebGL fails. */}
      {(failed || !faded) && <Fallback animated={failed && !paused && !reducedMotion} />}
      {!failed && (
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-[1500ms] ${live ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}
