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
 * Explorador EVA MK-III (estilo Artemis xEVA / SpaceX Crew Dragon):
 * - Capacete composto perolado com carenagem solar superior, módulos laterais de rádio e visor espelhado PBR
 * - Traje pressurizado articulado com ombreiras em titânio, módulo peitoral OLED e juntas escuras
 * - Mochila PLSS escultural de duplo cilindro com bocais usinados em alumínio e plumas de plasma ciano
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
      shadowRef.current.position.set(p.x, 0.035, p.z);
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
        ? Math.abs(Math.sin(phase)) * (sprinting ? 0.1 : 0.06)
        : animState === "zero-g-float"
          ? Math.sin(t * 2.1) * 0.08 + 0.06
          : animState === "jump" || animState === "fall"
            ? Math.sin(t * 3.0) * 0.035
            : animState === "celebrate"
              ? Math.abs(Math.sin(t * 10)) * 0.13
              : Math.sin(t * 2.1) * 0.018;
      bodyRef.current.position.y = THREE.MathUtils.damp(
        bodyRef.current.position.y,
        targetBob,
        14,
        dt
      );

      const breathY = animState === "idle" ? 1 + Math.sin(t * 2.1) * 0.016 : 1;
      const targetScaleY =
        animState === "jump"
          ? 1.05
          : animState === "land"
            ? fsmOut.squashY
            : breathY;
      const targetScaleXZ =
        animState === "jump"
          ? 0.96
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
          ? 0.26
          : animState === "zero-g-float"
            ? Math.sin(t * 1.3) * 0.12
            : animState === "fall"
              ? -0.08
              : animState === "interact"
                ? 0.12
                : sprinting
                  ? 0.2
                  : moving
                    ? 0.09
                    : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.damp(
        bodyRef.current.rotation.x,
        targetLeanX,
        10,
        dt
      );

      const targetRollZ = moving
        ? Math.sin(phase) * 0.05
        : animState === "celebrate"
          ? Math.sin(t * 13) * 0.12
          : animState === "zero-g-float"
            ? Math.cos(t * 1.1) * 0.1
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
        lTarget = -0.46;
        rTarget = 0.22;
      } else if (animState === "fall" || animState === "jetpack") {
        lTarget = -0.24 + Math.sin(t * 6) * 0.05;
        rTarget = 0.24 - Math.sin(t * 6) * 0.05;
      } else if (animState === "zero-g-float") {
        lTarget = -0.22 + Math.sin(t * 1.6) * 0.16;
        rTarget = 0.18 + Math.cos(t * 1.4) * 0.16;
      } else if (animState === "land") {
        lTarget = -0.18;
        rTarget = 0.18;
      } else if (moving) {
        const amp = sprinting ? 0.82 : 0.54;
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
      let lx = 0.06;
      let rx = 0.06;
      let lz = 0.18;
      let rz = -0.18;
      if (animState === "celebrate") {
        lx = 0;
        rx = 0;
        lz = 2.55 + Math.sin(t * 14) * 0.22;
        rz = -2.55 - Math.sin(t * 14) * 0.22;
      } else if (animState === "wave") {
        lx = 0.06;
        lz = 0.22;
        rx = -0.15;
        rz = -2.35 + Math.sin(t * 11) * 0.34;
      } else if (animState === "interact") {
        lx = 0.1;
        lz = 0.22;
        rx = -1.22 + Math.sin(t * 10) * 0.1;
        rz = -0.16;
      } else if (animState === "jetpack" || animState === "fall") {
        lx = -0.22;
        rx = -0.22;
        lz = 0.82;
        rz = -0.82;
      } else if (animState === "zero-g-float") {
        lx = -0.14 + Math.sin(t * 1.5) * 0.14;
        rx = -0.14 + Math.cos(t * 1.3) * 0.14;
        lz = 0.68;
        rz = -0.68;
      } else if (animState === "jump") {
        lx = -0.36;
        rx = -0.36;
        lz = 0.48;
        rz = -0.48;
      } else if (moving) {
        const amp = sprinting ? 0.84 : 0.48;
        lx = -Math.sin(phase) * amp;
        rx = Math.sin(phase) * amp;
        lz = 0.18;
        rz = -0.18;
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
      const cycle = t % 4.2;
      eyesRef.current.scale.set(1, cycle > 4.05 ? 0.15 : 1, 1);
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
          ? Math.sin(t * 10) * 0.22
          : animState === "wave"
            ? Math.sin(t * 4) * 0.16
            : lookYaw !== 0
              ? lookYaw
              : Math.sin(t * 0.9) * 0.05;
      const targetHeadPitch =
        animState === "interact" ? 0.16 : animState === "fall" ? -0.12 : 0;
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
      ? 1.55 + Math.sin(t * 32) * 0.32
      : sprinting
        ? 0.68 + Math.sin(t * 24) * 0.16
        : !p.isGrounded
          ? 0.48
          : 0.01;

    if (flameLRef.current) {
      flameLRef.current.visible = p.isJetpacking || sprinting || !p.isGrounded;
      flameLRef.current.scale.set(
        p.isJetpacking ? 1.15 : 0.75,
        thrustScale,
        p.isJetpacking ? 1.15 : 0.75
      );
    }
    if (flameRRef.current) {
      flameRRef.current.visible = p.isJetpacking || sprinting || !p.isGrounded;
      flameRRef.current.scale.set(
        p.isJetpacking ? 1.15 : 0.75,
        thrustScale,
        p.isJetpacking ? 1.15 : 0.75
      );
    }

    if (puffsRef.current) {
      puffsRef.current.visible = p.isJetpacking || sprinting;
      puffsRef.current.children.forEach((child, idx) => {
        const cycle = (t * 4.5 + idx * 0.33) % 1;
        child.position.y = -0.35 - cycle * 0.8;
        child.position.z = 0.24 + cycle * 0.32;
        const s = (1 - cycle) * (p.isJetpacking ? 0.18 : 0.09);
        child.scale.setScalar(Math.max(0.01, s));
      });
    }
  });

  return (
    <group visible={visible}>
      <mesh
        ref={shadowRef}
        position={[0, 0.035, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.46, 32]} />
        <meshBasicMaterial
          color="#02050A"
          transparent
          opacity={0.48}
          depthWrite={false}
        />
      </mesh>

      <group ref={rootRef}>
        <group ref={bodyRef}>
          {/* CAPACETE AEROESPACIAL ARTEMIS / CREW DRAGON (-Z = frente) */}
          <group ref={headRef} position={[0, 1.34, 0]}>
            {/* Casco principal perolado aerodinâmico */}
            <mesh scale={[0.96, 1.0, 1.04]}>
              <sphereGeometry args={[0.33, 36, 36]} />
              <meshStandardMaterial
                color="#EEF3FA"
                roughness={0.2}
                metalness={0.14}
              />
            </mesh>
            {/* Carenagem protetora solar superior em titânio escuro */}
            <mesh
              position={[0, 0.11, -0.02]}
              rotation={[-0.28, 0, 0]}
              scale={[0.98, 0.72, 1.05]}
            >
              <sphereGeometry
                args={[0.334, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.44]}
              />
              <meshStandardMaterial
                color="#1E2F4D"
                roughness={0.28}
                metalness={0.58}
              />
            </mesh>
            {/* Anel de vedação do pescoço em alumínio usinado */}
            <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.21, 0.036, 14, 36]} />
              <meshStandardMaterial
                color="#5B759E"
                roughness={0.24}
                metalness={0.82}
              />
            </mesh>
            {/* Visor panorâmico espelhado ouro-safira PBR */}
            <mesh position={[0, -0.01, -0.17]} scale={[0.94, 0.74, 0.68]}>
              <sphereGeometry args={[0.275, 32, 32]} />
              <meshStandardMaterial
                color="#102542"
                emissive="#0B2545"
                emissiveIntensity={0.35}
                roughness={0.06}
                metalness={0.9}
              />
            </mesh>
            {/* Moldura fina do visor */}
            <mesh
              position={[0, -0.01, -0.19]}
              rotation={[0.08, 0, 0]}
              scale={[1.0, 0.78, 0.5]}
            >
              <torusGeometry args={[0.245, 0.014, 10, 36]} />
              <meshStandardMaterial
                color="#475E82"
                roughness={0.26}
                metalness={0.78}
              />
            </mesh>
            {/* Óptica HUD digital ciano sutil dentro do visor (pisca) */}
            <group ref={eyesRef} position={[0, -0.01, -0.356]}>
              <mesh position={[-0.068, 0, 0]}>
                <capsuleGeometry args={[0.015, 0.026, 6, 10]} />
                <meshBasicMaterial color="#73BFFF" />
              </mesh>
              <mesh position={[0.068, 0, 0]}>
                <capsuleGeometry args={[0.015, 0.026, 6, 10]} />
                <meshBasicMaterial color="#73BFFF" />
              </mesh>
            </group>
            {/* Módulos laterais embutidos de comunicação + farol EVA */}
            {([-0.315, 0.315] as const).map((x) => (
              <group key={x} position={[x, -0.01, -0.01]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.068, 0.076, 0.055, 20]} />
                  <meshStandardMaterial
                    color="#1E2F4D"
                    roughness={0.28}
                    metalness={0.68}
                  />
                </mesh>
                <mesh position={[x > 0 ? 0.03 : -0.03, 0, -0.035]}>
                  <boxGeometry args={[0.012, 0.042, 0.02]} />
                  <meshBasicMaterial color="#42D9E8" />
                </mesh>
              </group>
            ))}
          </group>

          {/* TRONCO PRESSURIZADO + OMBREIRAS + MÓDULO DCM PEITORAL */}
          <group position={[0, 0.78, 0]}>
            <mesh scale={[1.04, 1.0, 0.9]}>
              <capsuleGeometry args={[0.23, 0.34, 14, 28]} />
              <meshStandardMaterial
                color="#E6EEF8"
                roughness={0.34}
                metalness={0.08}
              />
            </mesh>
            {/* Colete superior escuro de engenharia */}
            <mesh position={[0, 0.14, 0]} scale={[1.07, 0.55, 0.93]}>
              <cylinderGeometry args={[0.22, 0.24, 0.32, 24]} />
              <meshStandardMaterial
                color="#192842"
                roughness={0.32}
                metalness={0.52}
              />
            </mesh>
            {/* Módulo peitoral DCM com barra OLED ciano */}
            <mesh position={[0, 0.07, -0.21]}>
              <boxGeometry args={[0.21, 0.15, 0.055]} />
              <meshStandardMaterial
                color="#132038"
                roughness={0.28}
                metalness={0.66}
              />
            </mesh>
            <mesh position={[0, 0.085, -0.24]}>
              <planeGeometry args={[0.15, 0.032]} />
              <meshBasicMaterial color="#42D9E8" />
            </mesh>
            <mesh position={[-0.045, 0.035, -0.24]}>
              <planeGeometry args={[0.06, 0.016]} />
              <meshBasicMaterial color="#F5B84B" />
            </mesh>
            {/* Cinto estrutural de acoplamento em titânio */}
            <mesh position={[0, -0.17, 0]} scale={[1.04, 1, 0.92]}>
              <cylinderGeometry args={[0.242, 0.242, 0.075, 28]} />
              <meshStandardMaterial
                color="#263B5E"
                roughness={0.3}
                metalness={0.68}
              />
            </mesh>
            <mesh position={[0, -0.17, -0.228]}>
              <boxGeometry args={[0.08, 0.055, 0.03]} />
              <meshStandardMaterial
                color="#6482AD"
                roughness={0.24}
                metalness={0.82}
              />
            </mesh>
          </group>

          {/* MOCHILA PLSS ESCULTURAL DE DUPLO CILINDRO (+Z = costas) */}
          <group position={[0, 0.84, 0.22]}>
            {/* Carcaça central chanfrada */}
            <mesh>
              <boxGeometry args={[0.36, 0.44, 0.16]} />
              <meshStandardMaterial
                color="#1A2944"
                roughness={0.3}
                metalness={0.62}
              />
            </mesh>
            {/* Cilindros gêmeos laterais de O₂ / propulsão */}
            {([-0.14, 0.14] as const).map((px) => (
              <group key={px} position={[px, -0.01, 0.02]}>
                <mesh>
                  <capsuleGeometry args={[0.075, 0.3, 10, 20]} />
                  <meshStandardMaterial
                    color="#293F66"
                    roughness={0.28}
                    metalness={0.68}
                  />
                </mesh>
                {/* Bocal propulsor usinado */}
                <mesh position={[0, -0.24, 0]}>
                  <cylinderGeometry args={[0.045, 0.064, 0.08, 16]} />
                  <meshStandardMaterial
                    color="#6482AD"
                    roughness={0.24}
                    metalness={0.85}
                  />
                </mesh>
              </group>
            ))}
            {/* Barra vertical de telemetria nas costas (substitui o quadrado amarelo antigo!) */}
            <mesh position={[0, 0.04, 0.086]}>
              <boxGeometry args={[0.032, 0.24, 0.012]} />
              <meshBasicMaterial color="#42D9E8" />
            </mesh>
            <mesh position={[0, 0.19, 0.086]}>
              <boxGeometry args={[0.14, 0.016, 0.012]} />
              <meshBasicMaterial color="#F5B84B" />
            </mesh>

            {/* Plumas de plasma do Jetpack */}
            <mesh
              ref={flameLRef}
              position={[-0.14, -0.36, 0.02]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.062, 0.34, 14]} />
              <meshBasicMaterial
                color="#42D9E8"
                transparent
                opacity={0.88}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <mesh
              ref={flameRRef}
              position={[0.14, -0.36, 0.02]}
              rotation={[Math.PI, 0, 0]}
            >
              <coneGeometry args={[0.062, 0.34, 14]} />
              <meshBasicMaterial
                color="#56B4FF"
                transparent
                opacity={0.88}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <group ref={puffsRef}>
              {([-0.14, 0, 0.14] as const).map((px, idx) => (
                <mesh key={idx} position={[px, -0.5, 0.15]}>
                  <sphereGeometry args={[1, 10, 10]} />
                  <meshBasicMaterial
                    color={idx === 1 ? "#E2F1FF" : "#42D9E8"}
                    transparent
                    opacity={0.55}
                    depthWrite={false}
                  />
                </mesh>
              ))}
            </group>
          </group>

          {/* BRAÇOS ARTICULADOS COM OMBREIRA E LUVAS TÁTICAS */}
          <group ref={leftArmRef} position={[-0.29, 0.94, 0]}>
            <mesh position={[0, -0.02, 0]}>
              <sphereGeometry args={[0.088, 16, 16]} />
              <meshStandardMaterial
                color="#263B5E"
                roughness={0.3}
                metalness={0.62}
              />
            </mesh>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.068, 0.21, 10, 18]} />
              <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
            </mesh>
            <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.07, 0.012, 8, 20]} />
              <meshStandardMaterial
                color="#3B5278"
                roughness={0.3}
                metalness={0.7}
              />
            </mesh>
            <mesh position={[0, -0.33, 0]}>
              <sphereGeometry args={[0.076, 16, 16]} />
              <meshStandardMaterial
                color="#1E2F4D"
                roughness={0.32}
                metalness={0.52}
              />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.29, 0.94, 0]}>
            <mesh position={[0, -0.02, 0]}>
              <sphereGeometry args={[0.088, 16, 16]} />
              <meshStandardMaterial
                color="#263B5E"
                roughness={0.3}
                metalness={0.62}
              />
            </mesh>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.068, 0.21, 10, 18]} />
              <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
            </mesh>
            <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.07, 0.012, 8, 20]} />
              <meshStandardMaterial
                color="#3B5278"
                roughness={0.3}
                metalness={0.7}
              />
            </mesh>
            <mesh position={[0, -0.33, 0]}>
              <sphereGeometry args={[0.076, 16, 16]} />
              <meshStandardMaterial
                color="#1E2F4D"
                roughness={0.32}
                metalness={0.52}
              />
            </mesh>
          </group>

          {/* PERNAS ARTICULADAS + BOTAS AEROESPACIAIS CONTORNADAS */}
          <group ref={leftLegRef} position={[-0.115, 0.45, 0]}>
            <mesh position={[0, -0.15, 0]}>
              <capsuleGeometry args={[0.08, 0.19, 10, 18]} />
              <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
            </mesh>
            <mesh position={[0, -0.16, -0.06]}>
              <boxGeometry args={[0.1, 0.07, 0.05]} />
              <meshStandardMaterial
                color="#263B5E"
                roughness={0.32}
                metalness={0.6}
              />
            </mesh>
            <mesh
              position={[0, -0.34, -0.035]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.95, 1.0, 0.78]}
            >
              <capsuleGeometry args={[0.082, 0.11, 8, 16]} />
              <meshStandardMaterial
                color="#1A2944"
                roughness={0.32}
                metalness={0.58}
              />
            </mesh>
            <mesh position={[0, -0.39, -0.035]}>
              <boxGeometry args={[0.15, 0.032, 0.24]} />
              <meshStandardMaterial
                color="#3B5278"
                roughness={0.35}
                metalness={0.72}
              />
            </mesh>
          </group>

          <group ref={rightLegRef} position={[0.115, 0.45, 0]}>
            <mesh position={[0, -0.15, 0]}>
              <capsuleGeometry args={[0.08, 0.19, 10, 18]} />
              <meshStandardMaterial color="#E6EEF8" roughness={0.34} />
            </mesh>
            <mesh position={[0, -0.16, -0.06]}>
              <boxGeometry args={[0.1, 0.07, 0.05]} />
              <meshStandardMaterial
                color="#263B5E"
                roughness={0.32}
                metalness={0.6}
              />
            </mesh>
            <mesh
              position={[0, -0.34, -0.035]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.95, 1.0, 0.78]}
            >
              <capsuleGeometry args={[0.082, 0.11, 8, 16]} />
              <meshStandardMaterial
                color="#1A2944"
                roughness={0.32}
                metalness={0.58}
              />
            </mesh>
            <mesh position={[0, -0.39, -0.035]}>
              <boxGeometry args={[0.15, 0.032, 0.24]} />
              <meshStandardMaterial
                color="#3B5278"
                roughness={0.35}
                metalness={0.72}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
