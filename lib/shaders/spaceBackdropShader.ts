/**
 * Skybox GLSL procedural leve para o espaço profundo (1 draw call, BackSide sphere).
 * Renderiza: vácuo azul-noite profundo, faixa diagonal da Via Láctea com poeira escura,
 * brilho quente do núcleo galáctico, nebulosas frias discretas e campo estelar fino.
 */

export const SPACE_BACKDROP_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SPACE_BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);

    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
  }

  float fbm3(vec3 p) {
    float val = 0.0;
    float amp = 0.55;
    for (int i = 0; i < 4; i++) {
      val += amp * noise3(p);
      p = p * 2.07 + vec3(13.1, 7.7, 5.3);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec3 d = normalize(vDir);

    // Base do vácuo espacial profundo (#03050F -> #0B1026)
    vec3 deepVoid = vec3(0.012, 0.02, 0.059);
    vec3 horizonBlue = vec3(0.043, 0.063, 0.149);
    float elev = clamp(1.0 - abs(d.y), 0.0, 1.0);
    vec3 col = mix(deepVoid, horizonBlue, pow(elev, 2.2) * 0.65);

    // Plano galáctico inclinado (~32 graus)
    vec3 galNormal = normalize(vec3(0.46, 0.81, 0.36));
    float galDist = abs(dot(d, galNormal));
    float bandMask = exp(-galDist * galDist * 18.0);

    float nWide = fbm3(d * 3.8 + vec3(1.2, -0.7, 2.1));
    float nDust = fbm3(d * 7.6 + vec3(-2.3, 1.9, 0.4));
    float dustLane = smoothstep(0.42, 0.72, nDust) * exp(-galDist * galDist * 42.0);

    // Nebulosas sutis ciano/índigo ao longo da faixa galáctica
    vec3 nebCyan = vec3(0.11, 0.33, 0.52);
    vec3 nebIndigo = vec3(0.16, 0.14, 0.38);
    vec3 nebColor = mix(nebIndigo, nebCyan, smoothstep(0.32, 0.78, nWide));
    col += nebColor * bandMask * nWide * 0.42;

    // Núcleo galáctico quente em direção fixa
    vec3 coreDir = normalize(vec3(-0.32, 0.12, -0.94));
    float coreGlow = pow(max(0.0, dot(d, coreDir)), 10.0);
    vec3 coreWarm = vec3(0.76, 0.56, 0.36);
    col += coreWarm * coreGlow * 0.38 * (0.65 + 0.35 * nWide);

    // Faixa sutil de poeira interestelar escura
    col *= (1.0 - dustLane * 0.52);

    // Nebulosa remota fria oposta
    vec3 auxDir = normalize(vec3(0.72, -0.22, 0.65));
    float auxGlow = pow(max(0.0, dot(d, auxDir)), 6.0);
    col += vec3(0.07, 0.24, 0.42) * auxGlow * (0.4 + 0.6 * nWide) * 0.26;

    // Micro-estrelas circulares suaves com distância radial dentro da célula (zero blocos quadrados!)
    vec3 starGrid = d * 230.0;
    vec3 starCell = floor(starGrid);
    float sRand = hash31(starCell);
    if (sRand > 0.986) {
      vec3 jitter = (vec3(
        hash31(starCell + 3.7),
        hash31(starCell + 9.1),
        hash31(starCell + 15.3)
      ) - 0.5) * 0.46;
      float radialDist = length(fract(starGrid) - vec3(0.5) - jitter);
      float radialFalloff = smoothstep(0.21, 0.02, radialDist);
      float brightness = smoothstep(0.986, 0.9998, sRand);
      vec3 sTint = mix(vec3(0.78, 0.88, 1.0), vec3(1.0, 0.92, 0.76), hash31(starCell + 19.3));
      col += sTint * radialFalloff * (0.45 + brightness * 1.15) * (0.65 + 0.35 * bandMask);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;
