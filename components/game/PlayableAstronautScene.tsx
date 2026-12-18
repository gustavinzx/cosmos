"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RealNasaModel } from "@/components/game/RealNasaModelScene";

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

/**
 * Personagem Astronauta Jogável em 3ª Pessoa usando o modelo 3D oficial da NASA
 * (Traje EVA — NASA 3D Resources, 19 materiais PBR, domínio público) com:
 * - Locomoção procedural fluida (passo, inclinação de corrida, flutuação Zero-G e salto)
 * - Propulsores duplos de Jetpack montados na mochila PLSS + nuvens animadas
 * - Sombra de contato no piso para percepção precisa de altura
 */
export function PlayableAstronautScene({
  playerRef,
  visible,
  zeroG,
  effectsReduced,
}: PlayableAstronautSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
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
      shadowRef.current.position.set(p.x, 0.04, p.z);
      const heightFactor = Math.max(0.32, 1 - p.y * 0.14);
      shadowRef.current.scale.set(heightFactor, heightFactor, 1);
    }

    if (effectsReduced) return;

    const moving = p.speed > 0.35 && p.isGrounded;
    if (moving) {
      walkPhaseRef.current += dt * (p.isSprinting ? 14.0 : 9.5);
    }
    const phase = walkPhaseRef.current;

    if (bodyRef.current) {
      const bob = moving
        ? Math.abs(Math.sin(phase)) * (p.isSprinting ? 0.11 : 0.065)
        : zeroG && !p.isGrounded
          ? Math.sin(t * 2.4) * 0.08
          : Math.sin(t * 2.1) * 0.025;
      bodyRef.current.position.y = bob;

      const targetPitch = !p.isGrounded
        ? p.isJetpacking
          ? 0.24
          : 0.12
        : moving
          ? p.isSprinting
            ? 0.18
            : 0.09
          : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyRef.current.rotation.x,
        targetPitch,
        dt * 10
      );

      const targetRoll = moving
        ? Math.sin(phase) * (p.isSprinting ? 0.09 : 0.055)
        : celebrating
          ? Math.sin(t * 12) * 0.14
          : 0;
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(
        bodyRef.current.rotation.z,
        targetRoll,
        dt * 10
      );

      bodyRef.current.rotation.y = celebrating
        ? Math.sin(t * 10) * 0.45
        : THREE.MathUtils.lerp(bodyRef.current.rotation.y, 0, dt * 8);
    }

    // Chamas e bolhas do Jetpack na mochila PLSS
    const thrustScale = p.isJetpacking
      ? 1.55 + Math.sin(t * 32) * 0.32
      : p.isSprinting && moving
        ? 0.72 + Math.sin(t * 24) * 0.18
        : !p.isGrounded
          ? 0.52
          : 0.01;

    const showFlames =
      p.isJetpacking || !p.isGrounded || (p.isSprinting && moving);

    if (flameLRef.current) {
      flameLRef.current.visible = showFlames;
      flameLRef.current.scale.set(
        p.isJetpacking ? 1.2 : 0.8,
        thrustScale,
        p.isJetpacking ? 1.2 : 0.8
      );
    }
    if (flameRRef.current) {
      flameRRef.current.visible = showFlames;
      flameRRef.current.scale.set(
        p.isJetpacking ? 1.2 : 0.8,
        thrustScale,
        p.isJetpacking ? 1.2 : 0.8
      );
    }

    if (puffsRef.current) {
      puffsRef.current.visible = p.isJetpacking || (p.isSprinting && moving);
      puffsRef.current.children.forEach((child, idx) => {
        const cycle = (t * 4.5 + idx * 0.33) % 1;
        child.position.y = -0.25 - cycle * 0.85;
        child.position.z = 0.28 + cycle * 0.35;
        const s = (1 - cycle) * (p.isJetpacking ? 0.2 : 0.11);
        child.scale.setScalar(Math.max(0.01, s));
      });
    }
  });

  return (
    <group visible={visible}>
      {/* Sombra de contato no chão */}
      <mesh
        ref={shadowRef}
        position={[0, 0.04, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial
          color="#09071A"
          transparent
          opacity={0.44}
          depthWrite={false}
        />
      </mesh>

      <group ref={rootRef}>
        <group ref={bodyRef}>
          {/* Modelo 3D Oficial NASA EVA Spacesuit (19 materiais PBR, em pé em +Y, visor para -Z) */}
          <RealNasaModel
            url="/models/nasa-eva-suit.glb"
            targetSize={1.78}
            preRotation={[0, Math.PI, 0]}
            alignBottom
            envIntensity={1.5}
            fallback={
              <mesh position={[0, 0.9, 0]}>
                <capsuleGeometry args={[0.28, 0.9, 8, 16]} />
                <meshStandardMaterial color="#F1F5FC" roughness={0.45} />
              </mesh>
            }
          />

          {/* Propulsores duplos de Jetpack atrás da mochila PLSS (+Z) */}
          <group position={[0, 0.92, 0.3]}>
            <mesh
              ref={flameLRef}
              position={[-0.14, -0.22, 0]}
              rotation={[Math.PI, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[0.075, 0.36, 12]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <mesh
              ref={flameRRef}
              position={[0.14, -0.22, 0]}
              rotation={[Math.PI, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[0.075, 0.36, 12]} />
              <meshBasicMaterial color="#FFB830" />
            </mesh>
            <group ref={puffsRef} visible={false}>
              {([-0.14, 0, 0.14] as const).map((px, idx) => (
                <mesh key={idx} position={[px, -0.4, 0.25]}>
                  <sphereGeometry args={[1, 10, 10]} />
                  <meshBasicMaterial
                    color={idx === 1 ? "#FFFDF5" : "#7DD3FC"}
                    transparent
                    opacity={0.76}
                  />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
