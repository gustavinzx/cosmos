"use client";

import { Outlines } from "@react-three/drei";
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
 * Mascote Astronauta Cosmos em estilo desenho (cel-shading + contorno nanquim).
 * Pose natural em gravidade zero acenando (sem T-pose), com reação alegre ao acertar no Quiz.
 */
export function StylizedAstronautScene({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  toonGradient,
  celebrateNonce = 0,
  effectsReduced = false,
}: StylizedAstronautSceneProps) {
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
      const floatY = Math.sin(t * 2.1) * 0.06;
      const jumpY = celebrating ? Math.abs(Math.sin(t * 9.5)) * 0.22 : 0;
      rootRef.current.position.y = position[1] + floatY + jumpY;
      rootRef.current.rotation.z = Math.sin(t * 1.4) * 0.04;
      if (celebrating) {
        rootRef.current.rotation.y = rotation[1] + Math.sin(t * 8) * 0.35;
      } else {
        rootRef.current.rotation.y = rotation[1];
      }
    }

    if (waveArmRef.current && !effectsReduced) {
      const waveSpeed = celebrating ? 10 : 3.2;
      waveArmRef.current.rotation.z = 2.35 + Math.sin(t * waveSpeed) * 0.28;
    }

    const pulse = effectsReduced ? 1 : 0.85 + Math.sin(t * 14) * 0.22;
    if (flameLeftRef.current) flameLeftRef.current.scale.set(1, pulse, 1);
    if (flameRightRef.current) flameRightRef.current.scale.set(1, pulse, 1);

    // Piscada simpática estilo desenho animado a cada ~4 segundos
    if (eyesRef.current && !effectsReduced) {
      const cycle = t % 4.2;
      const blinkScale = cycle > 4.02 ? 0.14 : 1;
      eyesRef.current.scale.set(1, blinkScale, 1);
    }
  });

  const outlineColor = "#14102B";

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Capacete grande estilo desenho + visor brilhante + antena */}
      <group position={[0, 1.32, 0]}>
        <mesh>
          <sphereGeometry args={[0.36, 28, 28]} />
          <meshToonMaterial color="#F7F2E7" gradientMap={toonGradient} />
          <Outlines thickness={0.025} color={outlineColor} />
        </mesh>
        {/* Visor dourado-ciano reflexivo */}
        <mesh position={[0, 0.02, 0.21]} scale={[0.92, 0.72, 0.62]}>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshToonMaterial
            color="#22A6D9"
            emissive="#10598A"
            emissiveIntensity={0.45}
            gradientMap={toonGradient}
          />
          <Outlines thickness={0.02} color={outlineColor} />
        </mesh>
        {/* Brilho branco estilo desenho animado no visor */}
        <mesh position={[-0.12, 0.11, 0.365]} rotation={[0, -0.35, 0.45]}>
          <capsuleGeometry args={[0.02, 0.08, 6, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {/* Olhinhos expressivos cartoon dentro do visor (com piscada) */}
        <group ref={eyesRef} position={[0, 0.01, 0.382]}>
          <mesh position={[-0.072, 0, 0]}>
            <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
            <meshBasicMaterial color="#FFFDF5" />
          </mesh>
          <mesh position={[0.072, 0, 0]}>
            <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
            <meshBasicMaterial color="#FFFDF5" />
          </mesh>
          {/* Bochechinhas coradas discretas */}
          <mesh position={[-0.125, -0.045, -0.01]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#FF926B" />
          </mesh>
          <mesh position={[0.125, -0.045, -0.01]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color="#FF926B" />
          </mesh>
        </group>
        {/* Orelhas / protetores laterais coral */}
        {([-0.34, 0.34] as const).map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.07, 16]} />
            <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
            <Outlines thickness={0.018} color={outlineColor} />
          </mesh>
        ))}
        {/* Antena fofa no topo */}
        <mesh position={[0.14, 0.38, -0.04]} rotation={[0, 0, -0.25]}>
          <cylinderGeometry args={[0.015, 0.015, 0.18, 10]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0.17, 0.48, -0.04]}>
          <sphereGeometry args={[0.048, 14, 14]} />
          <meshBasicMaterial color="#FFB830" />
          <Outlines thickness={0.014} color={outlineColor} />
        </mesh>
      </group>

      {/* Tronco + painel peitoral azul-cobalto + cinto coral */}
      <group position={[0, 0.72, 0]}>
        <mesh>
          <capsuleGeometry args={[0.24, 0.34, 10, 20]} />
          <meshToonMaterial color="#F4EEE2" gradientMap={toonGradient} />
          <Outlines thickness={0.024} color={outlineColor} />
        </mesh>
        {/* Painel peitoral */}
        <mesh position={[0, 0.06, 0.22]}>
          <boxGeometry args={[0.24, 0.18, 0.06]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.016} color={outlineColor} />
        </mesh>
        <mesh position={[-0.06, 0.07, 0.255]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color="#FF6B3D" />
        </mesh>
        <mesh position={[0.01, 0.07, 0.255]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
        <mesh position={[0.07, 0.07, 0.255]}>
          <sphereGeometry args={[0.025, 10, 10]} />
          <meshBasicMaterial color="#4ADE80" />
        </mesh>
        {/* Cinto coral */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.255, 0.255, 0.09, 20]} />
          <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={outlineColor} />
        </mesh>
      </group>

      {/* Mochila propulsora com chamas ciano animadas */}
      <group position={[0, 0.78, -0.25]}>
        <mesh>
          <boxGeometry args={[0.38, 0.44, 0.2]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.02} color={outlineColor} />
        </mesh>
        <mesh
          ref={flameLeftRef}
          position={[-0.1, -0.32, 0]}
          rotation={[Math.PI, 0, 0]}
        >
          <coneGeometry args={[0.06, 0.22, 12]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <mesh
          ref={flameRightRef}
          position={[0.1, -0.32, 0]}
          rotation={[Math.PI, 0, 0]}
        >
          <coneGeometry args={[0.06, 0.22, 12]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
      </group>

      {/* Braço esquerdo relaxado (gravidade zero) */}
      <group position={[-0.29, 0.86, 0.02]} rotation={[0.25, 0, 0.42]}>
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.075, 0.22, 8, 14]} />
          <meshToonMaterial color="#F4EEE2" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={outlineColor} />
        </mesh>
        <mesh position={[0, -0.33, 0]}>
          <sphereGeometry args={[0.082, 14, 14]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.016} color={outlineColor} />
        </mesh>
      </group>

      {/* Braço direito levantado acenando! */}
      <group
        ref={waveArmRef}
        position={[0.28, 0.88, 0.04]}
        rotation={[0.2, 0, 2.35]}
      >
        <mesh position={[0, -0.16, 0]}>
          <capsuleGeometry args={[0.075, 0.24, 8, 14]} />
          <meshToonMaterial color="#F4EEE2" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={outlineColor} />
        </mesh>
        <mesh position={[0, -0.34, 0]}>
          <sphereGeometry args={[0.085, 14, 14]} />
          <meshToonMaterial color="#FF6B3D" gradientMap={toonGradient} />
          <Outlines thickness={0.016} color={outlineColor} />
        </mesh>
      </group>

      {/* Pernas dobradas em flutuação gravidade-zero + botas coral/cobalto */}
      <group position={[-0.12, 0.36, 0.04]} rotation={[-0.25, 0, 0.08]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.088, 0.2, 8, 14]} />
          <meshToonMaterial color="#F4EEE2" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={outlineColor} />
        </mesh>
        <mesh position={[0, -0.31, 0.04]}>
          <boxGeometry args={[0.15, 0.12, 0.22]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.016} color={outlineColor} />
        </mesh>
      </group>
      <group position={[0.12, 0.36, -0.02]} rotation={[0.18, 0, -0.08]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.088, 0.2, 8, 14]} />
          <meshToonMaterial color="#F4EEE2" gradientMap={toonGradient} />
          <Outlines thickness={0.018} color={outlineColor} />
        </mesh>
        <mesh position={[0, -0.31, 0.04]}>
          <boxGeometry args={[0.15, 0.12, 0.22]} />
          <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
          <Outlines thickness={0.016} color={outlineColor} />
        </mesh>
      </group>
    </group>
  );
}
