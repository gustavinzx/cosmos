"use client";

import { Outlines } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { classifyPlanet } from "@/lib/exoplanets/classify-planet";
import type { Exoplanet } from "@/types/nasa";

const PLANET_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  void main() {
    vLocalPos = normalize(position);
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorDark;
  uniform vec3 uColorMid;
  uniform vec3 uColorHigh;
  uniform vec3 uColorAccent;
  uniform vec3 uStarColor;
  uniform vec3 uLightDir;
  uniform float uSeed;
  uniform float uShaderMode;
  uniform float uEmissive;
  uniform float uHaze;
  uniform float uTidallyLocked;
  uniform float uHasPolarCaps;

  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = p * 2.06 + vec3(1.7, 9.2, 4.3);
      amplitude *= 0.5;
    }
    return value;
  }

  float ridged(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(noise(p) * 2.0 - 1.0);
      v += a * n * n;
      p = p * 2.15 + vec3(3.1, 1.9, 5.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = normalize(vLocalPos);
    vec3 seedOffset = vec3(uSeed * 0.37, uSeed * 0.71, uSeed * 0.19);
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uLightDir);

    float ndotl = dot(N, L);
    float diffuse = max(ndotl, 0.0);
    float rim = max(dot(N, V), 0.0);
    float fresnel = pow(clamp(1.0 - rim, 0.0, 1.0), 2.6);

    vec3 surface = uColorMid;
    vec3 emission = vec3(0.0);
    int mode = int(uShaderMode + 0.5);

    if (mode == 0) {
      // 0: Rochoso frio / gelado — crosta congelada, fraturas e amplas calotas
      float base = fbm(p * 3.1 + seedOffset);
      float cracks = ridged(p * 5.8 + seedOffset * 1.4);
      surface = mix(uColorDark, uColorMid, smoothstep(0.24, 0.62, base));
      surface = mix(surface, uColorHigh, smoothstep(0.55, 0.84, base));
      surface = mix(surface, uColorAccent, smoothstep(0.68, 0.90, cracks) * 0.55);
      float iceSheet = smoothstep(0.52, 0.88, abs(p.y) + (base - 0.5) * 0.28);
      surface = mix(surface, uColorAccent, iceSheet * 0.62);
    } else if (mode == 1) {
      // 1: Rochoso temperado — oceanos, continentes, nuvens discretas e calotas polares
      float cont = fbm(p * 3.0 + seedOffset);
      float detail = fbm(p * 7.5 + seedOffset * 1.6);
      float elevation = mix(cont, detail, 0.25);
      float landMask = smoothstep(0.47, 0.53, elevation);
      vec3 ocean = mix(uColorDark * 0.85, uColorDark * 1.25, smoothstep(0.2, 0.48, elevation));
      vec3 land = mix(uColorMid, uColorHigh, smoothstep(0.54, 0.78, elevation));
      surface = mix(ocean, land, landMask);

      // Nuvens sutis sobre continentes e oceanos
      float clouds = fbm(p * 4.4 + seedOffset * 2.1 + vec3(0.0, 2.3, 1.1));
      float cloudMask = smoothstep(0.58, 0.78, clouds);
      surface = mix(surface, uColorAccent, cloudMask * 0.48);

      // Calotas polares proporcionais
      if (uHasPolarCaps > 0.5) {
        float pole = smoothstep(0.76, 0.93, abs(p.y) + (cont - 0.5) * 0.16);
        surface = mix(surface, uColorAccent, pole * 0.72);
      }
    } else if (mode == 2) {
      // 2: Rochoso quente / lava — crosta vulcânica com fissuras incandescentes
      float crust = fbm(p * 3.6 + seedOffset);
      float fissures = ridged(p * 5.2 + seedOffset * 1.3);
      surface = mix(uColorDark, uColorMid, smoothstep(0.28, 0.68, crust));
      if (uEmissive > 0.25) {
        float lavaMask = smoothstep(0.60, 0.84, fissures);
        surface = mix(surface, uColorHigh, lavaMask * 0.65);
        float coreLava = smoothstep(0.76, 0.92, fissures);
        vec3 glowColor = mix(uColorHigh, uColorAccent, coreLava);
        emission = glowColor * lavaMask * uEmissive * (0.55 + 0.45 * (1.0 - diffuse));
      } else {
        surface = mix(surface, uColorHigh, smoothstep(0.55, 0.82, crust));
      }
    } else if (mode == 3) {
      // 3: Super-Terra — relevo rochoso denso com cobertura atmosférica mais espessa
      float terrain = fbm(p * 3.4 + seedOffset);
      float ridges = ridged(p * 6.0 + seedOffset * 1.1);
      float h = mix(terrain, ridges, 0.30);
      surface = mix(uColorDark, uColorMid, smoothstep(0.28, 0.56, h));
      surface = mix(surface, uColorHigh, smoothstep(0.56, 0.80, h));
      float cloudVeil = fbm(p * 3.8 + seedOffset * 2.4);
      surface = mix(surface, uColorAccent, smoothstep(0.52, 0.78, cloudVeil) * 0.45);
      if (uHasPolarCaps > 0.5) {
        float pole = smoothstep(0.78, 0.95, abs(p.y) + (terrain - 0.5) * 0.15);
        surface = mix(surface, uColorAccent, pole * 0.55);
      }
    } else if (mode == 4) {
      // 4: Sub-Netuno / mini-Netuno — envelope nebuloso com bandas suaves e haze pronunciado
      float warp = fbm(p * 2.5 + seedOffset) * 0.65;
      float softBands = sin((p.y * 6.5 + warp * 2.2 + uSeed) * 1.2) * 0.5 + 0.5;
      float clouds = fbm(vec3(p.x * 2.0, p.y * 4.5, p.z * 2.0) + seedOffset);
      float pat = mix(softBands, clouds, 0.55);
      surface = mix(uColorDark, uColorMid, smoothstep(0.22, 0.60, pat));
      surface = mix(surface, uColorHigh, smoothstep(0.55, 0.86, pat));
      surface = mix(surface, uColorAccent, fresnel * 0.36);
    } else if (mode == 5) {
      // 5: Gigante de gelo — ciano/azul suave com bandas metânicas sutis e nuvens altas
      float swirl = fbm(p * 2.2 + seedOffset) * 0.35;
      float bands = sin((p.y * 7.2 + swirl * 1.6 + uSeed) * 1.1) * 0.5 + 0.5;
      float cirrus = fbm(vec3(p.x * 3.5, p.y * 8.5, p.z * 3.5) + seedOffset * 1.7);
      surface = mix(uColorDark, uColorMid, smoothstep(0.18, 0.62, bands));
      surface = mix(surface, uColorHigh, smoothstep(0.52, 0.88, bands));
      surface = mix(surface, uColorAccent, smoothstep(0.68, 0.86, cirrus) * 0.42);
    } else if (mode == 6) {
      // 6: Gigante gasoso frio — faixas zonais múltiplas + tempestade oval determinística
      float turb = fbm(p * 3.2 + seedOffset) * 0.72;
      float b1 = sin((p.y * 12.5 + turb * 2.1 + uSeed) * 1.25) * 0.5 + 0.5;
      float b2 = sin((p.y * 23.0 - turb * 1.5 + uSeed * 1.3) * 0.9) * 0.5 + 0.5;
      float bandPattern = mix(b1, b2, 0.35);
      surface = mix(uColorDark, uColorMid, smoothstep(0.20, 0.55, bandPattern));
      surface = mix(surface, uColorHigh, smoothstep(0.55, 0.84, bandPattern));
      // Faixa secundária azulada/fria em latitudes altas
      float polarBand = smoothstep(0.64, 0.92, abs(p.y));
      surface = mix(surface, uColorAccent, polarBand * 0.48);
      // Tempestade oval determinística
      vec3 stormCenter = normalize(vec3(sin(uSeed * 1.7), -0.26, cos(uSeed * 1.7)));
      vec3 d = p - stormCenter;
      float oval = length(vec3(d.x * 1.4, d.y * 2.4, d.z * 1.4));
      float stormMask = 1.0 - smoothstep(0.10, 0.24, oval);
      surface = mix(surface, uColorHigh * 1.08, stormMask * 0.55);
    } else if (mode == 7) {
      // 7: Júpiter quente — bandas turbulentas de vento equatorial
      float shear = fbm(vec3(p.x * 2.8, p.y * 5.2, p.z * 2.8) + seedOffset) * 1.15;
      float bands = sin((p.y * 10.5 + shear * 3.0 + uSeed) * 1.3) * 0.5 + 0.5;
      float eddies = fbm(p * 5.0 + seedOffset * 1.6);
      float pat = mix(bands, eddies, 0.45);
      surface = mix(uColorDark, uColorMid, smoothstep(0.22, 0.58, pat));
      surface = mix(surface, uColorHigh, smoothstep(0.56, 0.86, pat));
      surface = mix(surface, uColorAccent, smoothstep(0.76, 0.92, eddies) * 0.32);
      emission = uColorHigh * smoothstep(0.65, 0.95, pat) * uEmissive * max(ndotl, 0.0) * 0.35;
    } else {
      // 8: Júpiter ultraquente — atmosfera escura com ponto quente térmico subestelar
      float shear = fbm(vec3(p.x * 3.0, p.y * 6.0, p.z * 3.0) + seedOffset) * 1.1;
      float bands = sin((p.y * 9.0 + shear * 2.8 + uSeed) * 1.2) * 0.5 + 0.5;
      surface = mix(uColorDark, uColorMid, smoothstep(0.25, 0.72, bands));
      // Ponto quente subestelar concentrado no hemisfério voltado à estrela
      float hotspot = pow(max(ndotl, 0.0), 2.4);
      float thermalStreaks = smoothstep(0.35, 0.82, bands) * pow(max(ndotl, 0.0), 1.3);
      vec3 thermalColor = mix(uColorHigh, uColorAccent, pow(max(ndotl, 0.0), 4.0));
      emission = thermalColor * (hotspot * 0.82 + thermalStreaks * 0.34) * uEmissive;
    }

    // Iluminação estelar reforçada + rim light de estúdio para nenhum planeta escuro sumir no fundo
    vec3 starTint = mix(vec3(1.0), uStarColor, 0.36);
    float ambientFloor = uTidallyLocked > 0.5 ? 0.34 : 0.44;
    float terminatorCurve = uTidallyLocked > 0.5
      ? smoothstep(-0.18, 0.82, ndotl)
      : pow(diffuse, 0.72);
    float lit = ambientFloor + (1.28 - ambientFloor) * terminatorCurve;

    // Luz de preenchimento secundária frontal suave para revelar bandas e relevos procedurais
    float fillDiff = max(dot(N, normalize(vec3(-0.55, -0.25, 0.78))), 0.0) * 0.24;
    vec3 color = surface * starTint * (lit + fillDiff) + emission;

    // Rim light forte (luz de contorno) garantindo silhueta recortada mesmo em planetas frios/escuros
    float sharpRim = pow(clamp(1.0 - rim, 0.0, 1.0), 2.35);
    vec3 rimFillColor = mix(vec3(0.56, 0.82, 1.0), max(uColorHigh * 1.35, vec3(0.45, 0.65, 0.88)), 0.48);
    color += rimFillColor * sharpRim * (0.44 + 0.30 * uHaze);

    color *= mix(0.95, 1.0, smoothstep(0.0, 0.35, rim));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAtmoColor;
  uniform vec3 uLightDir;
  uniform float uHaze;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float fresnel = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 2.6);
    float dayBias = smoothstep(-0.42, 0.72, dot(N, normalize(uLightDir)));
    float alpha = fresnel * (0.28 + uHaze * 0.34 + 0.42 * dayBias);
    gl_FragColor = vec4(max(uAtmoColor, vec3(0.32, 0.56, 0.85)), clamp(alpha, 0.0, 0.85));
  }
