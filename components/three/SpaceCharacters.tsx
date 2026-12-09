"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

/**
 * Foguetinho 3D estilizado (geometria procedural leve, zero download externo).
 * Usado na subida pelas camadas atmosféricas da Terra e na exploração 3D.
 */
export function StylizedRocket3D({
  scale = 1,
  thrust = 1,
  reducedMotion = false,
}: {
  scale?: number;
  thrust?: number;
  reducedMotion?: boolean;
}) {
  const flameRef = useRef<THREE.Mesh>(null);
  const innerFlameRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const flicker = 0.86 + Math.sin(t * 28) * 0.14 + Math.cos(t * 43) * 0.08;
    if (flameRef.current) {
      flameRef.current.scale.set(
        0.95 + flicker * 0.1,
        Math.max(0.15, thrust * flicker),
        0.95 + flicker * 0.1
      );
    }
    if (innerFlameRef.current) {
      innerFlameRef.current.scale.set(
        0.9,
        Math.max(0.12, thrust * flicker * 0.9),
        0.9
      );
    }
  });

  return (
    <group scale={scale}>
      {/* Fuselagem principal */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.95, 24]} />
        <meshStandardMaterial
          color="#EEF4FF"
          roughness={0.32}
          metalness={0.22}
        />
      </mesh>

      {/* Cone frontal (ogiva) */}
      <mesh position={[0, 0.82, 0]}>
        <coneGeometry args={[0.16, 0.4, 24]} />
        <meshStandardMaterial
          color="#F4B860"
          roughness={0.28}
          metalness={0.35}
        />
      </mesh>

      {/* Anel ciano decorativo */}
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.178, 0.184, 0.08, 24]} />
        <meshStandardMaterial
          color="#5CE1E6"
          emissive="#5CE1E6"
          emissiveIntensity={0.35}
          roughness={0.25}
        />
      </mesh>

      {/* Vigia (janela circular) */}
      <group position={[0, 0.24, 0.17]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.075, 0.018, 12, 24]} />
          <meshStandardMaterial
            color="#304770"
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.068, 18, 18]} />
          <meshStandardMaterial
            color="#5CE1E6"
            emissive="#29A8C7"
            emissiveIntensity={0.55}
            roughness={0.12}
            metalness={0.4}
          />
        </mesh>
      </group>

      {/* 3 aletas estabilizadoras */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[0.23, -0.22, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.16, 0.34, 0.035]} />
            <meshStandardMaterial
              color="#F4B860"
              roughness={0.38}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Bocal do motor */}
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.11, 0.15, 0.16, 20]} />
        <meshStandardMaterial
          color="#24334F"
          roughness={0.45}
          metalness={0.75}
        />
      </mesh>

      {/* Chama de propulsão */}
      {thrust > 0.05 && (
        <group position={[0, -0.48, 0]}>
          <mesh
            ref={flameRef}
            position={[0, -0.26, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.13, 0.56, 18]} />
            <meshBasicMaterial
              color="#F4B860"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={innerFlameRef}
            position={[0, -0.17, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.075, 0.36, 16]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.92}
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
 * Astronauta 3D estilizado (capacete dourado reflexivo, traje espacial branco e jetpack ciano).
 * Usado para guiar a exploração livre no espaço e no modo Voo Livre de /explorar.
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
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.6) * 0.08;
      rootRef.current.rotation.z = Math.sin(t * 1.1) * 0.08;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.55 + Math.sin(t * 1.8) * 0.14;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.55 - Math.cos(t * 1.8) * 0.14;
    }
  });

  return (
    <group ref={rootRef} scale={scale}>
      {/* Capacete */}
      <mesh position={[0, 0.52, 0]}>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshStandardMaterial
          color="#EEF4FF"
          roughness={0.28}
          metalness={0.18}
        />
      </mesh>
      {/* Visor dourado solar */}
      <mesh position={[0, 0.53, 0.11]} scale={[1, 0.84, 0.85]}>
        <sphereGeometry args={[0.18, 22, 22]} />
        <meshStandardMaterial
          color="#F4B860"
          emissive="#A86516"
          emissiveIntensity={0.25}
          roughness={0.1}
          metalness={0.85}
        />
      </mesh>
      {/* Colarinho ciano */}
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.032, 12, 24]} />
        <meshStandardMaterial
          color="#5CE1E6"
          emissive="#5CE1E6"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Tronco */}
      <mesh position={[0, 0.06, 0]}>
        <capsuleGeometry args={[0.18, 0.24, 10, 18]} />
        <meshStandardMaterial
          color="#E5EEFC"
          roughness={0.42}
          metalness={0.12}
        />
      </mesh>

      {/* Painel frontal de telemetria no peito */}
      <mesh position={[0, 0.09, 0.18]}>
        <boxGeometry args={[0.16, 0.13, 0.05]} />
        <meshStandardMaterial color="#18243E" roughness={0.35} />
      </mesh>
      <mesh position={[-0.035, 0.1, 0.21]}>
        <boxGeometry args={[0.04, 0.025, 0.01]} />
        <meshBasicMaterial color="#5CE1E6" />
      </mesh>
      <mesh position={[0.035, 0.1, 0.21]}>
        <boxGeometry args={[0.04, 0.025, 0.01]} />
        <meshBasicMaterial color="#F4B860" />
      </mesh>

      {/* Mochila / Jetpack */}
      <mesh position={[0, 0.09, -0.21]}>
        <boxGeometry args={[0.28, 0.34, 0.16]} />
        <meshStandardMaterial
          color="#CBD8EE"
          roughness={0.4}
          metalness={0.25}
        />
      </mesh>

      {/* Propulsores ciano do jetpack */}
      {jetpackActive && (
        <>
          <mesh position={[-0.08, -0.14, -0.22]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.045, 0.18, 12]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.08, -0.14, -0.22]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.045, 0.18, 12]} />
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

      {/* Braços flutuando */}
      <mesh
        ref={leftArmRef}
        position={[-0.26, 0.12, 0.03]}
        rotation={[0, 0, 0.55]}
      >
        <capsuleGeometry args={[0.065, 0.22, 8, 14]} />
        <meshStandardMaterial color="#E5EEFC" roughness={0.42} />
      </mesh>
      <mesh
        ref={rightArmRef}
        position={[0.26, 0.12, 0.03]}
        rotation={[0, 0, -0.55]}
      >
        <capsuleGeometry args={[0.065, 0.22, 8, 14]} />
        <meshStandardMaterial color="#E5EEFC" roughness={0.42} />
      </mesh>

      {/* Pernas */}
      <mesh position={[-0.09, -0.28, 0]} rotation={[0.14, 0, 0.08]}>
        <capsuleGeometry args={[0.075, 0.24, 8, 14]} />
        <meshStandardMaterial color="#DCE7FA" roughness={0.45} />
      </mesh>
      <mesh position={[0.09, -0.28, 0.03]} rotation={[-0.12, 0, -0.08]}>
        <capsuleGeometry args={[0.075, 0.24, 8, 14]} />
        <meshStandardMaterial color="#DCE7FA" roughness={0.45} />
      </mesh>
    </group>
  );
}
