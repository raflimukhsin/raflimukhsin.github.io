import { useEffect, useRef, useState } from 'react'

// Small raymarched sculptures in polished metal, lit by a procedural studio (two softboxes and a
// warm horizon) so they read as real objects. They turn with time and with scroll, never with
// the pointer.
const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform float uShape;
uniform float uDark;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float sdTorus(vec3 p, vec2 t) { return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }

float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = dot(ba, ba);
  float rr = r1 - r2;
  float a2 = l2 - rr * rr;
  float il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba);
  float z = y - l2;
  vec3 xv = pa * l2 - ba * y;
  float x2 = dot(xv, xv);
  float y2 = y * y * l2;
  float z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

// Four tapered arms melting into a soft core: a guiding star, sleek rather than spiky.
float star(vec3 p) {
  float d = length(p) - 0.34;
  for (int i = 0; i < 4; i++) {
    float a = float(i) * 1.5707963;
    vec3 tip = vec3(cos(a), sin(a), 0.0) * 0.9;
    d = smin(d, sdRoundCone(p, vec3(0.0), tip, 0.3, 0.1), 0.22);
  }
  return d;
}

// Which surface the last map() call was closest to: 1 for the planet's body, 0 for metal.
float gBody = 0.0;

float planet(vec3 p) {
  float s = length(p) - 0.42;
  float ring = sdTorus(p, vec2(0.8, 0.07));
  gBody = s < ring ? 1.0 : 0.0;
  return min(s, ring);
}

float map(vec3 p) {
  if (uShape > 0.5 && uShape < 1.5) {
    // The star spins in its own plane and only rocks a little, so it always shows its face.
    p.xz *= rot(sin(uTime * 0.37) * 0.45 + uScroll * 0.5);
    p.yz *= rot(0.3 + sin(uTime * 0.29) * 0.25);
    p.xy *= rot(uTime * 0.25 + uScroll * 1.4);
    return star(p);
  }
  if (uShape > 1.5) {
    // The planet keeps its ring tilted open toward the viewer and only sways.
    p.xy *= rot(-0.15 + sin(uTime * 0.3) * 0.12 + uScroll * 0.2);
    p.yz *= rot(-0.55 + sin(uTime * 0.23) * 0.08);
    p.xz *= rot(uTime * 0.2);
    return planet(p);
  }
  p.xz *= rot(uTime * 0.32 + uScroll * 1.6);
  p.yz *= rot(0.45 + sin(uTime * 0.21) * 0.2 + uScroll * 0.8);
  if (uShape < 0.5) {
    vec3 q = p;
    q.yz *= rot(1.2);
    return sdTorus(q, vec2(0.6, 0.23));
  }
  return planet(p);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.001, 0.0);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

// Dark photo studio: a big key softbox top left, a long strip light behind on the right for the
// rim, a warm floor bounce. High contrast is what makes polished metal read as polished.
vec3 env(vec3 d) {
  vec3 col = vec3(0.008, 0.007, 0.006);
  col += vec3(0.55, 0.5, 0.45) * pow(max(d.y, 0.0), 2.5);
  vec3 k = normalize(vec3(-0.55, 0.6, 0.6));
  col += vec3(1.0, 0.97, 0.92) * smoothstep(0.82, 0.96, dot(d, k)) * 5.0;
  vec3 s = normalize(vec3(0.95, 0.15, -0.25));
  col += vec3(1.0, 0.88, 0.7) * smoothstep(0.88, 0.985, dot(d, s)) * 3.5;
  col += vec3(0.9, 0.55, 0.2) * pow(max(-d.y, 0.0), 1.5) * 0.35;
  col += vec3(1.0, 0.85, 0.6) * exp(-abs(d.y - 0.02) * 24.0) * 0.25;
  return col;
}

