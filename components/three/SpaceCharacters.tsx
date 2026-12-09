"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Mini astronauta sentado na cabine panorâmica do foguete 3D.
 * Visível através da cúpula de vidro transparente: capacete branco, visor dourado
 * reflexivo, ombros do traje espacial e console iluminado de telemetria.
 */
function CockpitAstronaut({ reducedMotion }: { reducedMotion: boolean }) {
  const headRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion || !headRef.current) return;
    const t = state.clock.getElapsedTime();
    headRef.current.rotation.y = Math.sin(t * 1.15) * 0.22;
    headRef.current.rotation.x = Math.sin(t * 0.85) * 0.07;
  });

  return (
    <group position={[0, 0.26, 0.29]}>
      {/* Encosto escuro do assento logo atrás do piloto (já à frente da fuselagem) */}
      <mesh position={[0, 0.02, -0.045]}>
        <circleGeometry args={[0.165, 28]} />
        <meshStandardMaterial color="#0A1224" roughness={0.9} />
      </mesh>

      {/* Tronco e ombros do piloto */}
      <mesh position={[0, -0.075, 0.025]}>
        <capsuleGeometry args={[0.068, 0.065, 8, 16]} />
        <meshStandardMaterial
          color="#F2F7FF"
          roughness={0.32}
          metalness={0.08}
        />
      </mesh>

      {/* Colarinho ciano iluminado */}
      <mesh position={[0, 0.002, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.056, 0.013, 10, 20]} />
        <meshStandardMaterial
          color="#5CE1E6"
          emissive="#5CE1E6"
          emissiveIntensity={0.75}
        />
      </mesh>

      {/* Cabeça / capacete branco com visor dourado altamente visível */}
      <group ref={headRef} position={[0, 0.078, 0.036]}>
        <mesh>
          <sphereGeometry args={[0.088, 24, 24]} />
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>
        {/* Visor dourado reflexivo voltado diretamente para fora */}
        <mesh position={[0, 0.004, 0.045]} scale={[1.04, 0.82, 0.84]}>
          <sphereGeometry args={[0.069, 22, 22]} />
          <meshStandardMaterial
            color="#F6BE65"
            emissive="#C87518"
            emissiveIntensity={0.45}
            roughness={0.08}
            metalness={0.85}
          />
        </mesh>
        {/* Brilho especular branco no visor */}
        <mesh position={[0.026, 0.028, 0.1]}>
          <sphereGeometry args={[0.015, 10, 10]} />
          <meshBasicMaterial color="#FFFDF5" />
        </mesh>
      </group>

      {/* Luvas apoiadas no painel da cabine */}
      <mesh position={[-0.072, -0.055, 0.062]} rotation={[0.7, 0, 0.3]}>
        <capsuleGeometry args={[0.022, 0.055, 6, 12]} />
        <meshStandardMaterial color="#E6EFFC" roughness={0.38} />
      </mesh>
      <mesh position={[0.072, -0.055, 0.062]} rotation={[0.7, 0, -0.3]}>
        <capsuleGeometry args={[0.022, 0.055, 6, 12]} />
        <meshStandardMaterial color="#E6EFFC" roughness={0.38} />
      </mesh>

      {/* Mini painel de telemetria brilhando na base da escotilha */}
      <mesh position={[0, -0.105, 0.078]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.13, 0.026, 0.04]} />
        <meshStandardMaterial color="#101B33" roughness={0.35} />
      </mesh>
      <mesh position={[-0.028, -0.09, 0.092]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.04, 0.009, 0.016]} />
        <meshBasicMaterial color="#5CE1E6" />
      </mesh>
      <mesh position={[0.028, -0.09, 0.092]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.036, 0.009, 0.016]} />
        <meshBasicMaterial color="#F4B860" />
      </mesh>
    </group>
  );
}

/**
 * Foguete 3D esculpido (LatheGeometry aerodinâmico) com cabine de vidro panorâmica
 * mostrando o astronauta pilotando lá dentro. Zero download externo.
 */
