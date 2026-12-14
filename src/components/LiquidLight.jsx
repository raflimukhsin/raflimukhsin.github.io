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

// The same three colours as soft blurred pools, for browsers without WebGL.
function Fallback({ animated }) {
  return (
    <div className={`liquid-fallback absolute inset-0 overflow-hidden ${animated ? 'is-animated' : ''}`}>
      <span className="liquid-blob bg-gold/40" style={{ left: '38%', top: '-12%', width: '36vw', height: '30vw' }} />
      <span className="liquid-blob bg-oxblood" style={{ left: '72%', top: '25%', width: '34vw', height: '40vw' }} />
      <span className="liquid-blob bg-green-deep" style={{ left: '30%', top: '50%', width: '32vw', height: '28vw' }} />
    </div>
  )
}

/**
 * Full-bleed liquid light behind the hero. Fills its positioned parent.
 * Calls onReady once the first frame is drawn, or at once when WebGL is unavailable.
 * `gold` is where the gold pours strongest, in 0..1 of the box (x right, y up).
 */
export default function LiquidLight({ paused = false, reducedMotion = false, onReady, gold = [0.56, 0.86], className = '' }) {
  const canvasRef = useRef(null)
  const onReadyRef = useRef(onReady)
  const stillRef = useRef(paused || reducedMotion)
  const wakeRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const [goldX, goldY] = gold

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    stillRef.current = paused || reducedMotion
    wakeRef.current?.()
  }, [paused, reducedMotion])

  useEffect(() => {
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
    const u = Object.fromEntries(['uRes', 'uTime', 'uPointer', 'uGold'].map((n) => [n, gl.getUniformLocation(program, n)]))
    gl.uniform2f(u.uGold, goldX, goldY)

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

    const draw = (now) => {
      const dt = Math.min(now - last, 100)
      last = now
      if (!stillRef.current) {
        clock += dt / 1000
        pointer.x += (pointer.tx - pointer.x) * 0.03
        pointer.y += (pointer.ty - pointer.y) * 0.03
      }
      gl.uniform2f(u.uRes, canvas.width, canvas.height)
      gl.uniform1f(u.uTime, clock)
      gl.uniform2f(u.uPointer, pointer.x, pointer.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (first) {
        first = false
        onReadyRef.current?.()
      }
    }

    const loop = (now) => {
      if (now - lastDraw >= frameMs - 1) {
        lastDraw = now
        draw(now)
      }
      raf = visible && !document.hidden && !stillRef.current ? requestAnimationFrame(loop) : 0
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
      wake()
    }
    const onVisibility = () => wake()
    const onLost = (e) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
      raf = 0
      setFailed(true)
    }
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
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteBuffer(buf)
      gl.deleteProgram(program)
    }
    }
  }, [goldX, goldY])

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {failed ? (
        <Fallback animated={!paused && !reducedMotion} />
      ) : (
        <canvas ref={canvasRef} className="h-full w-full" />
      )}
    </div>
  )
}
