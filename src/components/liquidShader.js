// Liquid light on black satin: three soft pools of gold, oxblood and deep green, whose edges pour
// through slow domain-warped noise, falling on a sheet of black silk whose folds catch the light.
// One full-screen triangle, drawn at half resolution.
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
// The three colours of light: A pools low, B on the right, C (the brightest) where uGold says.
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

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

// Height of the silk: two long, crossing swells, bent by the warp so the folds drape.
float silk(vec2 a, float t) {
  return 0.62 * sin(a.x * 3.4 + a.y * 1.6 + t * 1.6) + 0.38 * sin(-a.x * 1.3 + a.y * 4.6 - t * 1.1);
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

  vec3 green = uColA;
  vec3 oxblood = uColB;
  vec3 gold = uColC;

  float drift = sin(t * 3.0);
  // On a tall phone screen the pools are measured in square units and moved to the corners,
  // so they stay round soft pools instead of stretching into vertical stripes.
  float port = step(aspect, 1.0);
  vec2 k = mix(vec2(1.0), vec2(aspect, 1.0), port);
  vec2 wk = w * k;
  vec3 col = vec3(0.0);
  col += green * mix(1.75, 1.6, port) * pool(wk, mix(vec2(0.46, 0.26), vec2(0.12, 0.3), port) * k + vec2(0.0, 0.03 * drift), mix(vec2(0.22, 0.26), vec2(0.3, 0.2), port));
  col += oxblood * mix(1.35, 1.9, port) * pool(wk, mix(vec2(0.86, 0.42), vec2(0.96, 0.6), port) * k - vec2(0.0, 0.03 * drift), mix(vec2(0.24, 0.42), vec2(0.28, 0.22), port));
  col += gold * mix(0.72, 0.55, port) * pool(wk, (uGold + vec2(0.02 * drift, 0.0)) * k, mix(vec2(0.26, 0.3), vec2(0.3, 0.18), port));
  // A faint lit crest where the warp folds, so the light reads as liquid rather than fog.
  float fold = fbm(p * 1.7 + 4.0 * r);
  col += gold * smoothstep(0.62, 0.8, fold) * 0.18 * pool(wk, uGold * k, vec2(0.4, 0.45));

  // Black satin: shade each fold by its slope and let its crest catch a glossy highlight that
  // takes the colour of the light falling on it, plus a faint neutral sheen where no light falls.
  vec2 sw = vec2(uv.x * aspect, uv.y) + (q - 0.5) * 1.1 + (r - 0.5) * 0.5;
  float e = 0.01;
  float dx = silk(sw + vec2(e, 0.0), t) - silk(sw - vec2(e, 0.0), t);
  float dy = silk(sw + vec2(0.0, e), t) - silk(sw - vec2(0.0, e), t);
  vec3 n = normalize(vec3(-dx, -dy, 2.0 * e * 2.2));
  vec3 l = normalize(vec3(0.45, 0.6, 0.65));
  float shade = 0.3 + 0.95 * max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 14.0);
  col = col * shade + spec * (min(col, vec3(0.3)) * 1.9 + vec3(0.09, 0.085, 0.08));

  // On phones the portrait sits right on the light, so the colour is a little calmer there.
  col = mix(col, vec3(dot(col, vec3(0.3, 0.55, 0.15))), 0.15 * port) * mix(1.0, 0.9, port);

  // The far left stays black for the portrait, the bottom fades into the page.
  col *= smoothstep(0.0, aspect < 1.0 ? 0.06 : 0.32, uv.x) * smoothstep(0.0, 0.18, uv.y);
  gl_FragColor = vec4(min(col, vec3(0.85)), 1.0);
}
`
