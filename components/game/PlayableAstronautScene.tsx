"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  computeHeadLookYaw,
  createInitialAstronautFsm,
  detectFloorMaterialAt,
  stepAstronautFsm,
  type AstronautEmoteKind,
} from "@/lib/game/astronaut-fsm";
import { cosmosSound } from "@/lib/game/sound-fx";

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
  interactUntil?: number;
  emote?: AstronautEmoteKind | null;
  emoteUntil?: number;
  lookTargetPos?: readonly [number, number] | null;
  viewMode?: "hall" | "surface";
}

interface PlayableAstronautSceneProps {
  playerRef: MutableRefObject<PlayerKinematicState>;
  toonGradient: THREE.DataTexture;
  visible: boolean;
  zeroG: boolean;
  effectsReduced: boolean;
}

/**
 * Comandante Astro — Mascote Astronauta Jogável do Cosmos (estilo Astro Bot × Outer Wilds):
 * - Renderização polida com acabamento acetinado PBR, visor brilhante de vidro e olhinhos piscando
 * - Animação suave de passo, corrida, flutuação em gravidade espacial / Zero-G e comemoração
 * - Mochila Jetpack com propulsores duplos e nuvens de exaustão animadas
 */
export function PlayableAstronautScene({
  playerRef,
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
  const fsmRef = useRef(createInitialAstronautFsm());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = playerRef.current;
    const t = state.clock.elapsedTime;
    const nowMs = performance.now();

    if (rootRef.current) {
      rootRef.current.position.set(p.x, p.y, p.z);
      rootRef.current.rotation.y = p.yaw;
    }

    if (shadowRef.current) {
      shadowRef.current.position.set(p.x, 0.04, p.z);
      const heightFactor = Math.max(0.28, 1 - p.y * 0.13);
      shadowRef.current.scale.set(heightFactor, heightFactor, 1);
    }

    if (effectsReduced) return;

    const fsmOut = stepAstronautFsm(
      fsmRef.current,
      {
        speed: p.speed,
        vy: p.vy,
        isGrounded: p.isGrounded,
        isJetpacking: p.isJetpacking,
        isSprinting: p.isSprinting,
        zeroG,
        nowMs,
        interactUntilMs: p.interactUntil ?? 0,
        celebrateUntilMs: p.celebrateUntil,
        emote: p.emote ?? null,
        emoteUntilMs: p.emoteUntil ?? 0,
      },
      dt
    );

    if (fsmOut.stepTriggered) {
      cosmosSound.playFootstep(
        detectFloorMaterialAt(p.x, p.z, p.viewMode ?? "hall"),
        p.isSprinting
      );
    }

    const animState = fsmOut.state;
    const phase = fsmOut.stridePhase;
    const moving = animState === "walk" || animState === "run";
    const sprinting = animState === "run";

    if (bodyRef.current) {
      const targetBob = moving
        ? Math.abs(Math.sin(phase)) * (sprinting ? 0.11 : 0.065)
        : animState === "zero-g-float"
          ? Math.sin(t * 2.1) * 0.09 + 0.06
          : animState === "jump" || animState === "fall"
            ? Math.sin(t * 3.0) * 0.04
            : animState === "celebrate"
              ? Math.abs(Math.sin(t * 10)) * 0.14
              : Math.sin(t * 2.1) * 0.022;
      bodyRef.current.position.y = THREE.MathUtils.damp(
        bodyRef.current.position.y,
        targetBob,
        14,
        dt
      );

      // Respiração sutil em idle + squash & stretch na aterrissagem
      const breathY = animState === "idle" ? 1 + Math.sin(t * 2.1) * 0.02 : 1;
      const targetScaleY =
        animState === "jump"
          ? 1.07
          : animState === "land"
            ? fsmOut.squashY
            : breathY;
      const targetScaleXZ =
        animState === "jump"
          ? 0.95
          : animState === "land"
            ? fsmOut.squashXZ
            : 1 / Math.sqrt(breathY);
      bodyRef.current.scale.set(
        THREE.MathUtils.damp(bodyRef.current.scale.x, targetScaleXZ, 18, dt),
        THREE.MathUtils.damp(bodyRef.current.scale.y, targetScaleY, 18, dt),
        THREE.MathUtils.damp(bodyRef.current.scale.z, targetScaleXZ, 18, dt)
      );

      const targetLeanX =
        animState === "jetpack"
          ? 0.28
          : animState === "zero-g-float"
            ? Math.sin(t * 1.3) * 0.14
            : animState === "fall"
              ? -0.1
              : animState === "interact"
                ? 0.12
                : sprinting
                  ? 0.22
                  : moving
                    ? 0.1
                    : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.damp(
        bodyRef.current.rotation.x,
        targetLeanX,
        10,
        dt
      );

      const targetRollZ = moving
        ? Math.sin(phase) * 0.06
        : animState === "celebrate"
          ? Math.sin(t * 13) * 0.14
          : animState === "zero-g-float"
            ? Math.cos(t * 1.1) * 0.12
            : 0;
      bodyRef.current.rotation.z = THREE.MathUtils.damp(
        bodyRef.current.rotation.z,
        targetRollZ,
        10,
        dt
      );
    }

    if (leftLegRef.current && rightLegRef.current) {
      let lTarget = 0;
      let rTarget = 0;
      if (animState === "jump") {
        lTarget = -0.5;
        rTarget = 0.24;
      } else if (animState === "fall" || animState === "jetpack") {
        lTarget = -0.28 + Math.sin(t * 6) * 0.06;
        rTarget = 0.28 - Math.sin(t * 6) * 0.06;
      } else if (animState === "zero-g-float") {
        lTarget = -0.24 + Math.sin(t * 1.6) * 0.18;
        rTarget = 0.2 + Math.cos(t * 1.4) * 0.18;
      } else if (animState === "land") {
        lTarget = -0.2;
        rTarget = 0.2;
      } else if (moving) {
        const amp = sprinting ? 0.86 : 0.56;
        lTarget = Math.sin(phase) * amp;
        rTarget = -Math.sin(phase) * amp;
      }
      leftLegRef.current.rotation.x = THREE.MathUtils.damp(
        leftLegRef.current.rotation.x,
        lTarget,
        14,
        dt
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.damp(
        rightLegRef.current.rotation.x,
        rTarget,
        14,
        dt
      );
    }

    if (leftArmRef.current && rightArmRef.current) {
      let lx = 0.08;
      let rx = 0.08;
      let lz = 0.24;
      let rz = -0.24;
      if (animState === "celebrate") {
        lx = 0;
        rx = 0;
        lz = 2.6 + Math.sin(t * 14) * 0.22;
        rz = -2.6 - Math.sin(t * 14) * 0.22;
      } else if (animState === "wave") {
        lx = 0.08;
        lz = 0.28;
        rx = -0.15;
        rz = -2.35 + Math.sin(t * 11) * 0.36;
      } else if (animState === "interact") {
        lx = 0.12;
        lz = 0.26;
        rx = -1.25 + Math.sin(t * 10) * 0.1;
        rz = -0.18;
      } else if (animState === "jetpack" || animState === "fall") {
        lx = -0.25;
        rx = -0.25;
        lz = 0.95;
        rz = -0.95;
      } else if (animState === "zero-g-float") {
        lx = -0.15 + Math.sin(t * 1.5) * 0.16;
        rx = -0.15 + Math.cos(t * 1.3) * 0.16;
        lz = 0.78;
        rz = -0.78;
      } else if (animState === "jump") {
        lx = -0.4;
        rx = -0.4;
        lz = 0.55;
        rz = -0.55;
      } else if (moving) {
        const amp = sprinting ? 0.88 : 0.52;
        lx = -Math.sin(phase) * amp;
        rx = Math.sin(phase) * amp;
        lz = 0.22;
        rz = -0.22;
      }
      leftArmRef.current.rotation.x = THREE.MathUtils.damp(
        leftArmRef.current.rotation.x,
        lx,
        14,
        dt
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(
        rightArmRef.current.rotation.x,
        rx,
        14,
        dt
      );
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(
        leftArmRef.current.rotation.z,
        lz,
        14,
        dt
      );
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(
        rightArmRef.current.rotation.z,
        rz,
        14,
        dt
      );
    }

    if (eyesRef.current) {
      const cycle = t % 4.0;
      eyesRef.current.scale.set(1, cycle > 3.84 ? 0.14 : 1, 1);
    }

    if (headRef.current) {
      const lookYaw = computeHeadLookYaw(
        p.x,
        p.z,
        p.yaw,
        p.lookTargetPos ?? null
      );
      const targetHeadYaw =
        animState === "celebrate"
          ? Math.sin(t * 10) * 0.24
          : animState === "wave"
            ? Math.sin(t * 4) * 0.18
            : lookYaw !== 0
              ? lookYaw
              : Math.sin(t * 0.9) * 0.06;
      const targetHeadPitch =
        animState === "interact" ? 0.18 : animState === "fall" ? -0.14 : 0;
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        targetHeadYaw,
        9,
        dt
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        targetHeadPitch,
        9,
        dt
      );
    }

    const thrustScale = p.isJetpacking
      ? 1.55 + Math.sin(t * 32) * 0.34
      : sprinting
        ? 0.72 + Math.sin(t * 24) * 0.18
        : !p.isGrounded
          ? 0.55
          : 0.2;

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
      puffsRef.current.visible = p.isJetpacking || sprinting;
      puffsRef.current.children.forEach((child, idx) => {
        const cycle = (t * 4.5 + idx * 0.33) % 1;
        child.position.y = -0.35 - cycle * 0.85;
        child.position.z = 0.26 + cycle * 0.35;
        const s = (1 - cycle) * (p.isJetpacking ? 0.22 : 0.12);
        child.scale.setScalar(Math.max(0.01, s));
      });
    }
  });

  return (
    <group visible={visible}>
      {/* Sombra de contato suave no chão */}
      <mesh
        ref={shadowRef}
        position={[0, 0.04, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial
          color="#09071A"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>

      <group ref={rootRef}>
        <group ref={bodyRef}>
          {/* Capacete acetinado PBR com visor de vidro brilhante (-Z = frente) */}
          <group ref={headRef} position={[0, 1.35, 0]}>
            <mesh>
              <sphereGeometry args={[0.37, 32, 32]} />
              <meshStandardMaterial
                color="#FFFDF5"
                roughness={0.26}
                metalness={0.08}
              />
            </mesh>
            {/* Colarinho dourado do capacete */}
            <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.22, 0.045, 12, 28]} />
              <meshStandardMaterial
                color="#FFB830"
                roughness={0.28}
                metalness={0.45}
              />
            </mesh>
            {/* Visor turquesa com reflexo de vidro */}
            <mesh position={[0, 0.02, -0.21]} scale={[0.92, 0.72, 0.62]}>
              <sphereGeometry args={[0.28, 28, 28]} />
              <meshStandardMaterial
                color="#1E88E5"
                emissive="#0C4A6E"
                emissiveIntensity={0.5}
                roughness={0.08}
                metalness={0.62}
              />
            </mesh>
            {/* Brilho especular de HQ */}
            <mesh position={[0.12, 0.11, -0.365]} rotation={[0, 0.35, -0.45]}>
              <capsuleGeometry args={[0.02, 0.08, 6, 10]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            {/* Olhinhos expressivos piscando dentro do visor */}
            <group ref={eyesRef} position={[0, 0.01, -0.386]}>
              <mesh position={[-0.072, 0, 0]}>
                <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
                <meshBasicMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[0.072, 0, 0]}>
                <capsuleGeometry args={[0.022, 0.036, 6, 10]} />
                <meshBasicMaterial color="#FFFDF5" />
              </mesh>
              <mesh position={[-0.125, -0.045, 0.01]}>
                <sphereGeometry args={[0.018, 10, 10]} />
                <meshBasicMaterial color="#FF926B" />
              </mesh>
              <mesh position={[0.125, -0.045, 0.01]}>
                <sphereGeometry args={[0.018, 10, 10]} />
                <meshBasicMaterial color="#FF926B" />
              </mesh>
            </group>
            {/* Protetores auriculares coral com detalhe metálico */}
            {([-0.35, 0.35] as const).map((x) => (
              <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.092, 0.092, 0.075, 18]} />
                <meshStandardMaterial
                  color="#FF7A4D"
                  roughness={0.32}
                  metalness={0.18}
                />
              </mesh>
            ))}
            {/* Antena dourada luminosa */}
            <mesh position={[0.15, 0.38, 0.04]} rotation={[0, 0, -0.25]}>
              <cylinderGeometry args={[0.016, 0.016, 0.18, 12]} />
              <meshStandardMaterial
                color="#2C4D8C"
                roughness={0.35}
                metalness={0.5}
              />
            </mesh>
            <mesh position={[0.18, 0.48, 0.04]}>
              <sphereGeometry args={[0.054, 14, 14]} />
              <meshStandardMaterial
                color="#FFB830"
                emissive="#FFB830"
                emissiveIntensity={0.45}
                roughness={0.2}
              />
            </mesh>
          </group>

          {/* Tronco acetinado + painel de telemetria + cinto coral */}
          <group position={[0, 0.76, 0]}>
            <mesh>
              <capsuleGeometry args={[0.245, 0.32, 12, 24]} />
              <meshStandardMaterial
                color="#F8F3E6"
                roughness={0.32}
                metalness={0.06}
              />
            </mesh>
            <mesh position={[0, 0.06, -0.225]}>
              <boxGeometry args={[0.24, 0.18, 0.06]} />
              <meshStandardMaterial
                color="#2C4D8C"
                roughness={0.34}
                metalness={0.35}
              />
            </mesh>
            <mesh position={[-0.06, 0.07, -0.26]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshBasicMaterial color="#FF7A4D" />
            </mesh>
            <mesh position={[0.0, 0.07, -0.26]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshBasicMaterial color="#FFB830" />
            </mesh>
            <mesh position={[0.06, 0.07, -0.26]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <meshBasicMaterial color="#4ADE80" />
            </mesh>
            <mesh position={[0, -0.17, 0]}>
              <cylinderGeometry args={[0.26, 0.26, 0.09, 24]} />
              <meshStandardMaterial
                color="#FF7A4D"
                roughness={0.34}
                metalness={0.14}
              />
            </mesh>
          </group>

          {/* Mochila Jetpack nas costas (+Z) com chamas duplas */}
          <group position={[0, 0.82, 0.26]}>
            <mesh>
              <boxGeometry args={[0.42, 0.46, 0.22]} />
              <meshStandardMaterial
                color="#2C4D8C"
                roughness={0.32}
                metalness={0.38}
              />
            </mesh>
            <mesh position={[0, 0.06, 0.12]}>
              <boxGeometry args={[0.24, 0.16, 0.04]} />
              <meshStandardMaterial
                color="#FFB830"
                roughness={0.28}
                metalness={0.42}
              />
            </mesh>
            <mesh
              ref={flameLRef}
              position={[-0.12, -0.32, 0]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.075, 0.34, 14]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
            <mesh
              ref={flameRRef}
              position={[0.12, -0.32, 0]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.075, 0.34, 14]} />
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

          {/* Braços + luvas coral */}
          <group ref={leftArmRef} position={[-0.31, 0.92, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.075, 0.22, 8, 16]} />
              <meshStandardMaterial color="#F8F3E6" roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <sphereGeometry args={[0.086, 14, 14]} />
              <meshStandardMaterial color="#FF7A4D" roughness={0.34} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.31, 0.92, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.075, 0.22, 8, 16]} />
              <meshStandardMaterial color="#F8F3E6" roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.34, 0]}>
              <sphereGeometry args={[0.086, 14, 14]} />
              <meshStandardMaterial color="#FF7A4D" roughness={0.34} />
            </mesh>
          </group>

          {/* Pernas + botas espaciais azul-marinho */}
          <group ref={leftLegRef} position={[-0.12, 0.44, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.086, 0.18, 8, 16]} />
              <meshStandardMaterial color="#F8F3E6" roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.34, -0.04]}>
              <boxGeometry args={[0.16, 0.13, 0.24]} />
              <meshStandardMaterial
                color="#2C4D8C"
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
          </group>

          <group ref={rightLegRef} position={[0.12, 0.44, 0]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.086, 0.18, 8, 16]} />
              <meshStandardMaterial color="#F8F3E6" roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.34, -0.04]}>
              <boxGeometry args={[0.16, 0.13, 0.24]} />
              <meshStandardMaterial
                color="#2C4D8C"
                roughness={0.35}
                metalness={0.3}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
