"use client";

import { Edges, Outlines } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  OBSERVATORY_TOYS,
  PLANET_WEIGHT_SAMPLES,
  type GameToyId,
  type NearbyInteractable,
} from "@/lib/game/world-layout";

const INK = "#09071A";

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
  const cometRef = useRef<THREE.Group>(null);
  const satelliteRef = useRef<THREE.Group>(null);
  const asteroidsRef = useRef<THREE.InstancedMesh>(null);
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

  // 42 asteroides cartoon flutuando ao redor da nave
  useEffect(() => {
    const mesh = asteroidsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const r = 48 + (i % 6) * 7.5;
      const y = -6 + ((i * 29) % 32);
      const s = 0.55 + (i % 5) * 0.25;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.rotation.set(i * 0.6, i * 1.1, i * 0.4);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    if (effectsReduced) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (earthCloudsRef.current) earthCloudsRef.current.rotation.y += dt * 0.07;
    if (earthMoonPivotRef.current)
      earthMoonPivotRef.current.rotation.y += dt * 0.35;
    if (quasarDiskRef.current) quasarDiskRef.current.rotation.z += dt * 0.85;
    if (asteroidsRef.current) asteroidsRef.current.rotation.y += dt * 0.018;
    if (coloredStarsRef.current)
      coloredStarsRef.current.rotation.y += dt * 0.004;

    // Cometa cruzando o céu sobre a cúpula de vidro
    if (cometRef.current) {
      const a = t * 0.16;
      const cx = Math.cos(a) * 68;
      const cz = Math.sin(a) * 68;
      const cy = 28 + Math.sin(a * 2) * 8;
      cometRef.current.position.set(cx, cy, cz);
      cometRef.current.lookAt(
        Math.cos(a + 0.05) * 68,
        cy,
        Math.sin(a + 0.05) * 68
      );
    }

    // Satélite orbital passando suavemente perto da nave
    if (satelliteRef.current) {
      const a = -t * 0.12 + 1.4;
      satelliteRef.current.position.set(
        Math.cos(a) * 38,
        16 + Math.sin(t * 0.4) * 2.5,
        Math.sin(a) * 38
      );
      satelliteRef.current.rotation.y = -a;
    }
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
          <Outlines thickness={0.26} color={INK} />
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
            <Outlines thickness={0.08} color={INK} />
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
          <Outlines thickness={0.22} color={INK} />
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
        <Outlines thickness={0.28} color={INK} />
      </mesh>

      {/* 4. MARTE GIGANTE (visível do Hangar NASA 3D na Ala Oeste) */}
      <mesh position={[-50, 6, 0]}>
        <sphereGeometry args={[8.8, 28, 28]} />
        <meshToonMaterial
          map={planetTextures["/textures/mars.jpg"]}
          gradientMap={toonGradient}
        />
        <Outlines thickness={0.26} color={INK} />
      </mesh>

      {/* 5. NETUNO AZUL-PROFUNDO (visível da Ala Sul) */}
      <mesh position={[16, 8, 52]}>
        <sphereGeometry args={[7.8, 28, 28]} />
        <meshToonMaterial
          map={planetTextures["/textures/neptune.jpg"]}
          gradientMap={toonGradient}
        />
        <Outlines thickness={0.24} color={INK} />
      </mesh>

      {/* 6. BURACO NEGRO / QUASAR DISTANTE COM DISCO DE ACREÇÃO (visível da Ala Sul-Oeste!) */}
      <group position={[-32, 16, 48]} rotation={[0.35, -0.5, 0.25]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial color="#050311" />
          <Outlines thickness={0.22} color="#FFB830" />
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

      {/* Asteroides cartoon flutuando ao redor do Observatório */}
      <instancedMesh ref={asteroidsRef} args={[undefined, undefined, 42]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshToonMaterial color="#9F96B8" gradientMap={toonGradient} />
      </instancedMesh>

      {/* Cometa brilhante cruzando o céu acima da cúpula */}
      <group ref={cometRef} position={[45, 28, -45]}>
        <mesh>
          <sphereGeometry args={[0.9, 14, 14]} />
          <meshBasicMaterial color="#FFFDF5" />
          <Outlines thickness={0.08} color={INK} />
        </mesh>
        <mesh position={[0, 0, -6.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.2, 13, 12, 1, true]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Satélite cartoon orbitando fora da cúpula */}
      <group ref={satelliteRef} position={[34, 16, 12]}>
        <mesh>
          <boxGeometry args={[1.1, 0.9, 1.1]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Edges threshold={25} color={INK} />
        </mesh>
        {([-2.2, 2.2] as const).map((px) => (
          <mesh key={px} position={[px, 0, 0]}>
            <boxGeometry args={[2.6, 0.08, 1.0]} />
            <meshToonMaterial color="#38BDF8" gradientMap={toonGradient} />
            <Edges threshold={25} color={INK} />
          </mesh>
        ))}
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
          <Outlines thickness={0.018} color={INK} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[0.72, 0.14, 0.66]} />
          <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK} />
        </mesh>
        <mesh position={[0, 0.96, -0.26]} rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[0.68, 0.86, 0.14]} />
          <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK} />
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
            <Edges threshold={25} color={INK} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.9, 0.12, 0.58]} />
            <meshToonMaterial color={b.color} gradientMap={toonGradient} />
            <Edges threshold={25} color={INK} />
          </mesh>
          {([-0.75, 0.75] as const).map((lx) => (
            <mesh key={lx} position={[lx, 0.12, 0]}>
              <boxGeometry args={[0.16, 0.24, 0.54]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
              <Edges threshold={25} color={INK} />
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
  const telescopeBeamRef = useRef<THREE.Mesh>(null);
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
    if (floatPropsRef.current && !effectsReduced) {
      floatPropsRef.current.children.forEach((child, i) => {
        const baseY = i === 2 ? 1.35 : 0.34;
        const targetY = props.zeroG
          ? baseY + 1.55 + Math.sin(t * 1.9 + i * 2.0) * 0.38
          : baseY;
        child.position.y = THREE.MathUtils.lerp(
          child.position.y,
          targetY,
          dt * 4
        );
        if (props.zeroG) {
          child.rotation.x += dt * (0.4 + i * 0.14);
          child.rotation.z += dt * (0.35 - i * 0.1);
        } else {
          child.rotation.x = THREE.MathUtils.lerp(child.rotation.x, 0, dt * 6);
          child.rotation.z = THREE.MathUtils.lerp(child.rotation.z, 0, dt * 6);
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

    // 5. Telescópio de Cúpula
    const scanningSky = now < props.telescopeScanUntil;
    if (telescopeTubeRef.current && !effectsReduced) {
      telescopeTubeRef.current.rotation.y = scanningSky
        ? Math.sin(t * 2.4) * 0.9
        : Math.sin(t * 0.35) * 0.25;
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
      <group position={[6.4, 0, -4.4]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.42, 0.54, 1.1, 16]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
          <Outlines thickness={0.022} color={INK} />
        </mesh>
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.08, 16]} />
          <meshToonMaterial
            color={props.zeroG ? "#38BDF8" : "#2C4D8C"}
            gradientMap={toonGradient}
          />
          <Outlines thickness={0.018} color={INK} />
        </mesh>
        <group ref={leverRef} position={[0, 1.18, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.48, 10]} />
            <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
            <Outlines thickness={0.012} color={INK} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshToonMaterial
              color={props.zeroG ? "#38BDF8" : "#FFB830"}
              emissive={props.zeroG ? "#38BDF8" : "#000000"}
              emissiveIntensity={props.zeroG ? 0.6 : 0}
              gradientMap={toonGradient}
            />
            <Outlines thickness={0.016} color={INK} />
          </mesh>
        </group>
      </group>

      {/* Props que flutuam de verdade quando Gravidade Zero está LIGADA! */}
      <group ref={floatPropsRef}>
        <mesh position={[4.2, 0.34, 4.4]}>
          <boxGeometry args={[0.64, 0.64, 0.64]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Edges threshold={25} color={INK} />
        </mesh>
        <mesh position={[-4.2, 0.34, 4.2]}>
          <boxGeometry args={[0.58, 0.58, 0.58]} />
          <meshToonMaterial color="#38BDF8" gradientMap={toonGradient} />
          <Edges threshold={25} color={INK} />
        </mesh>
        <mesh position={[3.2, 1.35, -3.2]}>
          <cylinderGeometry args={[0.11, 0.1, 0.2, 14]} />
          <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
          <Outlines thickness={0.014} color={INK} />
        </mesh>
      </group>

      {/* 2. MINI-FOGUETE LANÇÁVEL (-6.4, -4.4) */}
      <group position={[-6.4, 0, -4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.58, 0.68, 0.96, 18]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
          <Outlines thickness={0.022} color={INK} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.08, 18]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK} />
        </mesh>
        <group ref={rocketRef} position={[0, 1.05, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <capsuleGeometry args={[0.16, 0.46, 8, 14]} />
            <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
            <Outlines thickness={0.016} color={INK} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.16, 0.26, 14]} />
            <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
            <Outlines thickness={0.015} color={INK} />
          </mesh>
          <mesh position={[0, 0.48, 0.14]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color="#38BDF8" />
            <Outlines thickness={0.012} color={INK} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
            <mesh
              key={a}
              position={[Math.cos(a) * 0.18, 0.18, Math.sin(a) * 0.18]}
              rotation={[0, -a, 0]}
            >
              <boxGeometry args={[0.16, 0.24, 0.04]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
              <Outlines thickness={0.012} color={INK} />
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
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 20]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Outlines thickness={0.015} color={INK} />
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
            <Outlines thickness={0.02} color={INK} />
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
          <Outlines thickness={0.022} color={INK} />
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
                <Outlines thickness={0.015} color={INK} />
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

      {/* 5. TELESCÓPIO INFRAVERMELHO DE CÚPULA (Ala Norte: 4.2, -16.8) */}
      <group position={[4.2, 0, -16.8]}>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.24, 0.52, 1.1, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <group ref={telescopeTubeRef} position={[0, 1.25, 0]}>
          <group rotation={[-0.65, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.24, 1.45, 16]} />
              <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
              <Outlines thickness={0.02} color={INK} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
              <meshBasicMaterial color="#38BDF8" />
              <Outlines thickness={0.014} color={INK} />
            </mesh>
            <mesh ref={telescopeBeamRef} position={[0, 5.2, 0]} visible={false}>
              <cylinderGeometry args={[0.04, 0.18, 9, 12, 1, true]} />
              <meshBasicMaterial
                color="#4ADE80"
                transparent
                opacity={0.55}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* 6. BOTÃO DE ALERTA SOLAR (Ala Leste: 14.0, -4.6) */}
      <group position={[14.0, 0, -4.6]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.35, 0.44, 1.0, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <mesh ref={beaconOrbRef} position={[0, 1.12, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshToonMaterial
            color="#F87171"
            emissive="#FF7A4D"
            emissiveIntensity={0.6}
            gradientMap={toonGradient}
          />
          <Outlines thickness={0.018} color={INK} />
        </mesh>
      </group>

      {/* 7. GLOBO CORTADO DA TERRA 3D EXPLODÍVEL (Ala Leste: 22.8, -4.4) */}
      <group position={[22.8, 0, -4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.48, 0.58, 0.96, 18]} />
          <meshToonMaterial color="#EAE3D4" gradientMap={toonGradient} />
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <group position={[0, 1.56, 0]}>
          {/* Núcleo interno sólido dourado */}
          <mesh>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshBasicMaterial color="#FFF3B0" />
            <Outlines thickness={0.014} color={INK} />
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
            <Outlines thickness={0.02} color={INK} />
          </mesh>
        </group>
      </group>

      {/* 8. SIMULADOR DE IMPACTO DE ASTEROIDES (Ala Leste: 22.8, 4.4) */}
      <group position={[22.8, 0, 4.4]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.3, 0.96, 1.3]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Edges threshold={25} color={INK} />
        </mesh>
        <mesh position={[0, 0.98, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.52, 24]} />
          <meshBasicMaterial color="#FF7A4D" />
        </mesh>
        <mesh position={[0, 1.28, 0]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshToonMaterial color="#A8A29E" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={INK} />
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
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <mesh ref={moonRockRef} position={[0, 1.65, 0]}>
          <dodecahedronGeometry args={[0.32, 1]} />
          <meshToonMaterial color="#CBD5E1" gradientMap={toonGradient} />
          <Outlines thickness={0.022} color={INK} />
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
          <Outlines thickness={0.02} color={INK} />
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
            <Outlines thickness={0.02} color={INK} />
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
          <Outlines thickness={0.022} color={INK} />
        </mesh>
        <group position={[0, 1.72, 0]}>
          <mesh>
            <sphereGeometry args={[0.3, 20, 20]} />
            <meshBasicMaterial color="#050311" />
            <Outlines thickness={0.025} color="#FFB830" />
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
          <Edges threshold={25} color={INK} />
        </mesh>
        {([-0.42, -0.14, 0.14, 0.42] as const).map((kx, idx) => (
          <mesh key={kx} position={[kx, 1.14, 0.08]}>
            <boxGeometry args={[0.2, 0.08, 0.34]} />
            <meshToonMaterial
              color={["#FF7A4D", "#FFB830", "#4ADE80", "#38BDF8"][idx]}
              gradientMap={toonGradient}
            />
            <Edges threshold={25} color={INK} />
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
    </group>
  );
}
