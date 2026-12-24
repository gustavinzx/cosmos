"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface StylizedAstronautSceneProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  toonGradient: THREE.DataTexture;
  celebrateNonce?: number;
  effectsReduced?: boolean;
}

/**
 * Instrutor EVA MK-III em PBR (coerente com o Explorador EVA jogável):
 * - Pose natural flutuando e acenando (+Z = frente), sem contornos cartoon nem orelhas laranja
 */
export function StylizedAstronautScene({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  toonGradient,
  celebrateNonce = 0,
  effectsReduced = false,
}: StylizedAstronautSceneProps) {
  void toonGradient;
  const rootRef = useRef<THREE.Group>(null);
  const waveArmRef = useRef<THREE.Group>(null);
  const flameLeftRef = useRef<THREE.Mesh>(null);
  const flameRightRef = useRef<THREE.Mesh>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const celebrateUntilRef = useRef(0);

  useEffect(() => {
    if (celebrateNonce > 0) {
      celebrateUntilRef.current = performance.now() + 2000;
    }
  }, [celebrateNonce]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const celebrating = performance.now() < celebrateUntilRef.current;

    if (rootRef.current && !effectsReduced) {
      const floatY = Math.sin(t * 2.1) * 0.055;
      const jumpY = celebrating ? Math.abs(Math.sin(t * 9.5)) * 0.2 : 0;
      rootRef.current.position.y = position[1] + floatY + jumpY;
      rootRef.current.rotation.z = Math.sin(t * 1.4) * 0.035;
      if (celebrating) {
        rootRef.current.rotation.y = rotation[1] + Math.sin(t * 8) * 0.32;
      } else {
        rootRef.current.rotation.y = rotation[1];
      }
    }

    if (waveArmRef.current && !effectsReduced) {
      const waveSpeed = celebrating ? 10 : 3.2;
      waveArmRef.current.rotation.z = 2.35 + Math.sin(t * waveSpeed) * 0.26;
    }

    const pulse = effectsReduced ? 1 : 0.85 + Math.sin(t * 14) * 0.2;
    if (flameLeftRef.current) flameLeftRef.current.scale.set(1, pulse, 1);
    if (flameRightRef.current) flameRightRef.current.scale.set(1, pulse, 1);

    if (eyesRef.current && !effectsReduced) {
      const cycle = t % 4.2;
      eyesRef.current.scale.set(1, cycle > 4.02 ? 0.14 : 1, 1);
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Capacete PBR (+Z = frente) */}
      <group position={[0, 1.32, 0]}>
        <mesh scale={[0.96, 1.0, 1.04]}>
          <sphereGeometry args={[0.33, 32, 32]} />
          <meshStandardMaterial
            color="#EEF3FA"
            roughness={0.2}
            metalness={0.14}
          />
        </mesh>
        <mesh
          position={[0, 0.11, 0.02]}
          rotation={[0.28, 0, 0]}
          scale={[0.98, 0.72, 1.05]}
        >
          <sphereGeometry
            args={[0.334, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.44]}
          />
          <meshStandardMaterial
            color="#1E2F4D"
            roughness={0.28}
            metalness={0.58}
          />
        </mesh>
        <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.21, 0.035, 12, 32]} />
          <meshStandardMaterial
            color="#5B759E"
            roughness={0.24}
            metalness={0.82}
          />
        </mesh>
        <mesh position={[0, -0.01, 0.17]} scale={[0.94, 0.74, 0.68]}>
          <sphereGeometry args={[0.275, 28, 28]} />
          <meshStandardMaterial
            color="#102542"
            emissive="#0B2545"
            emissiveIntensity={0.35}
            roughness={0.06}
            metalness={0.9}
          />
        </mesh>
        <group ref={eyesRef} position={[0, -0.01, 0.356]}>
          <mesh position={[-0.068, 0, 0]}>
            <capsuleGeometry args={[0.015, 0.026, 6, 10]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
          <mesh position={[0.068, 0, 0]}>
            <capsuleGeometry args={[0.015, 0.026, 6, 10]} />
            <meshBasicMaterial color="#42D9E8" />
          </mesh>
        </group>
        {([-0.315, 0.315] as const).map((x) => (
          <mesh key={x} position={[x, -0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.068, 0.076, 0.055, 18]} />
            <meshStandardMaterial
              color="#1E2F4D"
              roughness={0.28}
              metalness={0.68}
            />
          </mesh>
        ))}
      </group>

      {/* Tronco PBR */}
      <group position={[0, 0.74, 0]}>
        <mesh scale={[1.04, 1.0, 0.9]}>
          <capsuleGeometry args={[0.23, 0.34, 12, 24]} />
          <meshStandardMaterial
            color="#E6EEF8"
            roughness={0.34}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.07, 0.21]}>
          <boxGeometry args={[0.21, 0.15, 0.055]} />
          <meshStandardMaterial
            color="#132038"
            roughness={0.28}
            metalness={0.66}
          />
        </mesh>
        <mesh position={[0, 0.085, 0.24]}>
          <planeGeometry args={[0.15, 0.032]} />
          <meshBasicMaterial color="#F5B84B" />
        </mesh>
        <mesh position={[0, -0.17, 0]}>
          <cylinderGeometry args={[0.242, 0.242, 0.075, 24]} />
          <meshStandardMaterial
            color="#263B5E"
            roughness={0.3}
            metalness={0.68}
          />
        </mesh>
      </group>

      {/* Mochila PLSS */}
      <group position={[0, 0.8, -0.22]}>
        <mesh>
          <boxGeometry args={[0.36, 0.42, 0.16]} />
          <meshStandardMaterial
            color="#1A2944"
            roughness={0.3}
            metalness={0.62}
          />
        </mesh>
        <mesh
          ref={flameLeftRef}
          position={[-0.12, -0.32, 0]}
          rotation={[Math.PI, 0, 0]}
        >
          <coneGeometry args={[0.05, 0.2, 12]} />
          <meshBasicMaterial color="#42D9E8" />
        </mesh>
        <mesh
          ref={flameRightRef}
          position={[0.12, -0.32, 0]}
          rotation={[Math.PI, 0, 0]}
        >
          <coneGeometry args={[0.05, 0.2, 12]} />
          <meshBasicMaterial color="#56B4FF" />
        </mesh>
      </group>

      {/* Braço esquerdo */}
      <group position={[-0.28, 0.88, 0.02]} rotation={[0.25, 0, 0.36]}>
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.068, 0.21, 8, 14]} />
          <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
        </mesh>
        <mesh position={[0, -0.33, 0]}>
          <sphereGeometry args={[0.076, 14, 14]} />
          <meshStandardMaterial
            color="#1E2F4D"
            roughness={0.32}
            metalness={0.52}
          />
        </mesh>
      </group>

      {/* Braço direito acenando */}
      <group
        ref={waveArmRef}
        position={[0.28, 0.9, 0.04]}
        rotation={[0.2, 0, 2.35]}
      >
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.068, 0.22, 8, 14]} />
          <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
        </mesh>
        <mesh position={[0, -0.34, 0]}>
          <sphereGeometry args={[0.078, 14, 14]} />
          <meshStandardMaterial
            color="#263B5E"
            roughness={0.32}
            metalness={0.58}
          />
        </mesh>
      </group>

      {/* Pernas em flutuação */}
      <group position={[-0.115, 0.38, 0.04]} rotation={[-0.22, 0, 0.06]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.078, 0.19, 8, 14]} />
          <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
        </mesh>
        <mesh position={[0, -0.31, 0.04]}>
          <boxGeometry args={[0.14, 0.11, 0.21]} />
          <meshStandardMaterial
            color="#1A2944"
            roughness={0.32}
            metalness={0.58}
          />
        </mesh>
      </group>
      <group position={[0.115, 0.38, -0.02]} rotation={[0.16, 0, -0.06]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.078, 0.19, 8, 14]} />
          <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
        </mesh>
        <mesh position={[0, -0.31, 0.04]}>
          <boxGeometry args={[0.14, 0.11, 0.21]} />
          <meshStandardMaterial
            color="#1A2944"
            roughness={0.32}
            metalness={0.58}
          />
        </mesh>
      </group>
    </group>
  );
}
