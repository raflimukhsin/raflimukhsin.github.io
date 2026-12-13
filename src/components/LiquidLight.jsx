import { useEffect, useRef, useState } from 'react'
import { FRAGMENT, VERTEX } from './liquidShader.js'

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
    const program = gl && createProgram(gl)
    if (!gl || !program) {
      queueMicrotask(() => setFailed(true))
      onReadyRef.current?.()
      return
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

    // The image is soft by design, so half resolution costs nothing visible.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const scale = 0.5 * Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5)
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
      draw(now)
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
