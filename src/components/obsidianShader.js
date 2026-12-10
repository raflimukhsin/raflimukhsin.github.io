// "Stone of gold dust": tens of thousands of gold particles forming a flat river pebble, two
// brighter veins of light across it, and a thin halo of dust close around. No ring, so nothing
// reaches out into the text. Points render at native resolution, so edges stay crisp.

export const VERTEX = /* glsl */ `
precision highp float;

attribute vec3 aPos;
attribute vec4 aSeed; // x,y: random, z: group (0 surface, 1 vein, 2 halo, 3 ambient), w: size

uniform float uTime;
uniform float uReveal;
uniform float uAspect;
uniform float uScale;
uniform float uDpr;
uniform vec2 uMouse;
uniform vec2 uOffset;

varying vec3 vColor;
varying float vAlpha;

// The pebble's radii; STONE_RADII in ObsidianScene.jsx holds the same values.
const vec3 RADII = vec3(1.0, 0.7, 0.85);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  vec3 p = aPos;
  float g = aSeed.z;
  float t = uTime;

  if (g > 2.5) {
    // Ambient dust lives in screen space: it rises slowly, sways, wraps around, and twinkles.
    vec2 q = p.xy;
    q.y = mod(q.y + 1.0 + t * (0.006 + aSeed.y * 0.012), 2.0) - 1.0;
    q.x += 0.02 * sin(t * 0.1 + aSeed.x * 30.0);
    vec2 sp = q * vec2(uAspect, 1.0);
    vec2 dm = sp - uMouse * vec2(uAspect, 1.0);
    sp += normalize(dm + 0.0001) * 0.06 * exp(-dot(dm, dm) * 22.0);
    gl_Position = vec4(sp.x / uAspect, sp.y, 0.0, 1.0);
    gl_PointSize = aSeed.w * uDpr;
    vColor = mix(vec3(1.0, 0.72, 0.36), vec3(1.0, 0.93, 0.8), aSeed.x);
    vAlpha = (0.35 + 0.5 * aSeed.y) * (0.55 + 0.45 * sin(t * 0.8 + aSeed.x * 50.0)) * uReveal;
    return;
  }
  vec3 nrm = normalize(p / (RADII * RADII));

  if (g < 1.5) {
    // The surface breathes with slow, shallow interference waves; the veins move with it.
    float n = sin(p.x * 3.1 + t * 0.6 + aSeed.x * 1.5) * sin(p.y * 3.6 + t * 0.45) * sin(p.z * 3.3 + t * 0.5);
    p *= 1.0 + n * 0.025;
  } else {
    p += 0.05 * vec3(sin(t * 0.21 + aSeed.x * 40.0), cos(t * 0.17 + aSeed.y * 40.0), sin(t * 0.19 + aSeed.x * 23.0));
  }

  // Intro: particles condense out of a wide cloud, each at its own moment.
  vec3 scatter = normalize(vec3(aSeed.x - 0.5, aSeed.y - 0.5, fract(aSeed.x * 7.31 + aSeed.y) - 0.5) + 0.0001)
    * (2.5 + aSeed.y * 7.0);
  float k = clamp(uReveal * 1.7 - aSeed.y * 0.7, 0.0, 1.0);
  k = 1.0 - pow(1.0 - k, 3.0);
  p = mix(scatter, p, k);

  // The stone turns slowly, tilted so its broad face shows; the pointer steers it a little.
  float spin = t * 0.06 + uMouse.x * 0.45;
  float tilt = 0.5 - uMouse.y * 0.3;
  p.xz *= rot(spin);
  p.yz *= rot(tilt);
  p.xy *= rot(-0.16);
  nrm.xz *= rot(spin);
  nrm.yz *= rot(tilt);
  nrm.xy *= rot(-0.16);

  // Light comes from the pointer side: a soft terminator moves across the stone.
  vec3 L = normalize(vec3(uMouse.x * 1.6 + 0.6, uMouse.y * 1.4 + 0.8, 1.1));
  float lit = max(dot(nrm, L), 0.0);
  // Particles seen edge-on glow, so the silhouette reads as a thin line of light.
  float rim = pow(1.0 - abs(nrm.z), 4.0);
  float facing = smoothstep(-1.2, 1.0, p.z);

  float depth = 5.4 - p.z;
  vec2 ndc = p.xy * (2.0 / depth) * uScale + uOffset;

  // Pointer parts the dust like a hand through smoke.
  vec2 d = ndc - uMouse * vec2(uAspect, 1.0);
  float dist = length(d);
  ndc += normalize(d + 0.0001) * 0.07 * exp(-dist * dist * 22.0) * uReveal;

  gl_Position = vec4(ndc.x / uAspect, ndc.y, 0.0, 1.0);
  gl_PointSize = aSeed.w * uDpr * (5.4 / depth) * mix(0.75, 1.0, uScale);

  vec3 gold = vec3(1.0, 0.72, 0.36);
  vec3 cream = vec3(1.0, 0.93, 0.8);
  vec3 col = mix(gold, cream, pow(aSeed.x, 3.0));
  float a;
  if (g < 0.5) {
    a = (0.03 + 1.6 * pow(lit, 2.2) + rim * (0.35 + lit * 1.1)) * facing;
    col = mix(col, cream, pow(lit, 3.0) * 0.6);
  } else if (g < 1.5) {
    // Veins stay lit even on the shadow side, a little brighter and warmer than the surface.
    a = (0.45 + 1.3 * lit + rim * 0.5) * facing;
    col = mix(vec3(1.0, 0.8, 0.45), cream, lit * 0.7);
  } else {
    a = 0.22;
    col = cream;
  }
  vAlpha = a * mix(0.4, 1.0, k);
  vColor = col;
}
`

export const FRAGMENT = /* glsl */ `
precision mediump float;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a *= a * vAlpha * 1.15;
  gl_FragColor = vec4(vColor * a, a);
}
`
