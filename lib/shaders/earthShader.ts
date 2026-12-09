/**
 * Shaders GLSL autorais da Terra (Estágio D1.5 — Momento de Assinatura #1).
 *
 * Renderiza em tempo real na GPU:
 * - Continentes procedurais (FBM 3D sem emenda polar), calotas polares e oceanos;
 * - Nuvens em deriva independente com leve atenuação sobre o solo;
 * - Ciclo dia/noite com luzes urbanas em âmbar (#F2A23A) apenas no lado noturno continental sem nuvens;
 * - Brilho especular solar nos oceanos e espalhamento atmosférico Fresnel azul/crepúsculo;
 * - Casca atmosférica externa (BackSide additive) desativada no Modo leve.
 */

export const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vLocalNormal = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform float uLiteMode;
  uniform float uHighlight;

  varying vec3 vLocalNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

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
    for (int i = 0; i < 5; i++) {
      if (lite && i >= 3) break;
      sum += amp * noise3(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.3);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    bool isLite = uLiteMode > 0.5;
    vec3 q = normalize(vLocalNormal);
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 L = normalize(uSunDir);

    // Continentes, relevo e calotas polares
    float landNoise = fbm(q * 2.55 + vec3(3.1, 1.4, 2.7), isLite);
    float coastMask = smoothstep(0.495, 0.535, landNoise);
    float polarCap = smoothstep(0.79, 0.91, abs(q.y) + 0.075 * noise3(q * 5.2));

    // Oceanos com variação de profundidade e biomas continentais sobrios
    float bathy = noise3(q * 7.5);
    vec3 deepOcean = vec3(0.014, 0.058, 0.145);
    vec3 shallowOcean = vec3(0.032, 0.175, 0.345);
    vec3 oceanCol = mix(deepOcean, shallowOcean, bathy * 0.65);

    vec3 forestCol = vec3(0.095, 0.215, 0.105);
    vec3 aridCol = vec3(0.37, 0.295, 0.195);
    vec3 highlandCol = vec3(0.46, 0.44, 0.41);
    vec3 landCol = mix(forestCol, aridCol, smoothstep(0.52, 0.72, landNoise));
    landCol = mix(landCol, highlandCol, smoothstep(0.72, 0.86, landNoise));

    vec3 surface = mix(oceanCol, landCol, coastMask);
    surface = mix(surface, vec3(0.89, 0.92, 0.96), polarCap);

    // Camada de nuvens em movimento independente
    vec3 cloudCoord = q * 3.15 + vec3(uTime * 0.018, uTime * 0.004, -uTime * 0.012);
    float cloudRaw = fbm(cloudCoord + vec3(9.4, 2.1, 6.3), isLite);
    float clouds = smoothstep(0.51, 0.76, cloudRaw);

    // Iluminação solar + crepúsculo no terminador
    float ndotl = dot(N, L);
    float diffuse = smoothstep(-0.08, 0.85, ndotl);
    float nightMask = 1.0 - smoothstep(-0.16, 0.14, ndotl);
    float twilight = smoothstep(-0.18, 0.02, ndotl) * (1.0 - smoothstep(0.02, 0.22, ndotl));

    // Superfície iluminada + sombra suave sob nuvens densas
    vec3 daySurface = surface * (1.0 - clouds * 0.18);
    vec3 cloudLit = vec3(0.95, 0.97, 1.0) * (0.04 + diffuse * 1.08);
    vec3 combined = mix(daySurface * (0.028 + diffuse * 1.12), cloudLit, clouds * 0.84);

    // Reflexo especular solar nos oceanos livres de nuvens
    vec3 H = normalize(L + V);
    float specAngle = max(dot(N, H), 0.0);
    float oceanSpec =
      pow(specAngle, 46.0) *
      (1.0 - coastMask) *
      (1.0 - polarCap) *
      (1.0 - clouds * 0.9) *
      smoothstep(0.0, 0.25, ndotl) *
      0.68;
    combined += oceanSpec * vec3(0.86, 0.93, 1.0);

    // Luzes de cidades em âmbar no lado da noite (concentradas em continentes temperados)
    float urbanCluster = noise3(q * 34.0) * noise3(q * 13.0 + vec3(4.2));
    float latitudeBand = 1.0 - smoothstep(0.55, 0.82, abs(q.y));
    float cities =
      smoothstep(0.36, 0.66, urbanCluster) *
      smoothstep(0.525, 0.56, landNoise) *
      (1.0 - polarCap) *
      latitudeBand *
      (1.0 - clouds * 0.85) *
      nightMask;
    combined += vec3(0.98, 0.63, 0.22) * cities * 2.15;

    // Espalhamento atmosférico (Fresnel azul no dia + toque quente no terminador)
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);
    vec3 dayAtmo = vec3(0.24, 0.56, 0.98);
    vec3 sunsetAtmo = vec3(0.95, 0.54, 0.22);
    vec3 atmoColor = mix(dayAtmo, sunsetAtmo, twilight * 0.55);
    combined += atmoColor * fresnel * (0.22 + diffuse * 1.15);

    // Realce discreto em hover/foco (sem brilho excessivo)
    combined += vec3(0.9, 0.58, 0.23) * fresnel * uHighlight * 0.35;

    gl_FragColor = vec4(combined, 1.0);
  }
`;

export const EARTH_ATMO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const EARTH_ATMO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 L = normalize(uSunDir);

    // Casca renderizada em BackSide: intensidade cresce próximo à borda tangencial
    float viewDot = dot(-N, V);
    float rim = pow(clamp(0.68 - viewDot, 0.0, 1.0), 3.2);
    float sunSide = clamp(dot(N, L) * 0.55 + 0.55, 0.08, 1.0);
    vec3 col = mix(vec3(0.16, 0.42, 0.92), vec3(0.36, 0.68, 1.0), sunSide);

    gl_FragColor = vec4(col, rim * sunSide * 0.62);
  }
`;
