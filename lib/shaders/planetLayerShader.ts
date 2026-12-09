/**
 * Shaders GLSL procedurais para o corte interno de camadas planetárias (Camadas 3D).
 * Substitui cores chapadas por texturas geológicas realistas em 3D:
 * - Núcleo interno incandescente (mode = 0)
 * - Núcleo externo fundido / hidrogênio metálico com correntes de convecção (mode = 1)
 * - Manto rochoso / oceano de gelo com granulação mineral e veios térmicos (mode = 2)
 */

export const LAYER_INTERIOR_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const LAYER_INTERIOR_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform float uTime;
  uniform float uMode; // 0 = nucleo incandescente, 1 = fundido/convectivo, 2 = manto/crosta rochosa
  uniform float uHighlight;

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
        mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
        mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
        mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.15 + vec3(3.1, 1.7, 2.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.65, 0.55, 0.72));
    float diff = max(dot(N, L), 0.0) * 0.72 + 0.34;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    vec3 p = vLocalPos * 2.8;
    float n1 = fbm(p + vec3(uTime * 0.05, -uTime * 0.03, 0.0));
    float n2 = fbm(p * 2.4 + vec3(n1 * 1.4));

    vec3 col;
    if (uMode < 0.5) {
      // Núcleo interno incandescente com brilho térmico pulsante
      float coreHot = smoothstep(0.28, 0.78, n2);
      col = mix(uBaseColor, uAccentColor, coreHot);
      col *= (1.12 + 0.12 * sin(uTime * 1.8));
      col += uAccentColor * rim * 0.45;
    } else if (uMode < 1.5) {
      // Camada líquida convectiva / magma / hidrogênio metálico
      float veins = smoothstep(0.42, 0.74, n2);
      col = mix(uBaseColor * 0.72, uAccentColor * 1.15, veins);
      col *= diff;
      col += uAccentColor * veins * 0.35;
    } else {
      // Manto rochoso / camada mineral com relevo orgânico e calor profundo
      float grain = smoothstep(0.25, 0.8, n1 * 0.65 + n2 * 0.35);
      float crack = smoothstep(0.62, 0.85, n2);
      col = mix(uBaseColor * 0.68, uBaseColor * 1.18, grain);
      col = mix(col, uAccentColor, crack * 0.38);
      col *= diff;
    }

    // Realce limpo e contido quando a camada está selecionada
    col += mix(uAccentColor, vec3(0.36, 0.88, 0.92), 0.45) * (0.14 + rim * 0.55) * uHighlight;

    gl_FragColor = vec4(col, 1.0);
  }
`;