float ao(vec3 p, vec3 n) {
  float o = 0.0, w = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 0.03 * float(i);
    o += (h - map(p + n * h)) * w;
    w *= 0.6;
  }
  return clamp(1.0 - 2.5 * o, 0.0, 1.0);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 3.1);
  vec3 rd = normalize(vec3(uv, -1.15));

  float t = 0.0;
  float minD = 1e3;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    float d = map(ro + rd * t);
    minD = min(minD, d / max(t, 0.5));
    if (d < 0.0005) { hit = true; break; }
    t += d * 0.85;
    if (t > 6.0) break;
  }

  float px = 1.25 / uRes.y;
  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, px, minD);
  if (alpha <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec3 p = ro + rd * t;
  gBody = 0.0;
  map(p);
  // On the gold band the planet is black onyx wearing a polished gold ring.
  float onyx = gBody * uDark;
  vec3 n = calcNormal(p);
  vec3 r = reflect(rd, n);
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float occ = ao(p, n);

  vec3 f0 = mix(vec3(1.0, 0.76, 0.34), vec3(0.045), onyx);
  vec3 fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);

  // Metal gets a touch of roughness; onyx is a clean mirror that also picks up the gold band
  // beneath it, so its lower half glows warm instead of reading as a hole.
  vec3 refl = mix(env(r), env(normalize(r + n * 0.35)), 0.35 * (1.0 - onyx));
  refl += uDark * vec3(1.0, 0.72, 0.32) * pow(max(-r.y, 0.0), 1.3) * 2.2;
  vec3 col = refl * fres * mix(0.55, 1.0, occ);

  // Crisp highlights from the two lights, the jewel-like glints.
  vec3 k = normalize(vec3(-0.55, 0.6, 0.6));
  vec3 s = normalize(vec3(0.95, 0.15, -0.25));
  col += vec3(1.0, 0.96, 0.9) * pow(max(dot(r, k), 0.0), 90.0) * 2.5;
  col += vec3(1.0, 0.85, 0.65) * pow(max(dot(r, s), 0.0), 60.0) * 1.4;
  // Onyx has a faint deep body colour under its clear coat.
  col += onyx * vec3(0.025, 0.02, 0.018) * occ;

  col = aces(col * 1.15);
  col = pow(col, vec3(0.4545));
  gl_FragColor = vec4(col * alpha, alpha);
}
`

const SHAPES = { ring: 0, star: 1, planet: 2 }

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
}

export default function GoldSculpture({ shape = 'ring', dark = false, paused = false, reducedMotion = false, drift = 40, className = '' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const pausedRef = useRef(paused)
  const wakeRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    pausedRef.current = paused
    wakeRef.current?.()
  }, [paused])

  // Compiling the raymarch shader is the heaviest work on the page, so it waits until the piece
  // is about to scroll into view and the browser is idle.
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    let teardown = null
    let idle = 0
    const schedule = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        whenSettled(() => {
          idle = schedule(() => {
            if (!teardown) teardown = init()
          })
        })
      },
      { rootMargin: '300px 0px' },
    )
    near.observe(wrap)
    // Wait until the page has loaded and gone quiet, or the reader starts interacting.
    let settleTimer = 0
    let settled = false
    const settle = []
    const fire = () => {
      if (settled) return
      settled = true
      clearTimeout(settleTimer)
      removeEventListener('pointerdown', fire)
      removeEventListener('keydown', fire)
      removeEventListener('wheel', fire)
      removeEventListener('touchstart', fire)
      settle.splice(0).forEach((cb) => cb())
    }
    function whenSettled(cb) {
      if (settled) cb()
      else settle.push(cb)
    }
    const afterLoad = () => {
      settleTimer = setTimeout(fire, 3500)
    }
    if (document.readyState === 'complete') afterLoad()
    else addEventListener('load', afterLoad, { once: true })
    addEventListener('pointerdown', fire, { passive: true })
    addEventListener('keydown', fire)
    addEventListener('wheel', fire, { passive: true })
    addEventListener('touchstart', fire, { passive: true })
    return () => {
      settled = true
      clearTimeout(settleTimer)
      removeEventListener('load', afterLoad)
      removeEventListener('pointerdown', fire)
      removeEventListener('keydown', fire)
      removeEventListener('wheel', fire)
      removeEventListener('touchstart', fire)
      near.disconnect()
      cancel(idle)
      teardown?.()
    }

    function init() {
      const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
      const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT)
      const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG)
      if (!gl || !vs || !fs) {
        queueMicrotask(() => setFailed(true))
        return
      }
      const prog = gl.createProgram()
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      gl.useProgram(prog)

      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const aPos = gl.getAttribLocation(prog, 'aPos')
      gl.enableVertexAttribArray(aPos)
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

      const u = Object.fromEntries(['uRes', 'uTime', 'uScroll', 'uShape', 'uDark'].map((k) => [k, gl.getUniformLocation(prog, k)]))
      gl.uniform1f(u.uShape, SHAPES[shape] ?? 0)
      gl.uniform1f(u.uDark, dark ? 1 : 0)

      let raf = 0
      let visible = false
      let clock = 0
      let last = performance.now()

      const resize = () => {
        // Render above screen resolution; the browser's downscale smooths the silhouette.
        const dpr = Math.min(Math.max((window.devicePixelRatio || 1) * 1.5, 2), 3)
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
        gl.viewport(0, 0, canvas.width, canvas.height)
      }

      const draw = (now) => {
        const dt = Math.min(now - last, 100)
        last = now
        if (!reducedMotion && !pausedRef.current) clock += dt / 1000
        // -1 when the sculpture enters at the bottom of the screen, 1 when it leaves at the top.
        const r = wrap.getBoundingClientRect()
        const progress = Math.max(-1.2, Math.min(1.2, 1 - ((r.top + r.height / 2) / window.innerHeight) * 2))
        if (!reducedMotion) canvas.style.transform = `translate3d(0, ${(-progress * drift).toFixed(1)}px, 0)`
        gl.uniform2f(u.uRes, canvas.width, canvas.height)
        gl.uniform1f(u.uTime, clock + 4)
        gl.uniform1f(u.uScroll, reducedMotion ? 0 : progress)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        canvas.style.opacity = '1'
      }

      const loop = (now) => {
        draw(now)
        raf = visible && !document.hidden && !reducedMotion && !pausedRef.current ? requestAnimationFrame(loop) : 0
      }
      const wake = () => {
        if (!raf && visible && !document.hidden) {
          last = performance.now()
          raf = requestAnimationFrame(loop)
        }
      }
      wakeRef.current = wake

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) wake()
      })
      io.observe(wrap)
      const ro = new ResizeObserver(() => {
        resize()
        wake()
      })
      ro.observe(canvas)
      // While paused, scrolling still turns the piece: that motion is under the reader's control.
      const onScroll = () => wake()
      window.addEventListener('scroll', onScroll, { passive: true })
      document.addEventListener('visibilitychange', onScroll)

      resize()

      return () => {
        cancelAnimationFrame(raf)
        wakeRef.current = null
        io.disconnect()
        ro.disconnect()
        window.removeEventListener('scroll', onScroll)
        document.removeEventListener('visibilitychange', onScroll)
        gl.deleteBuffer(buf)
        gl.deleteProgram(prog)
      }
    }
  }, [shape, dark, reducedMotion, drift])

  if (failed) return null

  return (
    <div ref={wrapRef} aria-hidden="true" className={`pointer-events-none ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ opacity: 0, transition: 'opacity 1.2s ease' }}
        className={`block h-full w-full will-change-transform ${dark ? 'drop-shadow-[0_18px_28px_rgba(7,7,10,0.35)]' : 'drop-shadow-[0_0_36px_rgba(231,184,101,0.28)]'}`}
      />
    </div>
  )
}
