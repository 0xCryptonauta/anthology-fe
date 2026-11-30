import type { QrLoadingAnimation } from "./qrLoadingAnimations";

/**
 * Fragment prelude shared by the scan loading animations.
 *
 * The preview canvas is the same size as the camera element, whose video is
 * rendered with object-fit: cover. `coverUv` mirrors that crop so the overlay
 * lines up with the frames the decoder is reading.
 */
export const QR_LOADING_FRAGMENT_PRELUDE = `
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_video;
uniform vec2 u_resolution;
uniform vec2 u_videoSize;
uniform float u_progress;
uniform float u_time;

float luma(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

vec3 desat(vec3 cam) {
  return vec3(luma(cam)) * 0.05 + vec3(0.002, 0.005, 0.007);
}

vec3 reveal(vec3 cam, float coverage) {
  return mix(desat(cam), cam, clamp(coverage, 0.0, 1.0));
}

vec2 coverUv(vec2 uv) {
  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float videoAspect = u_videoSize.x / max(u_videoSize.y, 1.0);
  vec2 scale = vec2(1.0);

  if (canvasAspect > videoAspect) {
    scale.y = videoAspect / canvasAspect;
  } else {
    scale.x = canvasAspect / videoAspect;
  }

  return (uv - 0.5) * scale + 0.5;
}

vec3 cameraColor(vec2 uv) {
  return texture(u_video, coverUv(uv)).rgb;
}
`;

/**
 * Scratch card rendering. The baked mask decides whether the reveal order is
 * diagonal (Scratch card) or uniformly random (Random scratch).
 */
const SCRATCH_SHADER = `
uniform sampler2D u_scratch;

void main() {
  vec3 cam = cameraColor(v_uv);

  vec4 scratch = texture(u_scratch, v_uv);
  float order = scratch.r;
  float mask = smoothstep(0.25, 0.75, scratch.g);
  float visible = smoothstep(order, order + 0.015, u_progress);
  float coverage = mask * visible;

  float coat = fbm(v_uv * 52.0 + vec2(3.7, 8.1));
  vec3 dark = vec3(0.010, 0.014, 0.017) * (0.55 + 0.9 * coat);
  vec3 base = mix(dark, cam, coverage);

  float fresh =
    max(0.0, 1.0 - abs(order - u_progress) * 18.0) * mask * visible;
  fresh *= 1.0 - smoothstep(0.96, 1.0, u_progress);
  base += vec3(0.55, 0.66, 0.60) * fresh * 0.18;

  outColor = vec4(base, 1.0);
}
`;

export const QR_LOADING_SHADERS: Record<QrLoadingAnimation, string> = {
  "ink-bloom": `
void main() {
  vec3 cam = cameraColor(v_uv);
  vec2 p = v_uv - 0.5;

  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  p.x *= aspect;
  float maxDist = length(vec2(0.5 * aspect, 0.5));

  vec2 q = p * 2.4;
  float n = fbm(q + fbm(q * 1.8 + u_time * 0.03));

  float radius = u_progress * 1.02;
  float noiseAmp = 0.24 * (1.0 - smoothstep(0.82, 1.0, u_progress));
  float edge = radius + (n - 0.5) * noiseAmp;
  float dist = length(p) / maxDist;
  float coverage = 1.0 - smoothstep(edge - 0.02, edge + 0.02, dist);
  float inkEdge = exp(-abs(dist - edge) * 16.0);

  vec3 base = reveal(cam, coverage);
  vec3 ink = mix(vec3(0.02, 0.07, 0.08), vec3(0.08, 0.30, 0.28), n);
  base = mix(base, ink, coverage * 0.35);
  base = mix(base, vec3(0.02, 0.10, 0.11), inkEdge * 0.65);
  base += vec3(0.15, 0.90, 0.70) * inkEdge * 0.28;

  float rings = 0.5 + 0.5 * sin(dist * 26.0 - u_time * 1.2);
  base += vec3(0.02, 0.12, 0.10) * rings * coverage * 0.18;
  base = mix(base, cam, smoothstep(0.90, 1.0, u_progress) * 0.60);

  outColor = vec4(base, 1.0);
}
`,
  scratch: SCRATCH_SHADER,
  "random-scratch": SCRATCH_SHADER,
  "ascii-bloom": `
uniform sampler2D u_ascii;

void main() {
  vec3 cam = cameraColor(v_uv);

  // The receiver preview is only ~300px wide, so use a fixed 56-column grid
  // instead of the spike's device-pixel cell control.
  const float columns = 56.0;
  float rows = max(
    8.0,
    floor(columns * u_resolution.y / max(u_resolution.x, 1.0) / 1.6)
  );
  vec2 grid = vec2(columns, rows);
  vec2 gridPos = clamp(v_uv * grid, vec2(0.0), grid - vec2(0.001));
  vec2 cell = floor(gridPos);
  vec2 local = fract(gridPos);
  vec2 uvCenter = (cell + 0.5) / grid;
  vec2 quarter = 0.25 / grid;

  vec3 c0 = cameraColor(uvCenter + vec2(-quarter.x, -quarter.y));
  vec3 c1 = cameraColor(uvCenter + vec2(quarter.x, -quarter.y));
  vec3 c2 = cameraColor(uvCenter + vec2(-quarter.x, quarter.y));
  vec3 c3 = cameraColor(uvCenter + vec2(quarter.x, quarter.y));
  vec3 cellColor = (c0 + c1 + c2 + c3) * 0.25;

  float lum = clamp(pow(luma(cellColor), 0.55) * 1.08, 0.0, 0.999);
  float glyph = floor(lum * 10.0);
  vec2 atlasUv = vec2((glyph + local.x) / 10.0, local.y);
  float glyphMask = texture(u_ascii, atlasUv).r;

  vec3 asciiColor = clamp(cellColor * 1.35 + 0.04, 0.0, 1.0);
  vec3 asciiFrame = asciiColor * (lum * 0.16 + 0.84 * glyphMask);
  asciiFrame = mix(asciiFrame, vec3(0.0), 0.08);

  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = v_uv - 0.5;
  p.x *= aspect;
  float maxDist = length(vec2(0.5 * aspect, 0.5));
  vec2 q = p * 2.4;
  float n = fbm(q + fbm(q * 1.8 + u_time * 0.03));

  float radius = u_progress * 1.08;
  float edge = radius + (n - 0.5) * 0.24;
  float dist = length(p) / maxDist;
  float coverage = 1.0 - smoothstep(edge - 0.03, edge + 0.03, dist);
  coverage *= smoothstep(0.0, 0.02, u_progress);

  float rim = exp(-abs(dist - edge) * 16.0);
  rim *= smoothstep(0.0, 0.02, u_progress);
  rim *= 1.0 - smoothstep(0.98, 1.0, u_progress);

  vec3 base = mix(cam, asciiFrame, coverage);
  vec3 rimColor = clamp(cellColor * 1.5 + 0.12, 0.0, 1.0);
  base += rimColor * rim * 0.18;

  outColor = vec4(base, 1.0);
}
`,
};