export function StylizedRocket3D({
  scale = 1,
  thrust = 1,
  reducedMotion = false,
  showPilot = true,
}: {
  scale?: number;
  thrust?: number;
  reducedMotion?: boolean;
  showPilot?: boolean;
}) {
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const midFlameRef = useRef<THREE.Mesh>(null);
  const coreFlameRef = useRef<THREE.Mesh>(null);

  // Perfil aerodinâmico suave da fuselagem (LatheGeometry)
  const hullGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.16, -0.44),
      new THREE.Vector2(0.24, -0.32),
      new THREE.Vector2(0.285, -0.08),
      new THREE.Vector2(0.295, 0.16),
      new THREE.Vector2(0.275, 0.38),
      new THREE.Vector2(0.22, 0.6),
      new THREE.Vector2(0.135, 0.8),
      new THREE.Vector2(0.045, 0.96),
      new THREE.Vector2(0.0, 1.04),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, []);

  // Sino parabólico metálico do motor
  const nozzleGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.105, -0.42),
      new THREE.Vector2(0.088, -0.48),
      new THREE.Vector2(0.13, -0.58),
      new THREE.Vector2(0.165, -0.66),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Aleta delta contornada (ExtrudeGeometry)
  const finGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.08);
    shape.quadraticCurveTo(0.19, -0.06, 0.25, -0.34);
    shape.lineTo(0.21, -0.42);
    shape.quadraticCurveTo(0.09, -0.32, 0, -0.26);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    g.translate(0, 0, -0.014);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      hullGeo.dispose();
      nozzleGeo.dispose();
      finGeo.dispose();
    };
  }, [hullGeo, nozzleGeo, finGeo]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const flicker = 0.88 + Math.sin(t * 29) * 0.1 + Math.cos(t * 47) * 0.06;
    if (outerFlameRef.current) {
      outerFlameRef.current.scale.set(
        0.96 + flicker * 0.08,
        Math.max(0.15, thrust * flicker),
        0.96 + flicker * 0.08
      );
    }
    if (midFlameRef.current) {
      midFlameRef.current.scale.set(
        0.94,
        Math.max(0.12, thrust * flicker * 0.94),
        0.94
      );
    }
    if (coreFlameRef.current) {
      coreFlameRef.current.scale.set(
        0.9,
        Math.max(0.1, thrust * (0.95 + Math.sin(t * 53) * 0.08)),
        0.9
      );
    }
  });

  return (
    <group scale={scale}>
      {/* Fuselagem principal esculpida (cerâmica espacial branco-gelo) */}
      <mesh geometry={hullGeo}>
        <meshStandardMaterial
          color="#EDF3FF"
          roughness={0.28}
          metalness={0.18}
        />
      </mesh>

      {/* Ponta da ogiva em liga dourada */}
      <mesh position={[0, 0.89, 0]}>
        <coneGeometry args={[0.105, 0.3, 28]} />
        <meshStandardMaterial
          color="#F4B860"
          roughness={0.24}
          metalness={0.48}
        />
      </mesh>

      {/* Anéis estruturais escuros e faixa de telemetria ciano */}
      <mesh position={[0, 0.61, 0]}>
        <cylinderGeometry args={[0.218, 0.23, 0.045, 32]} />
        <meshStandardMaterial
          color="#1A2844"
          roughness={0.35}
          metalness={0.65}
        />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.264, 0.25, 0.06, 32]} />
        <meshStandardMaterial
          color="#1A2844"
          roughness={0.35}
          metalness={0.65}
        />
      </mesh>
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[0.278, 0.272, 0.032, 32]} />
        <meshStandardMaterial
          color="#5CE1E6"
          emissive="#5CE1E6"
          emissiveIntensity={0.45}
          roughness={0.22}
        />
      </mesh>

      {/* Cabine panorâmica saliente com piloto 3D 100% visível sob cúpula cristalina */}
      <group position={[0, 0, 0]}>
        {/* Colarinho estrutural metálico da escotilha panorâmica */}
        <mesh position={[0, 0.28, 0.265]}>
          <torusGeometry args={[0.175, 0.026, 16, 36]} />
          <meshStandardMaterial
            color="#203254"
            roughness={0.28}
            metalness={0.75}
          />
        </mesh>

        {/* Luz interna iluminando o capacete e o visor dourado do piloto */}
        <pointLight
          position={[0, 0.34, 0.5]}
          intensity={0.9}
          distance={1.4}
          color="#FFF7E4"
        />

        {/* Astronauta sentado na cabine panorâmica (à frente da fuselagem, totalmente visível!) */}
        {showPilot && <CockpitAstronaut reducedMotion={reducedMotion} />}

        {/* Cúpula panorâmica de vidro cristalino voltada para +Z (revela o astronauta com clareza) */}
        <mesh
          position={[0, 0.28, 0.27]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1, 0.96, 1.04]}
        >
          <sphereGeometry
            args={[0.176, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.52]}
          />
          <meshStandardMaterial
            color="#C7F5FF"
            roughness={0.05}
            metalness={0.08}
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 3 aletas aerodinâmicas esculpidas com luz de navegação */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh geometry={finGeo} position={[0.24, -0.14, 0]}>
            <meshStandardMaterial
              color="#D99B43"
              roughness={0.32}
              metalness={0.42}
            />
          </mesh>
          <mesh position={[0.47, -0.5, 0]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshBasicMaterial color={i === 0 ? "#5CE1E6" : "#F4B860"} />
          </mesh>
        </group>
      ))}

      {/* Sino do motor parabólico + interior incandescente */}
      <mesh geometry={nozzleGeo}>
        <meshStandardMaterial
          color="#2B3954"
          roughness={0.35}
          metalness={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.56, 0]}>
        <circleGeometry args={[0.12, 20]} />
        <meshBasicMaterial
          color="#FFE3A8"
          side={THREE.DoubleSide}
          transparent
          opacity={thrust > 0.05 ? 0.9 : 0.15}
        />
      </mesh>

      {/* Pluma de propulsão em 3 camadas */}
      {thrust > 0.05 && (
        <group position={[0, -0.66, 0]}>
          <mesh
            ref={outerFlameRef}
            position={[0, -0.34, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.155, 0.72, 20]} />
            <meshBasicMaterial
              color="#F4A847"
              transparent
              opacity={0.62}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={midFlameRef}
            position={[0, -0.22, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.095, 0.48, 18]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={coreFlameRef}
            position={[0, -0.12, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.048, 0.26, 14]} />
            <meshBasicMaterial
              color="#FFFFFF"
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Astronauta 3D autônomo em traje espacial detalhado (capacete dourado reflexivo,
 * antena de rádio, painel de peito, botas e jetpack ciano).
 */
export function StylizedAstronaut3D({
  scale = 1,
  jetpackActive = true,
  reducedMotion = false,
}: {
  scale?: number;
  jetpackActive?: boolean;
  reducedMotion?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.45) * 0.07;
      rootRef.current.rotation.z = Math.sin(t * 0.95) * 0.06;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.45 + Math.sin(t * 1.6) * 0.12;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.45 - Math.cos(t * 1.6) * 0.12;
    }
    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = 0.12 + Math.sin(t * 1.3) * 0.08;
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = -0.1 - Math.sin(t * 1.3) * 0.08;
    }
  });

  return (
    <group ref={rootRef} scale={scale}>
      {/* Capacete */}
      <mesh position={[0, 0.54, 0]}>
        <sphereGeometry args={[0.245, 28, 28]} />
        <meshStandardMaterial
          color="#F2F6FF"
          roughness={0.24}
          metalness={0.16}
        />
      </mesh>
      {/* Visor dourado solar com reflexo */}
      <mesh position={[0, 0.545, 0.115]} scale={[1.02, 0.84, 0.84]}>
        <sphereGeometry args={[0.185, 24, 24]} />
        <meshStandardMaterial
          color="#F4B860"
          emissive="#A86516"
          emissiveIntensity={0.28}
          roughness={0.08}
          metalness={0.88}
        />
      </mesh>
      <mesh position={[0.075, 0.61, 0.255]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshBasicMaterial color="#FFFDF5" transparent opacity={0.8} />
      </mesh>
      {/* Colarinho ciano */}
      <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.155, 0.03, 12, 26]} />
        <meshStandardMaterial
          color="#5CE1E6"
          emissive="#5CE1E6"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Tronco EVA */}
      <mesh position={[0, 0.06, 0]}>
        <capsuleGeometry args={[0.185, 0.24, 12, 22]} />
        <meshStandardMaterial
          color="#E7EFFC"
          roughness={0.38}
          metalness={0.1}
        />
      </mesh>

      {/* Cinto técnico */}
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[0.188, 0.185, 0.055, 24]} />
        <meshStandardMaterial
          color="#243454"
          roughness={0.4}
          metalness={0.55}
        />
      </mesh>

      {/* Unidade de telemetria frontal */}
      <mesh position={[0, 0.09, 0.185]}>
        <boxGeometry args={[0.165, 0.135, 0.055]} />
        <meshStandardMaterial
          color="#16223A"
          roughness={0.35}
          metalness={0.4}
        />
      </mesh>
      <mesh position={[-0.038, 0.105, 0.216]}>
        <boxGeometry args={[0.044, 0.024, 0.01]} />
        <meshBasicMaterial color="#5CE1E6" />
      </mesh>
      <mesh position={[0.038, 0.105, 0.216]}>
        <boxGeometry args={[0.044, 0.024, 0.01]} />
        <meshBasicMaterial color="#F4B860" />
      </mesh>

      {/* Mochila PLSS / Jetpack + antena de comunicação */}
      <mesh position={[0, 0.09, -0.21]}>
        <boxGeometry args={[0.29, 0.35, 0.16]} />
        <meshStandardMaterial
          color="#CEDAF0"
          roughness={0.36}
          metalness={0.24}
        />
      </mesh>
      <mesh position={[0.11, 0.42, -0.22]}>
        <cylinderGeometry args={[0.008, 0.012, 0.32, 10]} />
        <meshStandardMaterial
          color="#9AB0D4"
          roughness={0.3}
          metalness={0.75}
        />
      </mesh>
      <mesh position={[0.11, 0.59, -0.22]}>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshBasicMaterial color="#5CE1E6" />
      </mesh>

      {/* Propulsores ciano do jetpack */}
      {jetpackActive && (
        <>
          <mesh position={[-0.085, -0.15, -0.22]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.045, 0.2, 14]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.085, -0.15, -0.22]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.045, 0.2, 14]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Braços com ombros e luvas articuladas */}
      <group
        ref={leftArmRef}
        position={[-0.22, 0.19, 0.02]}
        rotation={[0, 0, 0.45]}
      >
        <mesh position={[-0.05, -0.09, 0]}>
          <capsuleGeometry args={[0.062, 0.2, 8, 16]} />
          <meshStandardMaterial color="#E7EFFC" roughness={0.4} />
        </mesh>
        <mesh position={[-0.06, -0.24, 0.01]}>
          <sphereGeometry args={[0.058, 14, 14]} />
          <meshStandardMaterial
            color="#263759"
            roughness={0.35}
            metalness={0.45}
          />
        </mesh>
      </group>
      <group
        ref={rightArmRef}
        position={[0.22, 0.19, 0.02]}
        rotation={[0, 0, -0.45]}
      >
        <mesh position={[0.05, -0.09, 0]}>
          <capsuleGeometry args={[0.062, 0.2, 8, 16]} />
          <meshStandardMaterial color="#E7EFFC" roughness={0.4} />
        </mesh>
        <mesh position={[0.06, -0.24, 0.01]}>
          <sphereGeometry args={[0.058, 14, 14]} />
          <meshStandardMaterial
            color="#263759"
            roughness={0.35}
            metalness={0.45}
          />
        </mesh>
      </group>

      {/* Pernas e botas espaciais */}
      <group ref={leftLegRef} position={[-0.095, -0.18, 0]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.072, 0.22, 8, 16]} />
          <meshStandardMaterial color="#DCE7FA" roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.29, 0.035]}>
          <boxGeometry args={[0.13, 0.09, 0.19]} />
          <meshStandardMaterial
            color="#223250"
            roughness={0.45}
            metalness={0.4}
          />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.095, -0.18, 0.02]}>
        <mesh position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.072, 0.22, 8, 16]} />
          <meshStandardMaterial color="#DCE7FA" roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.29, 0.035]}>
          <boxGeometry args={[0.13, 0.09, 0.19]} />
          <meshStandardMaterial
            color="#223250"
            roughness={0.45}
            metalness={0.4}
          />
        </mesh>
      </group>
    </group>
  );
}
