/**
 * Inverted sky-dome shader for deep abyssal space.
 * Avoids flat dead black by introducing an ultra-subtle cosmic gradient
 * aligned along a tilted galactic band in deep obsidian, indigo, and violet.
 */

export const DEEP_SPACE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const DEEP_SPACE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uReveal;
  uniform float uTime;

  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);

    // Pure black baseline so Scene 01 opens and holds on crisp deep space
    vec3 voidBlack = vec3(0.0, 0.0, 0.0);
    vec3 deepPlum = vec3(0.022, 0.008, 0.032);
    vec3 faintMagenta = vec3(0.042, 0.012, 0.048);
    vec3 faintIndigo = vec3(0.012, 0.018, 0.048);

    // Subtle tilted galactic plane band (only appears softly during Scenes 02-03)
    float planeDist = abs(dot(dir, normalize(vec3(0.32, 0.86, 0.39))));
    float band = exp(-planeDist * planeDist * 6.5);

    // Extremely slow directional shimmer across deep background
    float azimuth = atan(dir.z, dir.x);
    float magentaPocket = 0.5 + 0.5 * sin(azimuth * 2.0 + dir.y * 2.4 + uTime * 0.03);
    float indigoPocket = 0.5 + 0.5 * cos(azimuth * 3.0 - dir.y * 1.8 - uTime * 0.02);

    vec3 spaceColor = voidBlack;
    spaceColor += deepPlum * (band * 0.72);
    spaceColor += faintMagenta * (band * magentaPocket * 0.56);
    spaceColor += faintIndigo * (band * indigoPocket * 0.36);

    // Reveal gently from total pitch black
    float reveal = clamp(uReveal, 0.0, 1.0);
    vec3 graded = mix(vec3(0.0), spaceColor, reveal * reveal);

    gl_FragColor = vec4(graded, 1.0);
  }
`;
