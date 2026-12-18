"use client";

import { Outlines, Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";

const INK = "#09071A";

interface PlanetSurfaceSceneProps {
  visible: boolean;
  destination: CosmicDestinationSpec | null;
  toonGradient: THREE.DataTexture;
  liteMode: boolean;
  effectsReduced: boolean;
  onInspectPlanet: () => void;
  onTakeOff: () => void;
}

const CRATER_LAYOUT: ReadonlyArray<{
  pos: [number, number, number];
  r: number;
}> = [
  { pos: [-5.8, 0.03, -4.4], r: 2.1 },
  { pos: [-9.2, 0.03, 2.8], r: 2.5 },
  { pos: [8.4, 0.03, 4.6], r: 2.2 },
  { pos: [9.8, 0.03, -5.8], r: 1.9 },
  { pos: [-3.4, 0.03, 8.8], r: 2.4 },
  { pos: [3.2, 0.03, 9.6], r: 1.6 },
  { pos: [-8.6, 0.03, -8.4], r: 1.8 },
];

const ROCK_LAYOUT: ReadonlyArray<{
  pos: [number, number, number];
  scale: [number, number, number];
  rotY: number;
}> = [
  { pos: [-11.5, 0.75, -5.2], scale: [1.3, 1.4, 1.1], rotY: 0.4 },
  { pos: [-12.2, 0.9, 1.6], scale: [1.5, 1.8, 1.2], rotY: 1.1 },
  { pos: [-7.5, 0.65, -10.8], scale: [1.2, 1.2, 1.0], rotY: 2.2 },
  { pos: [11.2, 0.85, -7.8], scale: [1.4, 1.6, 1.3], rotY: 0.8 },
  { pos: [12.4, 0.7, 2.2], scale: [1.3, 1.3, 1.2], rotY: 1.9 },
  { pos: [7.8, 0.65, 10.6], scale: [1.2, 1.1, 1.4], rotY: 2.7 },
  { pos: [-8.4, 0.8, 9.8], scale: [1.4, 1.5, 1.1], rotY: 0.2 },
  { pos: [2.2, 0.95, -12.6], scale: [1.7, 2.0, 1.4], rotY: 1.5 },
  { pos: [-2.8, 0.75, -12.2], scale: [1.1, 1.4, 1.0], rotY: 0.6 },
];

const CLOUD_PUFFS: ReadonlyArray<{
  pos: [number, number, number];
  r: number;
}> = [
  { pos: [-13, -1.8, -11], r: 4.5 },
  { pos: [14, -2.1, -9], r: 5.0 },
  { pos: [-14, -1.6, 10], r: 4.8 },
  { pos: [13, -2.0, 12], r: 5.2 },
  { pos: [0, -2.3, -16], r: 5.8 },
  { pos: [0, -2.2, 16], r: 5.4 },
];

/**
 * Diorama 3D jogável da superfície de qualquer planeta ou exoplaneta pousável!
 * O astronauta caminha com a gravidade real do planeta ao lado do Foguete Cosmos
 * pousado e da Estação de Pesquisa holográfica (clicáveis para abrir detalhes NASA).
 */
export function PlanetSurfaceScene({
  visible,
  destination,
  toonGradient,
  liteMode,
  effectsReduced,
  onInspectPlanet,
  onTakeOff,
}: PlanetSurfaceSceneProps) {
  const holoOrbRef = useRef<THREE.Mesh>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);
  const flagClothRef = useRef<THREE.Mesh>(null);
  const rocketSteamRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!visible || effectsReduced) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (holoOrbRef.current) {
      holoOrbRef.current.rotation.y += dt * 1.3;
      holoOrbRef.current.position.y = 2.1 + Math.sin(t * 2.5) * 0.14;
    }
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z += dt * 0.9;
    }
    if (flagClothRef.current) {
      flagClothRef.current.rotation.y = Math.sin(t * 3.1) * 0.14;
    }
    if (rocketSteamRef.current) {
      const s = 1 + Math.sin(t * 4.5) * 0.12;
      rocketSteamRef.current.scale.set(s, 1, s);
    }
  });

  if (!destination) return null;

  const theme = destination.surfaceTheme;
  const starColor = destination.hostStarColorHex ?? "#FFB830";

  return (
    <group visible={visible}>
      {/* Iluminação estilizada do céu planetário */}
      <ambientLight intensity={0.62} color="#DDE7FF" />
      <hemisphereLight
        args={[theme.horizonHex, theme.craterHex, 0.68]}
        position={[0, 24, 0]}
      />
      <directionalLight
        position={[18, 26, -14]}
        intensity={1.55}
        color="#FFF5DF"
      />
      <pointLight
        position={[0, 5.5, -4.6]}
        intensity={2.2}
        distance={16}
        color={theme.accentHex}
      />

      {/* Céu estrelado + abóbada atmosférica */}
      <Stars
        radius={130}
        depth={45}
        count={liteMode ? 700 : 1600}
        factor={3.6}
        saturation={0.25}
        fade
        speed={0}
      />

      {/* Estrela / Sol local brilhando no céu */}
      <group position={[26, 22, -46]}>
        <mesh>
          <sphereGeometry args={[4.4, 24, 24]} />
          <meshBasicMaterial color={starColor} />
        </mesh>
        <mesh scale={1.55}>
          <sphereGeometry args={[4.4, 20, 20]} />
          <meshBasicMaterial
            color={starColor}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Anéis gigantes cruzando o céu em Saturno / Urano */}
      {theme.hasRingsInSky && (
        <mesh position={[0, 6, -34]} rotation={[1.22, 0.25, 0.18]}>
          <ringGeometry args={[28, 42, 64]} />
          <meshBasicMaterial
            color={theme.rockHex}
            transparent
            opacity={0.34}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Halo de horizonte colorido ao redor da ilha planetária */}
      <mesh position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[16.2, 34, 48]} />
        <meshBasicMaterial
          color={theme.horizonHex}
          transparent
          opacity={0.24}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* ============================================================
          SOLO PLANETÁRIO CLICÁVEL (Clique em qualquer ponto para detalhes!)
         ============================================================ */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInspectPlanet();
        }}
      >
        {/* Camada superior transparente de detecção limpa de clique sobre todo o planeta */}
        <mesh
          position={[0, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectPlanet();
          }}
        >
          <circleGeometry args={[16.2, 44]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {theme.isGasDeck ? (
          /* Plataforma flutuante científica para gigantes gasosos (honestidade científica!) */
          <group>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[15.8, 13.8, 0.7, 36]} />
              <meshToonMaterial color="#262554" gradientMap={toonGradient} />
              <Outlines thickness={0.07} color={INK} />
            </mesh>
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[14.4, 15.6, 48]} />
              <meshBasicMaterial color={theme.accentHex} />
            </mesh>
            {/* Camadas de nuvens coloridas girando abaixo da plataforma */}
            <mesh position={[0, -3.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[52, 48]} />
              <meshToonMaterial
                color={theme.groundHex}
                gradientMap={toonGradient}
              />
            </mesh>
            {CLOUD_PUFFS.map((puff, i) => (
              <mesh key={i} position={puff.pos}>
                <sphereGeometry args={[puff.r, 16, 14]} />
                <meshToonMaterial
                  color={i % 2 === 0 ? theme.rockHex : theme.groundHex}
                  gradientMap={toonGradient}
                />
                <Outlines thickness={0.06} color={INK} />
              </mesh>
            ))}
          </group>
        ) : (
          /* Superfície sólida com crateras, rochas e bioma do planeta */
          <group>
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[16.5, 14.5, 0.9, 44]} />
              <meshToonMaterial
                color={theme.groundHex}
                gradientMap={toonGradient}
              />
              <Outlines thickness={0.08} color={INK} />
            </mesh>

            {/* Crateras estilizadas */}
            {CRATER_LAYOUT.map((c, idx) => (
              <group key={idx} position={c.pos}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[c.r * 0.78, 22]} />
                  <meshToonMaterial
                    color={theme.craterHex}
                    gradientMap={toonGradient}
                  />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                  <torusGeometry args={[c.r * 0.86, 0.16, 8, 24]} />
                  <meshToonMaterial
                    color={theme.rockHex}
                    gradientMap={toonGradient}
                  />
                  <Outlines thickness={0.03} color={INK} />
                </mesh>
              </group>
            ))}

            {/* Formações rochosas cartoon ao redor */}
            {ROCK_LAYOUT.map((r, idx) => (
              <mesh
                key={idx}
                position={r.pos}
                scale={r.scale}
                rotation={[0, r.rotY, 0]}
              >
                <dodecahedronGeometry args={[0.9, 0]} />
                <meshToonMaterial
                  color={theme.rockHex}
                  gradientMap={toonGradient}
                />
                <Outlines thickness={0.05} color={INK} />
              </mesh>
            ))}
          </group>
        )}

        {/* Lagoa de água líquida (Terra, Proxima b, TRAPPIST-1 e) */}
        {theme.hasWater && !theme.isGasDeck && (
          <group position={[-6.4, 0.04, 4.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[3.4, 28]} />
              <meshToonMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.28}
                gradientMap={toonGradient}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
              <torusGeometry args={[3.45, 0.12, 8, 28]} />
              <meshBasicMaterial color="#BAE6FD" />
            </mesh>
          </group>
        )}

        {/* Fissuras de lava brilhante (Vênus, 55 Cancri e) */}
        {theme.hasLava && !theme.isGasDeck && (
          <group position={[-6.2, 0.05, 4.0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.8, 22]} />
              <meshBasicMaterial color="#FF6B3D" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <circleGeometry args={[1.6, 18]} />
              <meshBasicMaterial color="#FFD43B" />
            </mesh>
          </group>
        )}

        {/* Cristais de gelo / silicatos brilhantes */}
        {theme.hasIceCrystals && (
          <group>
            {[
              [-9.5, 1.1, -2.5],
              [9.4, 1.25, -2.0],
              [6.2, 0.95, 7.2],
              [-5.5, 1.0, 8.0],
            ].map((pos, idx) => (
              <mesh
                key={idx}
                position={pos as [number, number, number]}
                rotation={[0.15, idx * 0.9, -0.1]}
              >
                <coneGeometry args={[0.55, 2.2, 6]} />
                <meshToonMaterial
                  color="#7DD3FC"
                  emissive="#38BDF8"
                  emissiveIntensity={0.35}
                  gradientMap={toonGradient}
                />
                <Outlines thickness={0.04} color={INK} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ============================================================
          ESTAÇÃO DE PESQUISA & BANDEIRA DO PLANETA (CLIQUE PARA DETALHES!)
         ============================================================ */}
      <group
        position={[0, 0, -4.6]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectPlanet();
        }}
      >
        {/* Base do scanner */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[1.45, 1.7, 0.32, 20]} />
          <meshToonMaterial color="#252352" gradientMap={toonGradient} />
          <Outlines thickness={0.04} color={INK} />
        </mesh>
        <mesh
          ref={beaconRingRef}
          position={[0, 0.34, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.3, 0.08, 10, 28]} />
          <meshBasicMaterial color={theme.accentHex} />
        </mesh>

        {/* Esfera holográfica giratória do planeta */}
        <mesh ref={holoOrbRef} position={[0, 2.1, 0]}>
          <sphereGeometry args={[0.68, 22, 22]} />
          <meshToonMaterial
            color={destination.bodyColorHex}
            emissive={destination.bodySecondaryHex}
            emissiveIntensity={0.35}
            gradientMap={toonGradient}
          />
          <Outlines thickness={0.04} color={INK} />
        </mesh>

        {/* Bandeira Cosmos fincada ao lado */}
        <group position={[-1.9, 0, 0.4]}>
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.7, 10]} />
            <meshToonMaterial color="#E5E9F8" gradientMap={toonGradient} />
            <Outlines thickness={0.02} color={INK} />
          </mesh>
          <mesh ref={flagClothRef} position={[0.62, 2.25, 0]}>
            <boxGeometry args={[1.18, 0.68, 0.06]} />
            <meshToonMaterial
              color="#FF7A4D"
              emissive="#FF7A4D"
              emissiveIntensity={0.2}
              gradientMap={toonGradient}
            />
            <Outlines thickness={0.025} color={INK} />
          </mesh>
        </group>
      </group>

      {/* ============================================================
          FOGUETE COSMOS POUSADO NA SUPERFÍCIE (CLIQUE PARA DECOLAR!)
         ============================================================ */}
      <group
        position={[5.0, 0, -2.4]}
        rotation={[0, -0.55, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onTakeOff();
        }}
      >
        {/* Base de pouso circular */}
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 2.1, 28]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
        {/* Vapor sutil sob o bocal */}
        <mesh
          ref={rocketSteamRef}
          position={[0, 0.14, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[1.3, 20]} />
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0.38}
            depthWrite={false}
          />
        </mesh>

        {/* 3 Pernas de pouso */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
          <mesh
            key={a}
            position={[Math.cos(a) * 0.92, 0.72, Math.sin(a) * 0.92]}
            rotation={[0, -a, 0.42]}
          >
            <boxGeometry args={[0.18, 1.6, 0.18]} />
            <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
            <Outlines thickness={0.025} color={INK} />
          </mesh>
        ))}

        {/* Fuselagem vertical do Foguete */}
        <mesh position={[0, 2.6, 0]}>
          <capsuleGeometry args={[0.88, 2.3, 10, 18]} />
          <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
          <Outlines thickness={0.05} color={INK} />
        </mesh>
        {/* Nariz coral */}
        <mesh position={[0, 4.55, 0]}>
          <coneGeometry args={[0.88, 1.35, 18]} />
          <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
          <Outlines thickness={0.045} color={INK} />
        </mesh>
        {/* Escotilha turquesa */}
        <mesh position={[0, 3.05, 0.76]}>
          <sphereGeometry args={[0.46, 16, 16]} />
          <meshBasicMaterial color="#38BDF8" />
          <Outlines thickness={0.03} color={INK} />
        </mesh>
        {/* 3 Aletas coral */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
          <mesh
            key={a}
            position={[Math.cos(a) * 0.98, 1.45, Math.sin(a) * 0.98]}
            rotation={[0, -a, 0]}
          >
            <boxGeometry args={[0.82, 1.15, 0.14]} />
            <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
            <Outlines thickness={0.035} color={INK} />
          </mesh>
        ))}
        {/* Bocal dourado */}
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.52, 0.68, 0.42, 16]} />
          <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
          <Outlines thickness={0.03} color={INK} />
        </mesh>
      </group>
    </group>
  );
}
