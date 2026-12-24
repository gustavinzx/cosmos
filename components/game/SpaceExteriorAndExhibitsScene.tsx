"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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
  effectsReduced,
}: {
  planetTextures: Record<string, THREE.Texture>;
  toonGradient: THREE.DataTexture;
  effectsReduced: boolean;
}) {
  const earthCloudsRef = useRef<THREE.Mesh>(null);
  const earthMoonPivotRef = useRef<THREE.Group>(null);
  const quasarDiskRef = useRef<THREE.Mesh>(null);
  const coloredStarsRef = useRef<THREE.Points>(null);

  const saturnRingGeo = useMemo(
    () => createRadialRingGeometry(9.2, 16.5, 64),
    []
  );
  useEffect(() => () => saturnRingGeo.dispose(), [saturnRingGeo]);

  // Estrelas coloridas desenhadas (ouro, ciano, lavanda, coral) em 360°
  const coloredStarsGeo = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#FFFDF5"),
      new THREE.Color("#7DD3FC"),
      new THREE.Color("#FFB830"),
      new THREE.Color("#FF7A4D"),
      new THREE.Color("#C4B5FD"),
    ];
    for (let i = 0; i < count; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - (2 * ((i * 73) % count)) / count);
      const r = 82 + (i % 5) * 14;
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

  useFrame((_state, delta) => {
    if (effectsReduced) return;
    const dt = Math.min(delta, 0.05);

    if (earthCloudsRef.current) earthCloudsRef.current.rotation.y += dt * 0.07;
    if (earthMoonPivotRef.current)
      earthMoonPivotRef.current.rotation.y += dt * 0.35;
    if (quasarDiskRef.current) quasarDiskRef.current.rotation.z += dt * 0.85;
    if (coloredStarsRef.current)
      coloredStarsRef.current.rotation.y += dt * 0.004;
  });

  return (
    <group>
      {/* Estrelas coloridas brilhantes em 360° */}
      <points ref={coloredStarsRef} geometry={coloredStarsGeo}>
        <pointsMaterial
          vertexColors
          size={1.65}
          sizeAttenuation
          transparent
          opacity={0.92}
        />
      </points>

      {/* Arco de Nebulosas & Via Láctea Ilustrada em 360° */}
      {(
        [
          { pos: [-75, 36, -90], r: 42, color: "#6D4AFF", op: 0.16 },
          { pos: [70, 42, -85], r: 46, color: "#38BDF8", op: 0.14 },
          { pos: [15, 58, -110], r: 52, color: "#C084FC", op: 0.13 },
          { pos: [-88, 22, 65], r: 48, color: "#FF7A4D", op: 0.12 },
          { pos: [88, 28, 72], r: 44, color: "#FFB830", op: 0.11 },
          { pos: [0, 72, 20], r: 54, color: "#4F46E5", op: 0.14 },
        ] as const
      ).map((n, idx) => (
        <mesh key={idx} position={n.pos}>
          <sphereGeometry args={[n.r, 16, 16]} />
          <meshBasicMaterial
            color={n.color}
            transparent
            opacity={n.op}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Faixa inclinada da Via Láctea atravessando a cúpula de vidro */}
      <mesh position={[0, 46, -20]} rotation={[0.52, 0.3, -0.35]}>
        <torusGeometry args={[112, 16, 10, 48]} />
        <meshBasicMaterial
          color="#818CF8"
          transparent
          opacity={0.075}
          depthWrite={false}
        />
      </mesh>

      {/* 1. TERRA COM NUVENS + LUA ORBITANDO (visível da Ala Leste e Praça Central) */}
      <group position={[48, 7, -14]}>
        <mesh rotation={[0.2, 0.8, 0.1]}>
          <sphereGeometry args={[8.5, 32, 32]} />
          <meshToonMaterial
            map={planetTextures["/textures/earth.jpg"]}
            gradientMap={toonGradient}
          />
        </mesh>
        <mesh ref={earthCloudsRef} scale={1.02}>
          <sphereGeometry args={[8.5, 24, 24]} />
          <meshBasicMaterial
            map={planetTextures["/textures/earth_clouds.jpg"]}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
        {/* Halo atmosférico azul */}
        <mesh scale={1.12}>
          <sphereGeometry args={[8.5, 22, 22]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.18}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
        {/* Lua orbitando a Terra */}
        <group ref={earthMoonPivotRef}>
          <mesh position={[14.2, 1.5, 0]}>
            <sphereGeometry args={[1.9, 18, 18]} />
            <meshToonMaterial
              map={planetTextures["/textures/mercury.jpg"]}
              gradientMap={toonGradient}
            />
          </mesh>
        </group>
      </group>

      {/* 2. SATURNO GIGANTE COM ANÉIS REAIS (visível do Norte-Leste e Cúpula!) */}
      <group position={[30, 12, -46]} rotation={[0.18, 0.3, -0.32]}>
        <mesh>
          <sphereGeometry args={[7.4, 28, 28]} />
          <meshToonMaterial
            map={planetTextures["/textures/saturn.jpg"]}
            gradientMap={toonGradient}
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

      {/* 3. JÚPITER GIGANTE (visível do Norte-Oeste e Praça Central) */}
      <mesh position={[-30, 11, -46]}>
        <sphereGeometry args={[9.4, 28, 28]} />
        <meshToonMaterial
          map={planetTextures["/textures/jupiter.jpg"]}
          gradientMap={toonGradient}
        />
      </mesh>

      {/* 4. MARTE GIGANTE (visível do Hangar NASA 3D na Ala Oeste) */}
      <mesh position={[-50, 6, 0]}>
        <sphereGeometry args={[8.8, 28, 28]} />
        <meshToonMaterial
          map={planetTextures["/textures/mars.jpg"]}
          gradientMap={toonGradient}
        />
      </mesh>

      {/* 5. NETUNO AZUL-PROFUNDO (visível da Ala Sul) */}
      <mesh position={[16, 8, 52]}>
        <sphereGeometry args={[7.8, 28, 28]} />
        <meshToonMaterial
          map={planetTextures["/textures/neptune.jpg"]}
          gradientMap={toonGradient}
        />
      </mesh>

      {/* 6. BURACO NEGRO / QUASAR DISTANTE COM DISCO DE ACREÇÃO (visível da Ala Sul-Oeste!) */}
      <group position={[-32, 16, 48]} rotation={[0.35, -0.5, 0.25]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial color="#050311" />
        </mesh>
        <mesh ref={quasarDiskRef} rotation={[Math.PI / 2.3, 0, 0]}>
          <ringGeometry args={[5.2, 12.8, 48]} />
          <meshBasicMaterial
            color="#FF7A4D"
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.3, 0, 0]}>
          <ringGeometry args={[4.8, 8.2, 48]} />
          <meshBasicMaterial
            color="#FFF3B0"
            transparent
            opacity={0.88}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Jatos relativísticos polares */}
        <mesh position={[0, 12, 0]}>
          <coneGeometry args={[1.6, 20, 14, 1, true]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -12, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[1.6, 20, 14, 1, true]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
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
  return (
    <group>
      {/* Anéis luminosos decorativos no alto da cúpula de vidro */}
      <mesh position={[0, 7.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.4, 0.14, 10, 48]} />
        <meshBasicMaterial color="#7DD3FC" />
      </mesh>
      <mesh position={[0, 10.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.8, 0.12, 10, 36]} />
        <meshBasicMaterial color="#FFB830" />
      </mesh>

      {/* Cadeira do Capitão atrás da mesa central Voyager */}
      <group position={[0, 0, -4.6]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.1, 0.28, 0.48, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[0.72, 0.14, 0.66]} />
          <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.96, -0.26]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[0.68, 0.86, 0.14]} />
          <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
        </mesh>
      </group>

      {/* 4 Bancos espaciais acolhedores nas diagonais da Praça Central */}
      {(
        [
          { pos: [8.4, 0, -7.8], rotY: -Math.PI / 4, color: "#FF7A4D" },
          { pos: [-8.4, 0, -7.8], rotY: Math.PI / 4, color: "#38BDF8" },
          { pos: [8.4, 0, 7.8], rotY: -(3 * Math.PI) / 4, color: "#4ADE80" },
          { pos: [-8.4, 0, 7.8], rotY: (3 * Math.PI) / 4, color: "#FFB830" },
        ] as const
      ).map((b, idx) => (
        <group key={idx} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[2.1, 0.18, 0.72]} />
            <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.9, 0.12, 0.58]} />
            <meshToonMaterial color={b.color} gradientMap={toonGradient} />
          </mesh>
          {([-0.75, 0.75] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.12, 0]}>
              <boxGeometry args={[0.16, 0.24, 0.54]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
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
            <ringGeometry args={[0.78, 0.96, 24]} />
            <meshBasicMaterial
              color={near ? "#FFFDF5" : toy.accentHex}
              transparent
              opacity={near ? 0.96 : 0.52}
            />
          </mesh>
        );
      })}

      {/* 1. ALAVANCA GRAVIDADE ZERO (6.4, -4.4) */}
      <group
        position={[6.4, 0, -4.4]}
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
          <cylinderGeometry args={[0.42, 0.54, 1.1, 16]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.08, 16]} />
          <meshToonMaterial
            color={props.zeroG ? "#38BDF8" : "#2C4D8C"}
            gradientMap={toonGradient}
          />
        </mesh>
        <group ref={leverRef} position={[0, 1.18, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.48, 10]} />
            <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshToonMaterial
              color={props.zeroG ? "#38BDF8" : "#FFB830"}
              emissive={props.zeroG ? "#38BDF8" : "#000000"}
              emissiveIntensity={props.zeroG ? 0.6 : 0}
              gradientMap={toonGradient}
            />
          </mesh>
        </group>
      </group>

      {/* Bandeja física apoiada no piso para os instrumentos de microgravidade */}
      <group
        position={[7.5, 0, -4.6]}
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
          <cylinderGeometry args={[0.32, 0.42, 0.68, 12]} />
          <meshToonMaterial color="#253257" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[1.65, 0.08, 1.35]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[1.7, 0.04, 1.4]} />
          <meshToonMaterial color="#38BDF8" gradientMap={toonGradient} />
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
        {/* Giroscópio orbital */}
        <group position={[7.05, 0.94, -4.35]}>
          <mesh>
            <sphereGeometry args={[0.16, 14, 14]} />
            <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.24, 0.026, 8, 22]} />
            <meshBasicMaterial color="#7DD3FC" />
          </mesh>
        </group>
        {/* Cápsula de amostra espacial */}
        <mesh position={[7.62, 0.91, -4.92]}>
          <capsuleGeometry args={[0.11, 0.22, 6, 12]} />
          <meshToonMaterial color="#7DD3FC" gradientMap={toonGradient} />
        </mesh>
        {/* Octaedro magnético de telemetria */}
        <mesh position={[7.95, 0.92, -4.25]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshToonMaterial color="#4ADE80" gradientMap={toonGradient} />
        </mesh>
      </group>

      {/* 2. MINI-FOGUETE LANÇÁVEL (-6.4, -4.4) */}
      <group position={[-6.4, 0, -4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.58, 0.68, 0.96, 18]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.08, 18]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
        </mesh>
        <group ref={rocketRef} position={[0, 1.05, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <capsuleGeometry args={[0.16, 0.46, 8, 14]} />
            <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.16, 0.26, 14]} />
            <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
          </mesh>
          <mesh position={[0, 0.48, 0.14]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
            <mesh
              key={a}
              position={[Math.cos(a) * 0.18, 0.18, Math.sin(a) * 0.18]}
              rotation={[0, -a, 0]}
            >
              <boxGeometry args={[0.16, 0.24, 0.04]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
            </mesh>
          ))}
          <mesh
            ref={rocketFlameRef}
            position={[0, -0.18, 0]}
            rotation={[Math.PI, 0, 0]}
            visible={false}
          >
            <coneGeometry args={[0.14, 0.55, 12]} />
            <meshBasicMaterial color="#FFB830" />
          </mesh>
        </group>
      </group>

      {/* 3. BALANÇA DE GRAVIDADE PLANETÁRIA (-6.4, 4.4) */}
      <group position={[-6.4, 0, 4.4]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.72, 0.8, 0.28, 20]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 20]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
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
            <meshToonMaterial
              color={weightSample.color}
              gradientMap={toonGradient}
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

      {/* 4. ESTUFA HIDROPÔNICA ESPACIAL VEGGIE (6.4, 4.4) */}
      <group position={[6.4, 0, 4.4]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.68, 0.76, 0.9, 20]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <group ref={plantsRef} position={[0, 0.92, 0]}>
          {([-0.24, 0, 0.24] as const).map((px, i) => (
            <group key={px} position={[px, 0, (i - 1) * 0.14]}>
              <mesh position={[0, 0.22, 0]}>
                <dodecahedronGeometry args={[0.22, 0]} />
                <meshToonMaterial
                  color={props.hydroponicsLit ? "#4ADE80" : "#22C55E"}
                  emissive={props.hydroponicsLit ? "#4ADE80" : "#000000"}
                  emissiveIntensity={props.hydroponicsLit ? 0.35 : 0}
                  gradientMap={toonGradient}
                />
              </mesh>
            </group>
          ))}
        </group>
        {/* Redoma de vidro + luz LED Veggie rosa/violeta da ISS */}
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry
            args={[0.68, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshBasicMaterial
            color={props.hydroponicsLit ? "#F472B6" : "#BAE6FD"}
            transparent
            opacity={props.hydroponicsLit ? 0.34 : 0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 5. TELESCÓPIO INFRAVERMELHO DE CÚPULA COM ESCOTILHA NO TETO (Ala Norte: 4.2, -16.8) */}
      <group position={[4.2, 0, -16.8]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.24, 0.52, 1.1, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <group ref={telescopeTubeRef} position={[0, 1.25, 0]}>
          <group ref={telescopeTiltRef} rotation={[-0.62, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.24, 1.45, 16]} />
              <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <mesh ref={telescopeBeamRef} position={[0, 3.6, 0]} visible={false}>
              <cylinderGeometry args={[0.06, 0.24, 5.8, 12, 1, true]} />
              <meshBasicMaterial
                color="#4ADE80"
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {/* Moldura + Escotilha Motorizada no Teto que abre para o espaço profundo! */}
        <group position={[0, 5.35, 0]}>
          {/* Moldura luminosa da cúpula de observação */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.65, 0.14, 10, 28]} />
            <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          </mesh>
          {/* Portal estrelado que revela o céu profundo quando a escotilha abre */}
          <mesh
            ref={telescopeSkyPortalRef}
            position={[0, 0.12, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            visible={false}
          >
            <circleGeometry args={[1.58, 24]} />
            <meshBasicMaterial color="#05081A" side={THREE.DoubleSide} />
          </mesh>
          {/* Folha esquerda da escotilha */}
          <mesh ref={telescopeHatchLRef} position={[-0.78, -0.02, 0]}>
            <boxGeometry args={[1.55, 0.14, 2.8]} />
            <meshToonMaterial color="#1E3A73" gradientMap={toonGradient} />
          </mesh>
          {/* Folha direita da escotilha */}
          <mesh ref={telescopeHatchRRef} position={[0.78, -0.02, 0]}>
            <boxGeometry args={[1.55, 0.14, 2.8]} />
            <meshToonMaterial color="#1E3A73" gradientMap={toonGradient} />
          </mesh>
        </group>
      </group>

      {/* 6. BOTÃO DE ALERTA SOLAR (Ala Leste: 14.0, -4.6) */}
      <group position={[14.0, 0, -4.6]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.35, 0.44, 1.0, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <mesh ref={beaconOrbRef} position={[0, 1.12, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshToonMaterial
            color="#F87171"
            emissive="#FF7A4D"
            emissiveIntensity={0.6}
            gradientMap={toonGradient}
          />
        </mesh>
      </group>

      {/* 7. GLOBO CORTADO DA TERRA 3D EXPLODÍVEL (Ala Leste: 22.8, -4.4) */}
      <group position={[22.8, 0, -4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 0.96, 18]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <group position={[0, 1.56, 0]}>
          {/* Núcleo interno sólido dourado */}
          <mesh>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshBasicMaterial color="#FFF3B0" />
          </mesh>
          {/* Núcleo externo laranja */}
          <mesh ref={earthOuterRef}>
            <sphereGeometry args={[0.3, 18, 18, 0, Math.PI * 1.4]} />
            <meshToonMaterial
              color="#FFB830"
              side={THREE.DoubleSide}
              gradientMap={toonGradient}
            />
          </mesh>
          {/* Manto vermelho-coral */}
          <mesh ref={earthMantleRef}>
            <sphereGeometry args={[0.42, 20, 20, 0, Math.PI * 1.35]} />
            <meshToonMaterial
              color="#FF6B3D"
              side={THREE.DoubleSide}
              gradientMap={toonGradient}
            />
          </mesh>
          {/* Crosta azul oceânica */}
          <mesh ref={earthCrustRef}>
            <sphereGeometry args={[0.52, 22, 22, 0, Math.PI * 1.3]} />
            <meshToonMaterial
              color="#26B7EC"
              side={THREE.DoubleSide}
              gradientMap={toonGradient}
            />
          </mesh>
        </group>
      </group>

      {/* 8. SIMULADOR DE IMPACTO DE ASTEROIDES (Ala Leste: 22.8, 4.4) */}
      <group position={[22.8, 0, 4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.3, 0.96, 1.3]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.52, 24]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshToonMaterial color="#A8A29E" gradientMap={toonGradient} />
        </mesh>
        <group ref={meteorsGroupRef} visible={false}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i}>
              <coneGeometry args={[0.08, 0.36, 8]} />
              <meshBasicMaterial color="#FFB830" />
            </mesh>
          ))}
        </group>
      </group>

      {/* 9. SCANNER DE ROCHA LUNAR APOLLO (Ala Oeste: -14.2, -4.4) */}
      <group position={[-14.2, 0, -4.4]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 1.0, 18]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <mesh ref={moonRockRef} position={[0, 1.65, 0]}>
          <dodecahedronGeometry args={[0.32, 1]} />
          <meshToonMaterial color="#CBD5E1" gradientMap={toonGradient} />
        </mesh>
        <mesh
          ref={moonLaserRingRef}
          position={[0, 1.65, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.5, 0.035, 8, 28]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 1.25, 20, 1, true]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 10. DISCO DE OURO DA VOYAGER 1977 (Ala Oeste: -14.2, 4.4) */}
      <group position={[-14.2, 0, 4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.45, 0.55, 0.96, 18]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <group
          ref={goldenRecordRef}
          position={[0, 1.58, 0]}
          rotation={[0.25, 0, 0]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 0.06, 32]} />
            <meshToonMaterial
              color="#FFD43B"
              emissive="#FFB830"
              emissiveIntensity={0.35}
              gradientMap={toonGradient}
            />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <ringGeometry args={[0.16, 0.4, 24]} />
            <meshBasicMaterial color="#92400E" side={THREE.DoubleSide} />
          </mesh>
        </group>
        <mesh ref={goldenWaveRef} position={[0, 1.58, 0]} visible={false}>
          <torusGeometry args={[0.62, 0.03, 8, 28]} />
          <meshBasicMaterial color="#FFB830" transparent opacity={0.78} />
        </mesh>
      </group>

      {/* 11. SIMULADOR DE BURACO NEGRO 3D (Ala Sul: -4.4, 23.2) */}
      <group position={[-4.4, 0, 23.2]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.52, 0.64, 0.96, 18]} />
          <meshToonMaterial color="#1E1B4B" gradientMap={toonGradient} />
        </mesh>
        <group position={[0, 1.72, 0]}>
          <mesh>
            <sphereGeometry args={[0.3, 20, 20]} />
            <meshBasicMaterial color="#050311" />
          </mesh>
          <mesh ref={bhDiskRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
            <ringGeometry args={[0.38, 0.96, 36]} />
            <meshBasicMaterial
              color="#FF7A4D"
              transparent
              opacity={0.86}
              side={THREE.DoubleSide}
            />
          </mesh>
          <group ref={bhJetsRef} visible={false}>
            <mesh position={[0, 0.85, 0]}>
              <coneGeometry args={[0.16, 1.4, 12, 1, true]} />
              <meshBasicMaterial
                color="#A78BFA"
                transparent
                opacity={0.65}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, -0.85, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.16, 1.4, 12, 1, true]} />
              <meshBasicMaterial
                color="#A78BFA"
                transparent
                opacity={0.65}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* 12. SINTETIZADOR CÓSMICO / SONIFICAÇÃO (Ala Sul: 0, 14.4) */}
      <group position={[0, 0, 14.4]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.35, 1.1, 0.65]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        {([-0.42, -0.14, 0.14, 0.42] as const).map((kx, idx) => (
          <mesh key={kx} position={[kx, 1.14, 0.08]}>
            <boxGeometry args={[0.2, 0.08, 0.34]} />
            <meshToonMaterial
              color={["#FF7A4D", "#FFB830", "#4ADE80", "#38BDF8"][idx]}
              gradientMap={toonGradient}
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
                  color={["#4ADE80", "#FFB830", "#38BDF8"][i]}
                />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* 13. EASTER EGG: TERMINAL DO SINAL "WOW!" 1977 (Ala Norte: -4.4, -17.2) */}
      <group position={[-4.4, 0, -17.2]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.42, 0.54, 1.0, 16]} />
          <meshToonMaterial color="#1E3A73" gradientMap={toonGradient} />
        </mesh>
        <group ref={wowDishRef} position={[0, 1.25, 0]}>
          <mesh rotation={[0.55, 0, 0]}>
            <cylinderGeometry args={[0.62, 0.14, 0.28, 20, 1, true]} />
            <meshToonMaterial
              color="#EAE3D4"
              side={THREE.DoubleSide}
              gradientMap={toonGradient}
            />
          </mesh>
          <mesh position={[0, 0.34, 0.18]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color="#4ADE80" />
          </mesh>
        </group>
        <mesh
          ref={wowWaveRef}
          position={[0, 1.65, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.55, 0.035, 8, 28]} />
          <meshBasicMaterial color="#4ADE80" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* 14. EASTER EGG: MEMORIAL SPUTNIK & LAIKA 1957 (Ala Oeste: -23.2, -4.6) */}
      <group position={[-23.2, 0, -4.6]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.44, 0.54, 0.9, 16]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <group ref={sputnikRef} position={[0, 1.68, 0]}>
          <mesh>
            <sphereGeometry args={[0.32, 20, 20]} />
            <meshToonMaterial color="#E2E8F0" gradientMap={toonGradient} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a) => (
            <mesh
              key={a}
              position={[Math.cos(a) * 0.22, -0.32, Math.sin(a) * 0.22]}
              rotation={[Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45]}
            >
              <cylinderGeometry args={[0.015, 0.015, 0.95, 6]} />
              <meshToonMaterial color="#CBD5E1" gradientMap={toonGradient} />
            </mesh>
          ))}
          <mesh ref={sputnikLightRef} position={[0, 0.36, 0]} visible={false}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshBasicMaterial color="#7DD3FC" />
          </mesh>
        </group>
      </group>

      {/* 15. EASTER EGG: XÍCARA DE CAFÉ ZERO-G DA ISS (Ala Sul: 4.4, 23.2) */}
      <group position={[4.4, 0, 23.2]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.42, 0.52, 0.96, 16]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
        </mesh>
        <group ref={coffeeCupRef} position={[0, 1.32, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.13, 0.26, 16]} />
            <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.14, 14]} />
            <meshBasicMaterial color="#78350F" />
          </mesh>
          <mesh position={[0.18, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.08, 0.025, 8, 16]} />
            <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          </mesh>
          {/* Gotinhas flutuantes de café em microgravidade */}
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
