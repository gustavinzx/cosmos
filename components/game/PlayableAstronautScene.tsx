"use client";

import { Outlines } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export interface PlayerKinematicState {
  x: number;
  y: number;
  z: number;
  vy: number;
  yaw: number;
  speed: number;
  isGrounded: boolean;
  isJetpacking: boolean;
  isSprinting: boolean;
  celebrateUntil: number;
}

interface PlayableAstronautSceneProps {
  playerRef: MutableRefObject<PlayerKinematicState>;
  toonGradient: THREE.DataTexture;
  visible: boolean;
  zeroG: boolean;
  effectsReduced: boolean;
}

const INK = "#09071A";

/**
 * Personagem jogável em 3ª pessoa do Cosmos (estilo desenho / Astro Bot × Outer Wilds):
 * - Ciclo procedural de caminhada e corrida (braços, pernas, inclinação, salto)
 * - Jetpack com chamas ciano/ouro e nuvens de propulsão animadas ao segurar Espaço
 * - Olhinhos expressivos piscando dentro do visor turquesa + sombra de contato no piso
 */
export function PlayableAstronautScene({
  playerRef,
  toonGradient,
  visible,
  zeroG,
  effectsReduced,
}: PlayableAstronautSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const flameLRef = useRef<THREE.Mesh>(null);
  const flameRRef = useRef<THREE.Mesh>(null);
  const puffsRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const walkPhaseRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = playerRef.current;
    const t = state.clock.elapsedTime;
    const celebrating = performance.now() < p.celebrateUntil;

    if (rootRef.current) {
      rootRef.current.position.set(p.x, p.y, p.z);
      rootRef.current.rotation.y = p.yaw;
    }

    if (shadowRef.current) {
      shadowRef.current.position.set(p.x, 0.03, p.z);
      const heightFactor = Math.max(0.32, 1 - p.y * 0.14);
      shadowRef.current.scale.set(heightFactor, heightFactor, 1);
    }

    if (effectsReduced) return;

    const moving = p.speed > 0.35 && p.isGrounded;
    if (moving) {
      walkPhaseRef.current += dt * (p.isSprinting ? 14.5 : 9.6);
    }
    const phase = walkPhaseRef.current;

    if (bodyRef.current) {
      const bob = moving
        ? Math.abs(Math.sin(phase)) * (p.isSprinting ? 0.12 : 0.07)
        : zeroG && !p.isGrounded
          ? Math.sin(t * 2.5) * 0.08
          : Math.sin(t * 2.4) * 0.03;
      bodyRef.current.position.y = bob;

      const targetLean = !p.isGrounded
        ? p.isJetpacking
          ? 0.24
          : 0.1
        : moving
          ? p.isSprinting
            ? 0.22
            : 0.1
          : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyRef.current.rotation.x,
        targetLean,
        dt * 10
      );
      bodyRef.current.rotation.z = moving
        ? Math.sin(phase) * 0.07
        : celebrating
          ? Math.sin(t * 14) * 0.15
          : 0;
    }

    // Pernas animadas (caminhada, pulo/jetpack ou flutuação)
    if (leftLegRef.current && rightLegRef.current) {
      if (!p.isGrounded) {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          -0.45,
          dt * 10
        );
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          0.32,
          dt * 10
        );
      } else if (moving) {
        const amp = p.isSprinting ? 0.85 : 0.56;
        leftLegRef.current.rotation.x = Math.sin(phase) * amp;
        rightLegRef.current.rotation.x = -Math.sin(phase) * amp;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
          leftLegRef.current.rotation.x,
          0,
          dt * 8
        );
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
          rightLegRef.current.rotation.x,
          0,
          dt * 8
        );
      }
    }

    // Braços animados (balanço de corrida, equilíbrio no ar ou comemoração!)
    if (leftArmRef.current && rightArmRef.current) {
      if (celebrating) {
        leftArmRef.current.rotation.z = 2.6 + Math.sin(t * 14) * 0.22;
        rightArmRef.current.rotation.z = -2.6 - Math.sin(t * 14) * 0.22;
        leftArmRef.current.rotation.x = 0;
        rightArmRef.current.rotation.x = 0;
      } else if (!p.isGrounded) {
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.z,
          0.95,
          dt * 10
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          -0.95,
          dt * 10
        );
        leftArmRef.current.rotation.x = -0.25;
        rightArmRef.current.rotation.x = -0.25;
      } else if (moving) {
        const amp = p.isSprinting ? 0.9 : 0.52;
        leftArmRef.current.rotation.x = -Math.sin(phase) * amp;
        rightArmRef.current.rotation.x = Math.sin(phase) * amp;
        leftArmRef.current.rotation.z = 0.22;
        rightArmRef.current.rotation.z = -0.22;
      } else {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.x,
          0.12,
          dt * 8
        );
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          0.12,
          dt * 8
        );
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
          leftArmRef.current.rotation.z,
          0.26,
          dt * 8
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          -0.26,
          dt * 8
        );
      }
    }

    // Piscada cartoon simpática
    if (eyesRef.current) {
      const cycle = t % 4.0;
      eyesRef.current.scale.set(1, cycle > 3.84 ? 0.14 : 1, 1);
    }

    if (headRef.current) {
      headRef.current.rotation.y = celebrating ? Math.sin(t * 10) * 0.25 : 0;
    }

    // Chamas e bolhas do Jetpack
    const thrustScale = p.isJetpacking
      ? 1.55 + Math.sin(t * 32) * 0.35
      : p.isSprinting && moving
        ? 0.72 + Math.sin(t * 24) * 0.18
        : !p.isGrounded
          ? 0.55
          : 0.22;

    if (flameLRef.current) {
      flameLRef.current.scale.set(
        p.isJetpacking ? 1.25 : 0.85,
        thrustScale,
        p.isJetpacking ? 1.25 : 0.85
      );
    }
    if (flameRRef.current) {
      flameRRef.current.scale.set(
        p.isJetpacking ? 1.25 : 0.85,
        thrustScale,
        p.isJetpacking ? 1.25 : 0.85
      );
    }

    if (puffsRef.current) {
      puffsRef.current.visible = p.isJetpacking || (p.isSprinting && moving);
      puffsRef.current.children.forEach((child, idx) => {
        const cycle = (t * 4.5 + idx * 0.33) % 1;
        child.position.y = -0.35 - cycle * 0.85;
        child.position.z = -0.26 - cycle * 0.35;
        const s = (1 - cycle) * (p.isJetpacking ? 0.22 : 0.12);
        child.scale.setScalar(Math.max(0.01, s));
      });
    }
  });

  return (
    <group visible={visible}>
      {/* Sombra de contato cartoon no chão (facilita noção de altura no pulo/jetpack) */}
      <mesh
        ref={shadowRef}
        position={[0, 0.03, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.48, 24]} />
        <meshBasicMaterial
          color="#09071A"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>

      <group ref={rootRef}>
        <group ref={bodyRef}>
          {/* Capacete cartoon com visor brilhante voltado para -Z (frente do personagem) */}
          <group ref={headRef} position={[0, 1.34, 0]}>
            <mesh>
              <sphereGeometry args={[0.37, 24, 24]} />
              <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
              <Outlines thickness={0.026} color={INK} />
            </mesh>
            {/* Visor turquesa */}
            <mesh position={[0, 0.02, -0.21]} scale={[0.92, 0.72, 0.62]}>
              <sphereGeometry args={[0.28, 20, 20]} />
              <meshToonMaterial
                color="#26B7EC"
                emissive="#10598A"
                emissiveIntensity={0.45}
                gradientMap={toonGradient}
              />
              <Outlines thickness={0.02} color={INK} />
            </mesh>
            {/* Brilho estilo desenho */}
            <mesh position={[0.12, 0.11, -0.36]} rotation={[0, 0.35, -0.45]}>
              <capsuleGeometry args={[0.02, 0.08, 6, 10]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            {/* Olhinhos piscando dentro do visor */}
            <group ref={eyesRef} position={[0, 0.01, -0.382]}>
              <mesh position={[-0.072, 0, 0]}>
                <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
                <meshBasicMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[0.072, 0, 0]}>
                <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
                <meshBasicMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[-0.125, -0.045, 0.01]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshBasicMaterial color="#FF926B" />
              </mesh>
              <mesh position={[0.125, -0.045, 0.01]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshBasicMaterial color="#FF926B" />
              </mesh>
            </group>
            {/* Protetores auriculares coral */}
            {([-0.35, 0.35] as const).map((x) => (
              <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.09, 0.09, 0.07, 14]} />
                <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
                <Outlines thickness={0.018} color={INK} />
              </mesh>
            ))}
            {/* Antena dourada */}
            <mesh position={[0.15, 0.38, 0.04]} rotation={[0, 0, -0.25]}>
              <cylinderGeometry args={[0.015, 0.015, 0.18, 10]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
            </mesh>
            <mesh position={[0.18, 0.48, 0.04]}>
              <sphereGeometry args={[0.052, 12, 12]} />
              <meshBasicMaterial color="#FFB830" />
              <Outlines thickness={0.015} color={INK} />
            </mesh>
          </group>

          {/* Tronco + painel frontal + cinto coral */}
          <group position={[0, 0.76, 0]}>
            <mesh>
              <capsuleGeometry args={[0.24, 0.32, 8, 18]} />
              <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
              <Outlines thickness={0.024} color={INK} />
            </mesh>
            <mesh position={[0, 0.06, -0.22]}>
              <boxGeometry args={[0.24, 0.18, 0.06]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
              <Outlines thickness={0.016} color={INK} />
            </mesh>
            <mesh position={[-0.06, 0.07, -0.255]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>
            <mesh position={[0.0, 0.07, -0.255]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshBasicMaterial color="#FFB830" />
            </mesh>
            <mesh position={[0.06, 0.07, -0.255]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshBasicMaterial color="#4ADE80" />
            </mesh>
            <mesh position={[0, -0.17, 0]}>
              <cylinderGeometry args={[0.258, 0.258, 0.09, 18]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
              <Outlines thickness={0.018} color={INK} />
            </mesh>
          </group>

          {/* Mochila Jetpack nas costas (+Z) com chamas dinâmicas e nuvens */}
          <group position={[0, 0.82, 0.26]}>
            <mesh>
              <boxGeometry args={[0.42, 0.46, 0.22]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
              <Outlines thickness={0.022} color={INK} />
            </mesh>
            <mesh position={[0, 0.06, 0.12]}>
              <boxGeometry args={[0.24, 0.16, 0.04]} />
              <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
              <Outlines thickness={0.012} color={INK} />
            </mesh>
            <mesh
              ref={flameLRef}
              position={[-0.12, -0.32, 0]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.075, 0.34, 12]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <mesh
              ref={flameRRef}
              position={[0.12, -0.32, 0]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.075, 0.34, 12]} />
              <meshBasicMaterial color="#FFB830" />
            </mesh>
            <group ref={puffsRef}>
              {([-0.14, 0, 0.14] as const).map((px, idx) => (
                <mesh key={idx} position={[px, -0.5, 0.15]}>
                  <sphereGeometry args={[1, 10, 10]} />
                  <meshBasicMaterial
                    color={idx === 1 ? "#FFFDF5" : "#7DD3FC"}
                    transparent
                    opacity={0.78}
                  />
                </mesh>
              ))}
            </group>
          </group>

          {/* Braços */}
          <group ref={leftArmRef} position={[-0.31, 0.92, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.075, 0.22, 6, 12]} />
              <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
              <Outlines thickness={0.018} color={INK} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <sphereGeometry args={[0.085, 12, 12]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
              <Outlines thickness={0.016} color={INK} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.31, 0.92, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.075, 0.22, 6, 12]} />
              <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
              <Outlines thickness={0.018} color={INK} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <sphereGeometry args={[0.085, 12, 12]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={toonGradient} />
              <Outlines thickness={0.016} color={INK} />
            </mesh>
          </group>

          {/* Pernas */}
          <group ref={leftLegRef} position={[-0.12, 0.44, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.086, 0.18, 6, 12]} />
              <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
              <Outlines thickness={0.018} color={INK} />
            </mesh>
            <mesh position={[0, -0.34, -0.04]}>
              <boxGeometry args={[0.16, 0.13, 0.24]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
              <Outlines thickness={0.016} color={INK} />
            </mesh>
          </group>

          <group ref={rightLegRef} position={[0.12, 0.44, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.086, 0.18, 6, 12]} />
              <meshToonMaterial color="#F7F0DF" gradientMap={toonGradient} />
              <Outlines thickness={0.018} color={INK} />
            </mesh>
            <mesh position={[0, -0.34, -0.04]}>
              <boxGeometry args={[0.16, 0.13, 0.24]} />
              <meshToonMaterial color="#2C4D8C" gradientMap={toonGradient} />
              <Outlines thickness={0.016} color={INK} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
