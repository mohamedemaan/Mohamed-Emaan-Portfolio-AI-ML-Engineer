/**
 * Lightweight procedural GLSL nebula cloud shader.
 *
 * Uses a fast 2D value-noise fBM capped at 2-3 octaves (controlled via
 * uOctaves) so integrated AMD Athlon graphics render large soft cosmic clouds
 * with minimal fragment cost and zero post-processing passes.
 */

export const NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uOctaves;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorAccent;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);

    for (int i = 0; i < 3; i++) {
      if (float(i) >= uOctaves) break;
      value += amp * valueNoise(p);
      p = rot * p * 2.03 + vec2(13.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float radius = length(centered);
    if (radius > 1.0) discard;

    // Soft organic circular falloff so plane borders never show
    float mask = smoothstep(1.0, 0.22, radius);
    mask *= mask;

    vec2 drift = vec2(uTime * 0.014, -uTime * 0.009);
    vec2 baseUv = centered * 2.35 + vec2(uSeed * 3.17, uSeed * 1.91) + drift;

    // Mild domain warp for wispy interstellar filaments
    float warp = fbm(baseUv * 0.78 - drift * 0.6);
    float density = fbm(baseUv + vec2(warp * 1.15, -warp * 0.85));

    float cloud = smoothstep(0.28, 0.84, density) * mask;
    float filament = smoothstep(0.56, 0.90, density) * mask;

    vec3 col = mix(uColorPrimary, uColorSecondary, clamp(warp * 1.25, 0.0, 1.0));
    col = mix(col, uColorAccent, filament * 0.72);

    float alpha = cloud * uOpacity * uReveal;
    gl_FragColor = vec4(col, alpha);
  }
`;
