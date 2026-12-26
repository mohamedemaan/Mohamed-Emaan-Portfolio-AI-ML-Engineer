/**
 * Multi-layer starfield shaders with natural size/brightness variation,
 * subtle scintillation (twinkling), and crisp optical diffraction glints
 * reserved for the brightest hero stars.
 */

export const STARFIELD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uMaxPointSize;
  uniform float uTwinkleStrength;

  attribute float aSize;
  attribute float aPhase;
  attribute float aBrightness;
  attribute float aHero;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vHero;
  varying float vTwinkle;

  void main() {
    vColor = color;
    vHero = aHero;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPosition.z);

    // Organic asynchronous scintillation
    float waveA = sin(uTime * (0.9 + aPhase * 0.14) + aPhase * 6.2831);
    float waveB = sin(uTime * (2.1 + aPhase * 0.25) + aPhase * 13.7);
    float twinkle = 1.0 + uTwinkleStrength * (waveA * 0.18 + waveB * 0.08);
    vTwinkle = clamp(twinkle, 0.65, 1.32);

    // Slight staggered awakening so bright stars appear first out of darkness
    float threshold = mix(0.32, 0.0, aBrightness * 0.85);
    float localReveal = smoothstep(threshold, 1.0, uReveal);
    vAlpha = localReveal * aBrightness * vTwinkle;

    float attenuated = aSize * uPixelRatio * (180.0 / dist);
    gl_PointSize = clamp(attenuated * (0.88 + 0.12 * vTwinkle), 1.0, uMaxPointSize);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vHero;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Hot white core + soft exponential halo
    float core = exp(-d * d * 58.0);
    float halo = exp(-d * d * 10.5) * 0.52;

    // Subtle 4-point optical diffraction spikes strictly on hero stars
    float spikeX = exp(-abs(uv.y) * 34.0) * exp(-abs(uv.x) * 6.5);
    float spikeY = exp(-abs(uv.x) * 34.0) * exp(-abs(uv.y) * 6.5);
    float spikes = (spikeX + spikeY) * vHero * 0.42;

    float intensity = core + halo + spikes;
    vec3 finalColor = mix(vColor, vec3(1.0, 0.99, 1.0), core * 0.72);
    float alpha = clamp(intensity * vAlpha, 0.0, 1.0);

    gl_FragColor = vec4(finalColor * (1.0 + vHero * 0.25 * vTwinkle), alpha);
  }
`;
