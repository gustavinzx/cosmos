/**
 * Shaders GLSL autorais do Sol (Estágio D1.5 — Momento de Assinatura #5).
 *
 * - Fotosfera com granulação convectiva 3D animada e escurecimento de bordo (limb darkening);
 * - Corona radial + proeminências/arco de CME animados dinamicamente quando dados reais
 *   (NASA DONKI ou NOAA SWPC GOES) reportam erupção classe M/X ou CME direcionada à Terra.
 */

export const SUN_SURFACE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const SUN_SURFACE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uActivity;   // 0.0 = calmo, 0.55 = classe M, 1.0 = classe X / CME direcionada à Terra
  uniform float uLiteMode;

  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i + vec3(0.0, 0.0, 0.0)), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p, bool lite) {
    float amp = 0.5;
    float sum = 0.0;
    for (int i = 0; i < 4; i++) {
      if (lite && i >= 2) break;
      sum += amp * noise3(p);
      p = p * 2.12 + vec3(3.1, 1.7, 5.4);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    bool isLite = uLiteMode > 0.5;
    vec3 q = normalize(vLocalPos);
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float flowSpeed = 0.14 + uActivity * 0.22;
    vec3 warp = vec3(
      noise3(q * 3.2 + vec3(uTime * flowSpeed, 0.0, 0.0)),
      noise3(q * 3.2 + vec3(0.0, uTime * flowSpeed * 0.8, 2.3)),
      noise3(q * 3.2 + vec3(4.1, 0.0, -uTime * flowSpeed))
    );

    // Granulação convectiva solar em múltiplas escalas
    float granules = fbm(q * 6.5 + warp * 0.75 + vec3(uTime * 0.05), isLite);
    float fineCells = isLite ? 0.5 : noise3(q * 18.0 - warp * 1.1);
    float plasma = mix(granules, fineCells, 0.28);

    // Regiões ativas (plages brilhantes / manchas escuras) moduladas pela telemetria real
    float activeRegion = smoothstep(0.66 - uActivity * 0.16, 0.88, granules);
    float sunspot = smoothstep(0.27, 0.15, granules) * (0.35 + uActivity * 0.45);

    // Escurecimento de bordo (limb darkening físico)
    float mu = clamp(dot(N, V), 0.0, 1.0);
    float limb = pow(mu, 0.46);

    vec3 deepOrange = vec3(0.64, 0.19, 0.04);
    vec3 amberPlasma = vec3(0.94, 0.57, 0.19);
    vec3 hotCore = vec3(1.0, 0.93, 0.76);

    vec3 col = mix(deepOrange, amberPlasma, smoothstep(0.22, 0.62, plasma));
    col = mix(col, hotCore, smoothstep(0.58, 0.92, plasma) * limb);
    col = mix(col, vec3(0.22, 0.06, 0.02), sunspot);

    // Pulso quente em regiões ativas durante erupções M/X
    float flarePulse = 0.5 + 0.5 * sin(uTime * 3.2 + q.x * 6.0);
    col += vec3(1.0, 0.84, 0.52) * activeRegion * uActivity * (0.45 + 0.55 * flarePulse);

    // Brilho de cromosfera na borda tangencial
    float rim = pow(1.0 - mu, 2.8);
    col += vec3(0.95, 0.44, 0.12) * rim * (0.55 + uActivity * 0.55);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const SUN_CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SUN_CORONA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uActivity;
  uniform float uHasCme;

  varying vec2 vUv;

  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x);

    // Coroa suave + filamentos radiais discretos
    float radialGlow = pow(max(0.0, 1.0 - r), 2.8);
    float streamers = noise2(vec2(angle * 4.5 + uTime * 0.08, r * 3.5 - uTime * 0.18));
    float prominence = smoothstep(0.32, 0.44, r) * (1.0 - smoothstep(0.44, 0.68, r)) * streamers;

    // Ejeção de Massa Coronal (CME) animada quando dados reais indicam evento M/X ou direcionado à Terra
    float cmeArc = 0.0;
    if (uHasCme > 0.5 || uActivity > 0.45) {
      float wavePhase = fract(uTime * 0.22);
      float waveRadius = 0.34 + wavePhase * 0.62;
      float ring = exp(-pow((r - waveRadius) * 14.0, 2.0)) * (1.0 - wavePhase);
      // Direciona a ejeção para o quadrante direito-superior (direção simbólica da eclíptica)
      float dirMask = smoothstep(-0.15, 0.85, cos(angle - 0.38));
      cmeArc = ring * dirMask * (0.45 + 0.55 * streamers) * max(uActivity, uHasCme);
    }

    vec3 col = mix(vec3(0.95, 0.56, 0.18), vec3(1.0, 0.88, 0.65), radialGlow);
    col += vec3(1.0, 0.72, 0.3) * cmeArc * 1.4;

    float alpha = radialGlow * (0.42 + uActivity * 0.22) + prominence * (0.22 + uActivity * 0.3) + cmeArc * 0.75;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;
