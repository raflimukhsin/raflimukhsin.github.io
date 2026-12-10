// "Planet of light": tens of thousands of gold dust particles forming a sphere,
// an orbital ring and a sparse halo. Points render at native resolution, so edges stay crisp.

export const VERTEX = /* glsl */ `
precision highp float;

attribute vec3 aPos;
attribute vec4 aSeed; // x,y: random, z: group (0 sphere, 1 ring, 2 halo), w: size

uniform float uTime;
uniform float uReveal;
uniform float uAspect;
uniform float uScale;
uniform float uDpr;
uniform vec2 uMouse;
uniform vec2 uOffset;

varying vec3 vColor;
varying float vAlpha;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  vec3 p = aPos;
  float g = aSeed.z;
  float t = uTime;

  if (g < 0.5) {
    // Sphere surface breathes with slow interference waves.
    float n = sin(p.x * 3.5 + t * 0.7 + aSeed.x * 2.0) * sin(p.y * 3.2 + t * 0.55) * sin(p.z * 3.8 + t * 0.6);
    p *= 1.0 + n * 0.045;
  } else if (g < 1.5) {
    // Ring: inner lanes orbit faster than outer ones.
    float r = length(p.xz);
    p.xz *= rot(t * 0.22 / (r * r));
    p.yz *= rot(0.42);
    p.xy *= rot(-0.18);
  } else {
    p += 0.12 * vec3(sin(t * 0.21 + aSeed.x * 40.0), cos(t * 0.17 + aSeed.y * 40.0), sin(t * 0.19 + aSeed.x * 23.0));
  }

  // Intro: particles condense out of a wide cloud, each at its own moment.
  vec3 scatter = normalize(vec3(aSeed.x - 0.5, aSeed.y - 0.5, fract(aSeed.x * 7.31 + aSeed.y) - 0.5) + 0.0001)
    * (2.5 + aSeed.y * 7.0);
  float k = clamp(uReveal * 1.7 - aSeed.y * 0.7, 0.0, 1.0);
  k = 1.0 - pow(1.0 - k, 3.0);
  p = mix(scatter, p, k);

  // Whole system turns slowly; the pointer steers it.
  p.xz *= rot(t * 0.06 + uMouse.x * 0.45);
  p.yz *= rot(0.22 - uMouse.y * 0.3);

  // Light comes from the pointer side: a moving terminator across the dust planet.
  vec3 L = normalize(vec3(uMouse.x * 1.6 + 0.6, uMouse.y * 1.4 + 0.8, 1.1));
  vec3 nrm = normalize(p);
  float lit = g < 0.5 ? max(dot(nrm, L), 0.0) : 0.65;
  // Atmosphere: particles seen edge-on glow, so the silhouette reads as a thin halo of light.
  float rim = pow(1.0 - abs(nrm.z), 4.0);
  float facing = smoothstep(-1.4, 1.2, p.z);

  float depth = 5.4 - p.z;
  vec2 ndc = p.xy * (2.0 / depth) * uScale + uOffset;

  // Pointer parts the dust like a hand through smoke.
  vec2 d = ndc - uMouse * vec2(uAspect, 1.0);
  float dist = length(d);
  ndc += normalize(d + 0.0001) * 0.09 * exp(-dist * dist * 22.0) * uReveal;

  gl_Position = vec4(ndc.x / uAspect, ndc.y, 0.0, 1.0);

  float size = aSeed.w * uDpr * (5.4 / depth) * mix(0.75, 1.0, uScale);
  gl_PointSize = size;

  vec3 gold = vec3(1.0, 0.72, 0.36);
  vec3 cream = vec3(1.0, 0.93, 0.8);
  vec3 col = mix(gold, cream, pow(aSeed.x, 3.0));
  if (g > 0.5 && g < 1.5) col = mix(gold * 0.9, cream, aSeed.x * 0.5);
  if (g > 1.5) col = cream;

  float a = g < 0.5
    ? (0.035 + 1.7 * pow(lit, 2.2) + rim * (0.35 + lit * 1.2)) * facing
    : (g < 1.5 ? 0.8 * facing + 0.18 : 0.3);
  if (g < 0.5) col = mix(col, cream, pow(lit, 3.0) * 0.6);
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
