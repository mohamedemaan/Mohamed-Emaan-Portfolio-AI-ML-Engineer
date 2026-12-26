/**
 * High-efficiency GLSL shaders for the procedural spiral galaxy,
 * luminous galactic core halo, cosmic dust lanes, and H-II emission knots.
 */

export const GALAXY_STAR_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uMaxPointSize;
  uniform float uSpinSpeed;
  uniform float uOpacity;

  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  attribute float aRadius;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;

    // Subtle differential Keplerian-inspired rotation: inner core spins slightly faster
    float angularRate = uSpinSpeed / (0.65 + aRadius * 0.24);
    float angle = uTime * angularRate;
    float cs = cos(angle);
    float sn = sin(angle);

    vec3 rotated = position;
    rotated.x = position.x * cs - position.z * sn;
    rotated.z = position.x * sn + position.z * cs;

    vec4 mvPosition = modelViewMatrix * vec4(rotated, 1.0);
    float dist = max(1.2, -mvPosition.z);

    // Subtle sparkle without visual strobing
    float twinkle = 0.90 + 0.10 * sin(uTime * 1.45 + aPhase * 6.2831);

    // Inner core awakens slightly before distant spiral arms
    float radialDelay = clamp(aRadius / 16.0, 0.0, 0.45);
    float reveal = smoothstep(radialDelay * 0.65, 1.0, uReveal);

    vAlpha = aAlpha * twinkle * reveal * uOpacity;

    float sizePx = aSize * uPixelRatio * (155.0 / dist);
    gl_PointSize = clamp(sizePx, 1.1, uMaxPointSize);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const GALAXY_STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d2 = dot(uv, uv);
    if (d2 > 0.25) discard;

    float core = exp(-d2 * 48.0);
    float glow = exp(-d2 * 13.0) * 0.56;
    vec3 col = mix(vColor, vec3(1.0, 0.98, 0.95), core * 0.52);

    float alpha = (core + glow) * vAlpha;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const GALAXY_DUST_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d2 = dot(uv, uv);
    if (d2 > 0.25) discard;

    // Ultra-soft Gaussian puff for smooth interstellar cosmic dust
    float puff = exp(-d2 * 9.5);
    float edgeFade = smoothstep(0.25, 0.06, d2);
    float alpha = puff * edgeFade * vAlpha;

    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const CORE_HALO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CORE_HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uReveal;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uInnerColor;
  uniform vec3 uMidColor;
  uniform vec3 uOuterColor;

  varying vec2 vUv;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    // Subtle organic breathing pulse
    float pulse = 0.96 + 0.04 * sin(uTime * 0.85);

    float innerCore = exp(-r * r * 18.0);
    float midGlow = exp(-r * r * 5.2);
    float outerAura = exp(-r * r * 1.9) * smoothstep(1.0, 0.15, r);

    vec3 color = uOuterColor * outerAura * 0.52;
    color += uMidColor * midGlow * 0.68;
    color += uInnerColor * innerCore * 1.35;

    float alpha = (innerCore * 0.95 + midGlow * 0.52 + outerAura * 0.28) * uReveal * uIntensity * pulse;
    gl_FragColor = vec4(color * pulse, clamp(alpha, 0.0, 1.0));
  }
`;
