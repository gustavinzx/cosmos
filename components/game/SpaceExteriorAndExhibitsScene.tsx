"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  SPACE_BACKDROP_FRAGMENT_SHADER,
  SPACE_BACKDROP_VERTEX_SHADER,
} from "@/lib/shaders/spaceBackdropShader";
import {
  OBSERVATORY_TOYS,
  PLANET_WEIGHT_SAMPLES,
  type GameToyId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";

function createRadialRingGeometry(
  innerR: number,
  outerR: number,
  segments = 64
) {
  const geo = new THREE.RingGeometry(innerR, outerR, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = (v.length() - innerR) / (outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * EXTERIOR DO ESPAÇO PROFUNDO ESTILO ANIMAÇÃO (Kurzgesagt × Outer Wilds):
 * - Arco luminoso da Via Láctea + nebulosas em camadas pastéis 360°
 * - Saturno com anéis reais, Terra com nuvens + Lua orbitando, Marte, Júpiter e Netuno
 * - Buraco Negro / Quasar distante com disco de acreção giratório e jatos polares
 * - Asteroides flutuantes, cometa passando sobre a cúpula e satélite orbital
 */
export function DeepSpaceExteriorVista({
  planetTextures,
  toonGradient,
  starSpriteMap,
  effectsReduced,
  playerRef,
  liteMode = false,
}: {
  planetTextures: Record<string, THREE.Texture>;
  toonGradient: THREE.DataTexture;
  starSpriteMap?: THREE.Texture;
  effectsReduced: boolean;
  playerRef?: MutableRefObject<{ x: number; z: number }>;
  liteMode?: boolean;
}) {
  void toonGradient;
  const earthCloudsRef = useRef<THREE.Mesh>(null);
  const earthMoonPivotRef = useRef<THREE.Group>(null);
  const coloredStarsRef = useRef<THREE.Points>(null);
  const dsnDishRef = useRef<THREE.Group>(null);
  const orbSatRef = useRef<THREE.Group>(null);
  const parallaxGroupRef = useRef<THREE.Group>(null);

  const saturnRingGeo = useMemo(
    () => createRadialRingGeometry(11.4, 20.5, 64),
    []
  );
  useEffect(() => () => saturnRingGeo.dispose(), [saturnRingGeo]);

  // Estrelas coloridas em duas camadas para paralaxe suave ao caminhar na nave
  const coloredStarsGeo = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#FFFDF5"),
      new THREE.Color("#7DD3FC"),
      new THREE.Color("#FFB830"),
      new THREE.Color("#C4B5FD"),
    ];
    for (let i = 0; i < count; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - (2 * ((i * 73) % count)) / count);
      const r = 96 + (i % 5) * 16;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) + 8;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  useEffect(() => () => coloredStarsGeo.dispose(), [coloredStarsGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (parallaxGroupRef.current && playerRef) {
      parallaxGroupRef.current.position.set(
        playerRef.current.x * 0.14,
        0,
        playerRef.current.z * 0.14
      );
    }
    if (effectsReduced) return;

    if (earthCloudsRef.current) earthCloudsRef.current.rotation.y += dt * 0.05;
    if (earthMoonPivotRef.current)
      earthMoonPivotRef.current.rotation.y += dt * 0.18;
    if (coloredStarsRef.current)
      coloredStarsRef.current.rotation.y += dt * 0.0025;
    if (dsnDishRef.current)
      dsnDishRef.current.rotation.y = Math.sin(t * 0.25) * 0.42;
    if (orbSatRef.current) {
      const a = t * 0.18;
      orbSatRef.current.position.set(
        26 + Math.cos(a) * 10,
        14 + Math.sin(a * 1.4) * 1.6,
        -22 + Math.sin(a) * 8
      );
      orbSatRef.current.rotation.y = -a;
    }
  });

  return (
    <group>
      {/* Skybox GLSL único (nebulosa e faixa da Via Láctea sem esferas soltas) */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[280, 32, 24]} />
        <shaderMaterial
          vertexShader={SPACE_BACKDROP_VERTEX_SHADER}
          fragmentShader={SPACE_BACKDROP_FRAGMENT_SHADER}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <group ref={parallaxGroupRef}>
        {/* Estrelas astronômicas circulares suaves com halo aditivo (ZERO quadrados pixelados!) */}
        <points ref={coloredStarsRef} geometry={coloredStarsGeo}>
          <pointsMaterial
            map={starSpriteMap}
            alphaTest={0.04}
            vertexColors
            size={2.15}
            sizeAttenuation
            transparent
            opacity={0.92}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Sol distante alinhado com a luz direcional principal da nave */}
        <group
          position={[88, 34, -76]}
          userData={{
            cosmosInspector: {
              id: "ext:sun",
              name: "Sol (Referência de Iluminação)",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Fonte de luz alinhada com a iluminação interna e externa da nave",
              animated: false,
            },
          }}
        >
          <mesh>
            <sphereGeometry args={[7.5, 24, 24]} />
            <meshBasicMaterial color="#FFF3B0" />
          </mesh>
          <mesh scale={1.85}>
            <sphereGeometry args={[7.5, 18, 18]} />
            <meshBasicMaterial
              color="#FFB830"
              transparent
              opacity={0.2}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        {/* Terra iluminada pelo Sol + nuvens + atmosfera azul + Lua orbitando */}
        <group
          position={[56, 4, -22]}
          userData={{
            cosmosInspector: {
              id: "ext:earth-hero",
              name: "Planeta Terra & Lua (Exterior)",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Referência orbital visível pela cúpula e pelas janelas da Ala Leste",
              animated: true,
            },
          }}
        >
          <mesh rotation={[0.2, 0.8, 0.1]}>
            <sphereGeometry args={[17, 36, 36]} />
            <meshStandardMaterial
              map={planetTextures["/textures/earth.jpg"]}
              roughness={0.72}
              metalness={0.05}
            />
          </mesh>
          <mesh ref={earthCloudsRef} scale={1.018}>
            <sphereGeometry args={[17, 28, 28]} />
            <meshBasicMaterial
              map={planetTextures["/textures/earth_clouds.jpg"]}
              transparent
              opacity={0.4}
              depthWrite={false}
            />
          </mesh>
          <mesh scale={1.08}>
            <sphereGeometry args={[17, 24, 24]} />
            <meshBasicMaterial
              color="#38BDF8"
              transparent
              opacity={0.16}
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <group ref={earthMoonPivotRef}>
            <mesh position={[28, 3, 0]}>
              <sphereGeometry args={[3.8, 22, 22]} />
              <meshStandardMaterial
                map={planetTextures["/textures/mercury.jpg"]}
                roughness={0.9}
              />
            </mesh>
          </group>
        </group>

        {/* Saturno distante ao fundo (escala ilustrativa de profundidade) */}
        <group
          position={[-86, 26, -84]}
          rotation={[0.22, 0.35, -0.32]}
          userData={{
            cosmosInspector: {
              id: "ext:saturn-far",
              name: "Saturno ao Fundo (Ilustração)",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Composição distante de profundidade astronômica no horizonte noroeste",
              animated: false,
            },
          }}
        >
          <mesh>
            <sphereGeometry args={[9.2, 26, 26]} />
            <meshStandardMaterial
              map={planetTextures["/textures/saturn.jpg"]}
              roughness={0.75}
            />
          </mesh>
          <mesh geometry={saturnRingGeo} rotation={[-Math.PI / 2, 0, 0]}>
            <meshBasicMaterial
              map={planetTextures["/textures/saturn_ring_alpha.png"]}
              transparent
              alphaTest={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>

      {/* Painéis solares articulados da Nave Cosmos (Leste e Oeste) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`solar-array-${side}`}
          position={[side * 34.5, 2.2, 12.5]}
          userData={{
            cosmosInspector: {
              id: `ext:solar-array-${side > 0 ? "e" : "w"}`,
              name: "Painéis Solares da Nave Cosmos",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Captação fotovoltaica de energia para os sistemas de suporte à vida",
              animated: false,
            },
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 12, 10]} />
            <meshStandardMaterial
              color="#94A3B8"
              metalness={0.65}
              roughness={0.35}
            />
          </mesh>
          {([-2.8, 2.8] as const).map((pz) => (
            <mesh
              key={pz}
              position={[side * 2.5, 0, pz]}
              rotation={[0.45, 0, 0]}
            >
              <boxGeometry args={[9.6, 0.14, 4.2]} />
              <meshStandardMaterial
                color="#1D4ED8"
                roughness={0.28}
                metalness={0.55}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Antena de Alto Ganho DSN (Nordeste-Noroeste) */}
      {!liteMode && (
        <group
          position={[-20, 6.2, -26]}
          userData={{
            cosmosInspector: {
              id: "ext:dsn-antenna",
              name: "Antena de Alto Ganho DSN",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Comunicação de telemetria com a Terra (Deep Space Network)",
              animated: true,
            },
          }}
        >
          <mesh position={[0, -2.5, 0]}>
            <cylinderGeometry args={[0.32, 0.48, 5, 10]} />
            <meshStandardMaterial
              color="#64748B"
              metalness={0.5}
              roughness={0.4}
            />
          </mesh>
          <group ref={dsnDishRef}>
            <mesh rotation={[Math.PI * 0.35, 0, 0]}>
              <coneGeometry args={[2.8, 1.1, 20, 1, true]} />
              <meshStandardMaterial
                color="#E2E8F0"
                roughness={0.42}
                metalness={0.28}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 1.2, 1.1]}>
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          </group>
        </group>
      )}

      {/* Braço de acoplamento orbital e nave de reabastecimento (visível do Hangar Oeste) */}
      {!liteMode && (
        <group
          position={[-35, 1.8, -11.5]}
          userData={{
            cosmosInspector: {
              id: "ext:docking-arm",
              name: "Braço de Acoplamento e Nave de Carga",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Atraca módulos de reabastecimento junto ao Hangar NASA 3D",
              animated: false,
            },
          }}
        >
          <mesh position={[2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.6, 5.2, 0.6]} />
            <meshStandardMaterial
              color="#CBD5E1"
              metalness={0.4}
              roughness={0.4}
            />
          </mesh>
          {/* Cápsula de reabastecimento acoplada */}
          <mesh position={[-2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[1.25, 2.8, 8, 16]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.34}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.92, 1.12, 0.9, 14]} />
            <meshStandardMaterial
              color="#3B5278"
              roughness={0.3}
              metalness={0.68}
            />
          </mesh>
        </group>
      )}

      {/* Satélite de Observação Orbital em órbita limpa fora da cúpula */}
      {!liteMode && (
        <group
          ref={orbSatRef}
          position={[26, 14, -22]}
          userData={{
            cosmosInspector: {
              id: "ext:obs-satellite",
              name: "Satélite de Observação Orbital",
              sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
              purpose:
                "Monitora o casco externo e o clima espacial em torno do observatório",
              animated: true,
            },
          }}
        >
          <mesh>
            <boxGeometry args={[0.95, 0.85, 0.95]} />
            <meshStandardMaterial
              color="#F5B84B"
              roughness={0.28}
              metalness={0.72}
            />
          </mesh>
          <mesh position={[-1.9, 0, 0]}>
            <boxGeometry args={[2.2, 0.08, 0.72]} />
            <meshStandardMaterial
              color="#38BDF8"
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[1.9, 0, 0]}>
            <boxGeometry args={[2.2, 0.08, 0.72]} />
            <meshStandardMaterial
              color="#38BDF8"
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Mobiliário acolhedor & detalhes arquitetônicos de Nave Espacial Ilustrada:
 * - Cadeira giratória de Capitão na Praça Central
 * - Bancos espaciais curvos, luminárias pendentes e anel luminoso na cúpula
 */
export function InteriorSpaceFurniture({
  toonGradient,
}: {
  toonGradient: THREE.DataTexture;
}) {
  void toonGradient;
  return (
    <group>
      {/* Anel estrutural discreto em titânio na base da cúpula octogonal MK-II */}
      <mesh position={[0, 4.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[9.45, 0.055, 12, 64]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.34} />
      </mesh>

      {/* 4 Bancos de observação minimalistas em titânio escuro nas diagonais (r=7.6) */}
      {(
        [
          { pos: [5.37, 0, -5.37], rotY: -Math.PI / 4 },
          { pos: [-5.37, 0, -5.37], rotY: Math.PI / 4 },
          { pos: [5.37, 0, 5.37], rotY: -(3 * Math.PI) / 4 },
          { pos: [-5.37, 0, 5.37], rotY: (3 * Math.PI) / 4 },
        ] as const
      ).map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[2.0, 0.1, 0.62]} />
            <meshStandardMaterial
              color="#0D1628"
              roughness={0.38}
              metalness={0.62}
            />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[1.88, 0.07, 0.54]} />
            <meshStandardMaterial
              color="#1E2F4F"
              roughness={0.78}
              metalness={0.12}
            />
          </mesh>
          {([-0.72, 0.72] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.15, 0]}>
              <boxGeometry args={[0.1, 0.3, 0.48]} />
              <meshStandardMaterial
                color="#09101E"
                roughness={0.4}
                metalness={0.68}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export interface TwelveSpaceExhibitsProps {
  nearby: NearbyInteractable;
  zeroG: boolean;
  hydroponicsLit: boolean;
  gravityScaleIdx: number;
  earthExploded: boolean;
  rocketLaunchNonce: number;
  telescopeScanUntil: number;
  beaconPulseUntil: number;
  meteorShowerUntil: number;
  moonScanUntil: number;
  goldenRecordUntil: number;
  blackHolePulseUntil: number;
  jukeboxPulseUntil: number;
  wowSignalUntil: number;
  sputnikUntil: number;
  coffeeLoopUntil: number;
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}

/**
 * TODOS OS 12 EXPERIMENTOS E BRINQUEDOS INTERATIVOS SOBRE O ESPAÇO DENTRO DA NAVE!
 */
export function TwelveSpaceExhibits3D(props: TwelveSpaceExhibitsProps) {
  const { toonGradient, effectsReduced } = props;
  void toonGradient;

  const leverRef = useRef<THREE.Group>(null);
  const rocketRef = useRef<THREE.Group>(null);
  const rocketFlameRef = useRef<THREE.Mesh>(null);
  const launchStartRef = useRef(-999);
  const floatPropsRef = useRef<THREE.Group>(null);
  const weightPlanetRef = useRef<THREE.Group>(null);
  const plantsRef = useRef<THREE.Group>(null);
  const telescopeTubeRef = useRef<THREE.Group>(null);
  const telescopeTiltRef = useRef<THREE.Group>(null);
  const telescopeBeamRef = useRef<THREE.Mesh>(null);
  const telescopeHatchLRef = useRef<THREE.Mesh>(null);
  const telescopeHatchRRef = useRef<THREE.Mesh>(null);
  const telescopeSkyPortalRef = useRef<THREE.Mesh>(null);
  const beaconOrbRef = useRef<THREE.Mesh>(null);
  const earthCrustRef = useRef<THREE.Mesh>(null);
  const earthMantleRef = useRef<THREE.Mesh>(null);
  const earthOuterRef = useRef<THREE.Mesh>(null);
  const meteorsGroupRef = useRef<THREE.Group>(null);
  const moonRockRef = useRef<THREE.Mesh>(null);
  const moonLaserRingRef = useRef<THREE.Mesh>(null);
  const goldenRecordRef = useRef<THREE.Group>(null);
  const goldenWaveRef = useRef<THREE.Mesh>(null);
  const bhDiskRef = useRef<THREE.Mesh>(null);
  const bhJetsRef = useRef<THREE.Group>(null);
  const jukeboxOrbsRef = useRef<THREE.Group>(null);
  const wowDishRef = useRef<THREE.Group>(null);
  const wowWaveRef = useRef<THREE.Mesh>(null);
  const sputnikRef = useRef<THREE.Group>(null);
  const sputnikLightRef = useRef<THREE.Mesh>(null);
  const coffeeCupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (props.rocketLaunchNonce > 0) {
      launchStartRef.current = performance.now();
    }
  }, [props.rocketLaunchNonce]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const now = performance.now();

    // 1. Alavanca Gravidade Zero + props flutuantes
    if (leverRef.current) {
      leverRef.current.rotation.x = THREE.MathUtils.lerp(
        leverRef.current.rotation.x,
        props.zeroG ? 0.55 : -0.45,
        dt * 10
      );
    }
    if (floatPropsRef.current) {
      floatPropsRef.current.children.forEach((child, i) => {
        const restY = i === 0 ? 0.94 : i === 1 ? 0.91 : 0.92;
        if (!props.zeroG) {
          child.position.y = THREE.MathUtils.lerp(
            child.position.y,
            restY,
            effectsReduced ? 1 : dt * 6
          );
          child.rotation.x = THREE.MathUtils.lerp(child.rotation.x, 0, dt * 8);
          child.rotation.z = THREE.MathUtils.lerp(child.rotation.z, 0, dt * 8);
        } else if (!effectsReduced) {
          const targetY = restY + 0.85 + Math.sin(t * 1.9 + i * 2.0) * 0.28;
          child.position.y = THREE.MathUtils.lerp(
            child.position.y,
            targetY,
            dt * 4
          );
          child.rotation.x += dt * (0.4 + i * 0.14);
          child.rotation.z += dt * (0.35 - i * 0.1);
        }
      });
    }

    // 2. Mini-Foguete de Bancada
    if (rocketRef.current && rocketFlameRef.current) {
      const elapsedSec = (now - launchStartRef.current) / 1000;
      if (elapsedSec >= 0 && elapsedSec < 3.6 && !effectsReduced) {
        const arc = Math.sin((elapsedSec / 3.6) * Math.PI);
        rocketRef.current.position.y = 1.05 + arc * 5.6;
        rocketRef.current.rotation.y += dt * 4.5;
        rocketFlameRef.current.visible = true;
        rocketFlameRef.current.scale.set(1, 0.85 + Math.sin(t * 36) * 0.4, 1);
      } else {
        rocketRef.current.position.y = 1.05;
        rocketRef.current.rotation.y = 0;
        rocketFlameRef.current.visible = false;
      }
    }

    // 3. Balança de Gravidade Planetária
    if (weightPlanetRef.current && !effectsReduced) {
      weightPlanetRef.current.rotation.y += dt * 1.2;
      weightPlanetRef.current.position.y = 1.72 + Math.sin(t * 2.5) * 0.1;
    }

    // 4. Estufa Hidropônica Veggie ISS
    if (plantsRef.current) {
      const targetScale = props.hydroponicsLit ? 1.32 : 0.92;
      plantsRef.current.scale.y = THREE.MathUtils.lerp(
        plantsRef.current.scale.y,
        targetScale,
        dt * 5
      );
    }

    // 5. Telescópio de Cúpula com Escotilha Motorizada no Teto
    const scanningSky = now < props.telescopeScanUntil;
    if (telescopeTubeRef.current && !effectsReduced) {
      telescopeTubeRef.current.rotation.y = scanningSky
        ? Math.sin(t * 1.9) * 0.65
        : Math.sin(t * 0.35) * 0.2;
    }
    if (telescopeTiltRef.current) {
      // Ao abrir a escotilha do teto, mira direto para o céu estrelado!
      const targetPitch = scanningSky ? -0.14 : -0.62;
      telescopeTiltRef.current.rotation.x = THREE.MathUtils.lerp(
        telescopeTiltRef.current.rotation.x,
        targetPitch,
        dt * 5.5
      );
    }
    if (telescopeHatchLRef.current && telescopeHatchRRef.current) {
      const targetSlide = scanningSky ? 1.85 : 0.78;
      telescopeHatchLRef.current.position.x = THREE.MathUtils.lerp(
        telescopeHatchLRef.current.position.x,
        -targetSlide,
        dt * 5.5
      );
      telescopeHatchRRef.current.position.x = THREE.MathUtils.lerp(
        telescopeHatchRRef.current.position.x,
        targetSlide,
        dt * 5.5
      );
    }
    if (telescopeSkyPortalRef.current) {
      telescopeSkyPortalRef.current.visible = scanningSky;
    }
    if (telescopeBeamRef.current) {
      telescopeBeamRef.current.visible = scanningSky;
    }

    // 6. Alerta Solar
    if (beaconOrbRef.current) {
      const pulsing = now < props.beaconPulseUntil;
      beaconOrbRef.current.scale.setScalar(
        pulsing ? 1.18 + Math.sin(t * 22) * 0.24 : 1
      );
    }

    // 7. Globo Cortado da Terra (explode camadas ao ativar!)
    if (
      earthCrustRef.current &&
      earthMantleRef.current &&
      earthOuterRef.current
    ) {
      const off = props.earthExploded ? 0.36 : 0.0;
      earthCrustRef.current.position.x = THREE.MathUtils.lerp(
        earthCrustRef.current.position.x,
        -off,
        dt * 7
      );
      earthMantleRef.current.position.y = THREE.MathUtils.lerp(
        earthMantleRef.current.position.y,
        off * 0.55,
        dt * 7
      );
      earthOuterRef.current.position.x = THREE.MathUtils.lerp(
        earthOuterRef.current.position.x,
        off * 0.75,
        dt * 7
      );
    }

    // 8. Chuva de Meteoros Holográfica
    if (meteorsGroupRef.current) {
      const active = now < props.meteorShowerUntil;
      meteorsGroupRef.current.visible = active;
      if (active && !effectsReduced) {
        meteorsGroupRef.current.children.forEach((m, i) => {
          const cycle = (t * 2.4 + i * 0.27) % 1;
          m.position.set(
            -0.5 + i * 0.28 + cycle * 0.4,
            2.4 - cycle * 1.35,
            -0.3 + (i % 3) * 0.3
          );
        });
      }
    }

    // 9. Scanner de Rocha Lunar Apollo
    const scanningMoon = now < props.moonScanUntil;
    if (moonRockRef.current && !effectsReduced) {
      moonRockRef.current.rotation.y += dt * (scanningMoon ? 2.4 : 0.45);
      moonRockRef.current.position.y = 1.65 + Math.sin(t * 2.1) * 0.06;
    }
    if (moonLaserRingRef.current) {
      moonLaserRingRef.current.visible = scanningMoon;
      if (scanningMoon) {
        moonLaserRingRef.current.position.y = 1.65 + Math.sin(t * 7.5) * 0.32;
      }
    }

    // 10. Disco de Ouro da Voyager
    const playingRecord = now < props.goldenRecordUntil;
    if (goldenRecordRef.current && !effectsReduced) {
      goldenRecordRef.current.rotation.z += dt * (playingRecord ? 4.2 : 0.75);
    }
    if (goldenWaveRef.current) {
      goldenWaveRef.current.visible = playingRecord;
      if (playingRecord) {
        const wave = 1 + ((t * 2.5) % 1) * 1.4;
        goldenWaveRef.current.scale.setScalar(wave);
      }
    }

    // 11. Simulador de Buraco Negro
    const bhPulsing = now < props.blackHolePulseUntil;
    if (bhDiskRef.current && !effectsReduced) {
      bhDiskRef.current.rotation.z += dt * (bhPulsing ? 6.5 : 1.8);
    }
    if (bhJetsRef.current) {
      bhJetsRef.current.visible = bhPulsing;
      if (bhPulsing) {
        bhJetsRef.current.scale.y = 1 + Math.sin(t * 18) * 0.25;
      }
    }

    // 12. Sintetizador Cósmico
    if (jukeboxOrbsRef.current && !effectsReduced) {
      const jamming = now < props.jukeboxPulseUntil;
      jukeboxOrbsRef.current.rotation.y += dt * (jamming ? 3.8 : 0.75);
      jukeboxOrbsRef.current.position.y =
        1.55 + Math.sin(t * (jamming ? 8 : 2)) * (jamming ? 0.22 : 0.06);
    }

    // 13. Easter Egg: Terminal do Sinal "Wow!" (1977)
    const wowActive = now < props.wowSignalUntil;
    if (wowDishRef.current && !effectsReduced) {
      wowDishRef.current.rotation.y += dt * (wowActive ? 2.6 : 0.45);
    }
    if (wowWaveRef.current) {
      wowWaveRef.current.visible = wowActive;
      if (wowActive) {
        const s = 1 + ((t * 3.0) % 1) * 1.6;
        wowWaveRef.current.scale.setScalar(s);
      }
    }

    // 14. Easter Egg: Memorial Sputnik & Laika (1957)
    const sputnikActive = now < props.sputnikUntil;
    if (sputnikRef.current && !effectsReduced) {
      sputnikRef.current.rotation.y += dt * (sputnikActive ? 2.8 : 0.55);
      sputnikRef.current.position.y = 1.68 + Math.sin(t * 2.3) * 0.09;
    }
    if (sputnikLightRef.current) {
      sputnikLightRef.current.visible = sputnikActive && Math.sin(t * 18) > 0;
    }

    // 15. Easter Egg: Xícara de Café Zero-G (ISS)
    const coffeeActive = now < props.coffeeLoopUntil;
    if (coffeeCupRef.current && !effectsReduced) {
      if (coffeeActive) {
        coffeeCupRef.current.position.y = 1.55 + Math.sin(t * 5.2) * 0.35;
        coffeeCupRef.current.rotation.z += dt * 4.2;
        coffeeCupRef.current.rotation.y += dt * 2.5;
      } else {
        coffeeCupRef.current.position.y = 1.32 + Math.sin(t * 2.0) * 0.05;
        coffeeCupRef.current.rotation.z = THREE.MathUtils.lerp(
          coffeeCupRef.current.rotation.z,
          0,
          dt * 6
        );
        coffeeCupRef.current.rotation.y += dt * 0.6;
      }
    }
  });

  const isToyNear = (id: GameToyId) =>
    props.nearby?.kind === "toy" && props.nearby.toy.id === id;

  const weightSample =
    PLANET_WEIGHT_SAMPLES[props.gravityScaleIdx % PLANET_WEIGHT_SAMPLES.length];

  return (
    <group>
      {/* Anéis luminosos interativos no chão sob todos os 12 experimentos */}
      {OBSERVATORY_TOYS.map((toy) => {
        const near = isToyNear(toy.id);
        return (
          <mesh
            key={toy.id}
            position={[toy.pos[0], 0.032, toy.pos[1]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.72, 0.78, 32]} />
            <meshBasicMaterial
              color={near ? "#F1F5FC" : "#42D9E8"}
              transparent
              opacity={near ? 0.78 : 0.22}
            />
          </mesh>
        );
      })}

      {/* 1. ALAVANCA GRAVIDADE ZERO (5.6, -5.2) */}
      <group
        position={[5.6, 0, -5.2]}
        userData={{
          cosmosInspector: {
            id: "toy:toy-zerog",
            name: "Alavanca Gravidade Zero",
            sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
            purpose:
              "Alterna gravidade zero na nave e faz as amostras da bandeja flutuarem",
            animated: true,
            linkedStationOrToy: "toy-zerog",
          },
        }}
      >
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.38, 0.48, 1.1, 20]} />
          <meshStandardMaterial
            color="#0D1628"
            roughness={0.38}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.06, 20]} />
          <meshStandardMaterial
            color={props.zeroG ? "#42D9E8" : "#1E3256"}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        <group ref={leverRef} position={[0, 1.18, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.46, 12]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.25}
              metalness={0.85}
            />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial
              color={props.zeroG ? "#42D9E8" : "#F5B84B"}
              emissive={props.zeroG ? "#42D9E8" : "#F5B84B"}
              emissiveIntensity={props.zeroG ? 0.8 : 0.28}
              roughness={0.25}
              metalness={0.4}
            />
          </mesh>
        </group>
      </group>

      {/* Bandeja física apoiada no piso para os instrumentos de microgravidade */}
      <group
        position={[6.7, 0, -4.2]}
        userData={{
          cosmosInspector: {
            id: "prop:zerog-tray",
            name: "Bandeja de Amostras Zero-G",
            sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
            purpose:
              "Apoia o giroscópio, cápsula e octaedro quando a gravidade está ligada",
            animated: false,
            linkedStationOrToy: "toy-zerog",
          },
        }}
      >
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.28, 0.38, 0.68, 16]} />
          <meshStandardMaterial
            color="#0B1322"
            roughness={0.4}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[1.65, 0.06, 1.35]} />
          <meshStandardMaterial
            color="#152238"
            roughness={0.32}
            metalness={0.68}
          />
        </mesh>
        <mesh position={[0, 0.76, 0]}>
          <boxGeometry args={[1.68, 0.02, 1.38]} />
          <meshBasicMaterial color="#42D9E8" transparent opacity={0.4} />
        </mesh>
      </group>

      {/* Instrumentos de laboratório: repousam na bandeja com gravidade e flutuam em Zero-G */}
      <group
        ref={floatPropsRef}
        userData={{
          cosmosInspector: {
            id: "prop:zerog-instruments",
            name: "Instrumentos de Teste Zero-G",
            sourceFile: "components/game/SpaceExteriorAndExhibitsScene.tsx",
            purpose:
              "Demonstram visualmente a ausência de peso quando Gravidade Zero é ativada",
            animated: true,
            linkedStationOrToy: "toy-zerog",
          },
        }}
      >
        <group position={[6.28, 0.94, -3.95]}>
          <mesh>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.28}
              metalness={0.78}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.22, 0.02, 10, 28]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
        </group>
        <mesh position={[6.82, 0.91, -4.52]}>
          <capsuleGeometry args={[0.1, 0.2, 8, 14]} />
          <meshStandardMaterial
            color="#56B4FF"
            roughness={0.3}
            metalness={0.58}
          />
        </mesh>
        <mesh position={[7.15, 0.92, -3.88]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial
            color="#F5B84B"
            roughness={0.3}
            metalness={0.62}
          />
        </mesh>
      </group>

      {/* 2. MINI-FOGUETE LANÇÁVEL (-5.6, -5.2) */}
      <group position={[-5.6, 0, -5.2]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.52, 0.62, 0.96, 24]} />
          <meshStandardMaterial
            color="#0D1628"
            roughness={0.38}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.05, 24]} />
          <meshStandardMaterial
            color="#1E3256"
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>
        <group ref={rocketRef} position={[0, 1.05, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <capsuleGeometry args={[0.14, 0.46, 10, 18]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.14, 0.24, 16]} />
            <meshStandardMaterial
              color="#56B4FF"
              roughness={0.32}
              metalness={0.55}
            />
          </mesh>
          <mesh position={[0, 0.48, 0.12]}>
            <sphereGeometry args={[0.055, 14, 14]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
            <mesh
              key={a}
              position={[Math.cos(a) * 0.16, 0.18, Math.sin(a) * 0.16]}
              rotation={[0, -a, 0]}
            >
              <boxGeometry args={[0.14, 0.22, 0.03]} />
              <meshStandardMaterial
                color="#1E3256"
                roughness={0.35}
                metalness={0.68}
              />
            </mesh>
          ))}
          <mesh
            ref={rocketFlameRef}
            position={[0, -0.18, 0]}
            rotation={[Math.PI, 0, 0]}
            visible={false}
          >
            <coneGeometry args={[0.13, 0.52, 14]} />
            <meshBasicMaterial color="#56B4FF" />
          </mesh>
        </group>
      </group>

      {/* 3. BALANÇA DE GRAVIDADE PLANETÁRIA (-5.6, 5.2) */}
      <group position={[-5.6, 0, 5.2]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.72, 0.8, 0.28, 20]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 20]} />
          <meshStandardMaterial
            color="#F5B84B"
            roughness={0.3}
            metalness={0.68}
          />
        </mesh>
        <group ref={weightPlanetRef} position={[0, 1.72, 0]}>
          <mesh>
            <sphereGeometry
              args={[
                0.26 + Math.min(0.24, weightSample.gravityRatio * 0.09),
                20,
                20,
              ]}
            />
            <meshStandardMaterial
              color={weightSample.color}
              roughness={0.52}
              metalness={0.14}
            />
          </mesh>
          {weightSample.name === "Saturno" && (
            <mesh rotation={[Math.PI / 2.4, 0, 0]}>
              <ringGeometry args={[0.42, 0.68, 28]} />
              <meshBasicMaterial
                color="#FDE68A"
                side={THREE.DoubleSide}
                transparent
                opacity={0.85}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* 4. ESTUFA HIDROPÔNICA ESPACIAL VEGGIE (5.6, 5.2) */}
      <group position={[5.6, 0, 5.2]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.68, 0.76, 0.9, 20]} />
          <meshStandardMaterial
            color="#1B2A46"
            roughness={0.36}
            metalness={0.58}
          />
        </mesh>
        <group ref={plantsRef} position={[0, 0.92, 0]}>
          {([-0.24, 0, 0.24] as const).map((px, i) => (
            <group key={px} position={[px, 0, (i - 1) * 0.14]}>
              <mesh position={[0, 0.22, 0]}>
                <dodecahedronGeometry args={[0.22, 0]} />
                <meshStandardMaterial
                  color={props.hydroponicsLit ? "#34D399" : "#22C55E"}
                  emissive={props.hydroponicsLit ? "#34D399" : "#000000"}
                  emissiveIntensity={props.hydroponicsLit ? 0.35 : 0}
                  roughness={0.62}
                  metalness={0.08}
                />
              </mesh>
            </group>
          ))}
        </group>
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry
            args={[0.68, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshBasicMaterial
            color={props.hydroponicsLit ? "#73BFFF" : "#42D9E8"}
            transparent
            opacity={props.hydroponicsLit ? 0.28 : 0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 5. TELESCÓPIO INFRAVERMELHO COM ESCOTILHA NO TETO (Ala Norte: 3.6, -15.4) */}
      <group position={[3.6, 0, -15.4]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.24, 0.52, 1.1, 14]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.36}
            metalness={0.65}
          />
        </mesh>
        <group ref={telescopeTubeRef} position={[0, 1.25, 0]}>
          <group ref={telescopeTiltRef} rotation={[-0.62, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.24, 1.45, 16]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.32}
                metalness={0.55}
              />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
              <meshBasicMaterial color="#42D9E8" />
            </mesh>
            <mesh ref={telescopeBeamRef} position={[0, 3.6, 0]} visible={false}>
              <cylinderGeometry args={[0.06, 0.24, 5.8, 12, 1, true]} />
              <meshBasicMaterial
                color="#34D399"
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {/* Moldura + Escotilha Motorizada exatamente no teto da Ala Norte (y=4.56) */}
        <group position={[0, 4.56, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.55, 0.12, 10, 28]} />
            <meshStandardMaterial
              color="#3B5278"
              roughness={0.3}
              metalness={0.72}
            />
          </mesh>
          <mesh
            ref={telescopeSkyPortalRef}
            position={[0, 0.1, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            visible={false}
          >
            <circleGeometry args={[1.48, 24]} />
            <meshBasicMaterial color="#050912" side={THREE.DoubleSide} />
          </mesh>
          <mesh ref={telescopeHatchLRef} position={[-0.74, -0.02, 0]}>
            <boxGeometry args={[1.48, 0.12, 2.6]} />
            <meshStandardMaterial
              color="#1E3050"
              roughness={0.38}
              metalness={0.62}
            />
          </mesh>
          <mesh ref={telescopeHatchRRef} position={[0.74, -0.02, 0]}>
            <boxGeometry args={[1.48, 0.12, 2.6]} />
            <meshStandardMaterial
              color="#1E3050"
              roughness={0.38}
              metalness={0.62}
            />
          </mesh>
        </group>
      </group>

      {/* 6. BOTÃO DE ALERTA SOLAR (Ala Leste: 12.4, -4.4) */}
      <group position={[12.4, 0, -4.4]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.35, 0.44, 1.0, 14]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <mesh ref={beaconOrbRef} position={[0, 1.12, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial
            color="#F87171"
            emissive="#F87171"
            emissiveIntensity={0.65}
            roughness={0.28}
            metalness={0.3}
          />
        </mesh>
      </group>

      {/* 7. GLOBO CORTADO DA TERRA 3D EXPLODÍVEL (Ala Leste: 21.2, -4.4) */}
      <group position={[21.2, 0, -4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 0.96, 18]} />
          <meshStandardMaterial
            color="#1B2A46"
            roughness={0.36}
            metalness={0.62}
          />
        </mesh>
        <group position={[0, 1.56, 0]}>
          <mesh>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshBasicMaterial color="#FFF3B0" />
          </mesh>
          <mesh ref={earthOuterRef}>
            <sphereGeometry args={[0.3, 18, 18, 0, Math.PI * 1.4]} />
            <meshStandardMaterial
              color="#F5B84B"
              side={THREE.DoubleSide}
              roughness={0.45}
              metalness={0.3}
            />
          </mesh>
          <mesh ref={earthMantleRef}>
            <sphereGeometry args={[0.42, 20, 20, 0, Math.PI * 1.35]} />
            <meshStandardMaterial
              color="#F97316"
              side={THREE.DoubleSide}
              roughness={0.55}
              metalness={0.18}
            />
          </mesh>
          <mesh ref={earthCrustRef}>
            <sphereGeometry args={[0.52, 22, 22, 0, Math.PI * 1.3]} />
            <meshStandardMaterial
              color="#56B4FF"
              side={THREE.DoubleSide}
              roughness={0.48}
              metalness={0.16}
            />
          </mesh>
        </group>
      </group>

      {/* 8. SIMULADOR DE IMPACTO DE ASTEROIDES (Ala Leste: 21.2, 4.4) */}
      <group position={[21.2, 0, 4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.3, 0.96, 1.3]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <mesh position={[0, 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.52, 24]} />
          <meshBasicMaterial color="#F5B84B" />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#94A3B8"
            roughness={0.78}
            metalness={0.12}
          />
        </mesh>
        <group ref={meteorsGroupRef} visible={false}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i}>
              <coneGeometry args={[0.08, 0.36, 8]} />
              <meshBasicMaterial color="#F5B84B" />
            </mesh>
          ))}
        </group>
      </group>

      {/* 9. SCANNER DE ROCHA LUNAR APOLLO (Ala Oeste: -12.4, -4.6) */}
      <group position={[-12.4, 0, -4.6]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 1.0, 18]} />
          <meshStandardMaterial
            color="#1B2A46"
            roughness={0.36}
            metalness={0.62}
          />
        </mesh>
        <mesh ref={moonRockRef} position={[0, 1.65, 0]}>
          <dodecahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial
            color="#CBD5E1"
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>
        <mesh
          ref={moonLaserRingRef}
          position={[0, 1.65, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.5, 0.035, 8, 28]} />
          <meshBasicMaterial color="#42D9E8" />
        </mesh>
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 1.25, 20, 1, true]} />
          <meshBasicMaterial
            color="#73BFFF"
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 10. DISCO DE OURO DA VOYAGER 1977 (Ala Oeste: -12.4, 4.6) */}
      <group position={[-12.4, 0, 4.6]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.45, 0.55, 0.96, 18]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <group
          ref={goldenRecordRef}
          position={[0, 1.58, 0]}
          rotation={[0.25, 0, 0]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 0.06, 32]} />
            <meshStandardMaterial
              color="#F5B84B"
              emissive="#F5B84B"
              emissiveIntensity={0.28}
              roughness={0.24}
              metalness={0.85}
            />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <ringGeometry args={[0.16, 0.4, 24]} />
            <meshBasicMaterial color="#92400E" side={THREE.DoubleSide} />
          </mesh>
        </group>
        <mesh ref={goldenWaveRef} position={[0, 1.58, 0]} visible={false}>
          <torusGeometry args={[0.62, 0.03, 8, 28]} />
          <meshBasicMaterial color="#F5B84B" transparent opacity={0.78} />
        </mesh>
      </group>

      {/* 11. SIMULADOR DE BURACO NEGRO 3D (Ala Sul: -4.2, 21.4) */}
      <group position={[-4.2, 0, 21.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.52, 0.64, 0.96, 18]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <group position={[0, 1.72, 0]}>
          <mesh>
            <sphereGeometry args={[0.3, 20, 20]} />
            <meshBasicMaterial color="#02050A" />
          </mesh>
          <mesh ref={bhDiskRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
            <ringGeometry args={[0.38, 0.96, 36]} />
            <meshBasicMaterial
              color="#F5B84B"
              transparent
              opacity={0.82}
              side={THREE.DoubleSide}
            />
          </mesh>
          <group ref={bhJetsRef} visible={false}>
            <mesh position={[0, 0.85, 0]}>
              <coneGeometry args={[0.16, 1.4, 12, 1, true]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.62}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, -0.85, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.16, 1.4, 12, 1, true]} />
              <meshBasicMaterial
                color="#73BFFF"
                transparent
                opacity={0.62}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* 12. SINTETIZADOR CÓSMICO / SONIFICAÇÃO (Ala Sul: -4.2, 12.2) */}
      <group position={[-4.2, 0, 12.2]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.35, 1.1, 0.65]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        {([-0.42, -0.14, 0.14, 0.42] as const).map((kx, idx) => (
          <mesh key={kx} position={[kx, 1.14, 0.08]}>
            <boxGeometry args={[0.2, 0.08, 0.34]} />
            <meshStandardMaterial
              color={["#56B4FF", "#F5B84B", "#34D399", "#42D9E8"][idx]}
              roughness={0.32}
              metalness={0.55}
            />
          </mesh>
        ))}
        <group ref={jukeboxOrbsRef} position={[0, 1.55, 0]}>
          {[0, 1, 2].map((i) => {
            const a = (i * Math.PI * 2) / 3;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45]}
              >
                <octahedronGeometry args={[0.12, 0]} />
                <meshBasicMaterial
                  color={["#34D399", "#F5B84B", "#42D9E8"][i]}
                />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* 13. EASTER EGG: TERMINAL DO SINAL "WOW!" 1977 (Ala Norte: -3.6, -15.4) */}
      <group position={[-3.6, 0, -15.4]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.42, 0.54, 1.0, 16]} />
          <meshStandardMaterial
            color="#1B2A46"
            roughness={0.36}
            metalness={0.62}
          />
        </mesh>
        <group ref={wowDishRef} position={[0, 1.25, 0]}>
          <mesh rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.62, 0.14, 0.28, 20, 1, true]} />
            <meshStandardMaterial
              color="#CBD5E1"
              side={THREE.DoubleSide}
              roughness={0.35}
              metalness={0.6}
            />
          </mesh>
          <mesh position={[0, 0.34, 0.18]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color="#34D399" />
          </mesh>
        </group>
        <mesh
          ref={wowWaveRef}
          position={[0, 1.65, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.55, 0.035, 8, 28]} />
          <meshBasicMaterial color="#34D399" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* 14. EASTER EGG: MEMORIAL SPUTNIK & LAIKA 1957 (Ala Oeste: -21.2, -4.6) */}
      <group position={[-21.2, 0, -4.6]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.44, 0.54, 0.9, 16]} />
          <meshStandardMaterial
            color="#121C30"
            roughness={0.38}
            metalness={0.64}
          />
        </mesh>
        <group ref={sputnikRef} position={[0, 1.68, 0]}>
          <mesh>
            <sphereGeometry args={[0.32, 20, 20]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.22}
              metalness={0.86}
            />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a) => (
            <mesh
              key={a}
              position={[Math.cos(a) * 0.22, -0.32, Math.sin(a) * 0.22]}
              rotation={[Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45]}
            >
              <cylinderGeometry args={[0.015, 0.015, 0.95, 6]} />
              <meshStandardMaterial
                color="#9AAAC0"
                roughness={0.25}
                metalness={0.82}
              />
            </mesh>
          ))}
          <mesh ref={sputnikLightRef} position={[0, 0.36, 0]} visible={false}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
        </group>
      </group>

      {/* 15. EASTER EGG: XÍCARA DE CAFÉ ZERO-G DA ISS (Ala Sul: 4.2, 21.4) */}
      <group position={[4.2, 0, 21.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.96, 16]} />
          <meshStandardMaterial
            color="#1B2A46"
            roughness={0.36}
            metalness={0.62}
          />
        </mesh>
        <group ref={coffeeCupRef} position={[0, 1.32, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.13, 0.26, 16]} />
            <meshStandardMaterial
              color="#E2ECF8"
              roughness={0.38}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.14, 14]} />
            <meshBasicMaterial color="#78350F" />
          </mesh>
          <mesh position={[0.18, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.08, 0.025, 8, 16]} />
            <meshStandardMaterial
              color="#F5B84B"
              roughness={0.3}
              metalness={0.65}
            />
          </mesh>
          <mesh position={[0.05, 0.28, 0.04]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshBasicMaterial color="#92400E" />
          </mesh>
          <mesh position={[-0.08, 0.36, -0.03]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshBasicMaterial color="#92400E" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