`;

export interface ProceduralExoplanetSceneProps {
  planet: Exoplanet;
  reducedMotion: boolean;
  sphereSegments: number;
  onReady?: () => void;
}

export function ProceduralExoplanetScene({
  planet,
  reducedMotion,
  sphereSegments,
  onReady,
}: ProceduralExoplanetSceneProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const classification = useMemo(() => classifyPlanet(planet), [planet]);

  // Raio visual normalizado com folga garantida na moldura (nunca corta gigantes!)
  // A diferença real de tamanho é comunicada no bloco "Comparativo de tamanho".
  const visualRadius = useMemo(() => {
    const logScaled =
      1.04 + Math.log10(Math.max(planet.radiusEarth, 0.5) + 0.5) * 0.12;
    return Math.min(1.22, Math.max(1.02, logScaled));
  }, [planet.radiusEarth]);

  // Direção da luz: em planetas de rotação síncrona, ilumina de perfil (~52°) para destacar o terminador
  const lightDir = useMemo(
    () =>
      classification.isTidallyLocked
        ? new THREE.Vector3(0.84, 0.22, 0.49).normalize()
        : new THREE.Vector3(0.72, 0.34, 0.6).normalize(),
    [classification.isTidallyLocked]
  );

  const sphereGeometry = useMemo(
    () => new THREE.SphereGeometry(1, sphereSegments, sphereSegments),
    [sphereSegments]
  );

  const planetMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX_SHADER,
        fragmentShader: PLANET_FRAGMENT_SHADER,
        uniforms: {
          uColorDark: {
            value: new THREE.Color(classification.palette.baseDark),
          },
          uColorMid: { value: new THREE.Color(classification.palette.midTone) },
          uColorHigh: {
            value: new THREE.Color(classification.palette.highlight),
          },
          uColorAccent: {
            value: new THREE.Color(classification.palette.accent),
          },
          uStarColor: { value: new THREE.Color(classification.starLightHex) },
          uLightDir: { value: lightDir.clone() },
          uSeed: { value: classification.seed },
          uShaderMode: { value: classification.shaderMode },
          uEmissive: { value: classification.emissiveStrength },
          uHaze: { value: classification.hazeStrength },
          uTidallyLocked: { value: classification.isTidallyLocked ? 1.0 : 0.0 },
          uHasPolarCaps: { value: classification.hasPolarCaps ? 1.0 : 0.0 },
        },
      }),
    [classification, lightDir]
  );

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX_SHADER,
        fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
        uniforms: {
          uAtmoColor: {
            value: new THREE.Color(classification.palette.atmosphere),
          },
          uLightDir: { value: lightDir.clone() },
          uHaze: { value: classification.hazeStrength },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [classification.palette.atmosphere, classification.hazeStrength, lightDir]
  );

  useEffect(() => {
    onReady?.();
    return () => {
      sphereGeometry.dispose();
      planetMaterial.dispose();
      atmosphereMaterial.dispose();
    };
  }, [sphereGeometry, planetMaterial, atmosphereMaterial, onReady]);

  useFrame((state, delta) => {
    if (!planetRef.current || reducedMotion) return;
    if (classification.isTidallyLocked) {
      // Rotação síncrona: mantém o hemisfério diurno voltado à estrela com libração mínima
      const t = state.clock.getElapsedTime();
      planetRef.current.rotation.y = Math.sin(t * 0.32) * 0.035;
    } else {
      planetRef.current.rotation.y += Math.min(delta, 0.05) * 0.13;
    }
  });

  return (
    <group rotation={[0.12, 0, -0.14]}>
      <mesh
        ref={planetRef}
        geometry={sphereGeometry}
        material={planetMaterial}
        scale={visualRadius}
      >
        <Outlines thickness={0.036} color="#09071A" />
      </mesh>

      <mesh
        geometry={sphereGeometry}
        material={atmosphereMaterial}
        scale={visualRadius * 1.06}
      />
    </group>
  );
}
