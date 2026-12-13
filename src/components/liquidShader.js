// Liquid light: three soft pools of gold, oxblood and deep green in black, whose edges pour and
// fold through slow domain-warped noise. One full-screen triangle, drawn at half resolution.
export const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uGold;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

// A soft pool of light centred at c, stretched by r.
float pool(vec2 p, vec2 c, vec2 r) {
  vec2 d = (p - c) / r;
  return exp(-dot(d, d));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float t = uTime * 0.03;

  // Slow domain warp: the pools keep their places but their edges pour and fold like liquid.
  vec2 p = vec2(uv.x * aspect, uv.y) * 1.3;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.7), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.6));
  vec2 w = uv + (r - 0.5) * 0.22 + uPointer * 0.03;

  vec3 green = vec3(0.071, 0.220, 0.173);
  vec3 oxblood = vec3(0.353, 0.078, 0.094);
  vec3 gold = vec3(0.906, 0.722, 0.396);

  float drift = sin(t * 3.0);
  vec3 col = vec3(0.0);
  col += green * 1.75 * pool(w, vec2(0.46, 0.26 + 0.03 * drift), vec2(0.22, 0.26));
  col += oxblood * 1.35 * pool(w, vec2(0.86, 0.42 - 0.03 * drift), vec2(0.24, 0.42));
  col += gold * 0.72 * pool(w, uGold + vec2(0.02 * drift, 0.0), vec2(0.26, 0.3));
  // A faint lit crest where the warp folds, so the light reads as liquid rather than fog.
  float fold = fbm(p * 1.7 + 4.0 * r);
  col += gold * smoothstep(0.62, 0.8, fold) * 0.18 * pool(w, uGold, vec2(0.4, 0.45));

  // The far left stays black for the portrait, the bottom fades into the page.
  col *= smoothstep(0.0, aspect < 1.0 ? 0.06 : 0.32, uv.x) * smoothstep(0.0, 0.18, uv.y);
  gl_FragColor = vec4(min(col, vec3(0.85)), 1.0);
}
`
