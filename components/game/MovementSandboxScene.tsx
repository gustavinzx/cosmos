"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  SANDBOX_DEFAULT_SURFACES,
  SANDBOX_SPAWN_POS,
  stepSandboxPlayer,
  type FloorSurface,
  type SandboxPhysicsState,
} from "@/lib/game/movement-physics";

export interface SandboxInputRefState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jump: boolean;
  descend: boolean;
}

export interface SandboxAutoTestCommand {
  kind: "ramp" | "steps" | "void" | "reset";
  nonce: number;
}

export interface SandboxTelemetry {
  x: number;
  y: number;
  z: number;
  vy: number;
  isGrounded: boolean;
  zeroG: boolean;
  rescuedCount: number;
  blockedByStep: boolean;
  surfaceLabel: string;
}

function buildRampGeometry(s: FloorSurface): THREE.BufferGeometry {
  const lenX = s.maxX - s.minX;
  const lenZ = s.maxZ - s.minZ;
  const y0 = s.yStart;
  const y1 = s.yEnd;
  const cx = (s.minX + s.maxX) / 2;
  const cz = (s.minZ + s.maxZ) / 2;
  const dx = lenX / 2;
  const dz = lenZ / 2;

  const verts = new Float32Array([
    // Top sloped face (2 triangles)
    -dx,
    y0,
    -dz,
    -dx,
    y0,
    dz,
    dx,
    y1,
    dz,
    -dx,
    y0,
    -dz,
    dx,
    y1,
    dz,
    dx,
    y1,
    -dz,
    // Back/right vertical wall under top edge
    dx,
    0,
    -dz,
    dx,
    y1,
    -dz,
    dx,
    y1,
    dz,
    dx,
    0,
    -dz,
    dx,
    y1,
    dz,
    dx,
    0,
    dz,
    // Front side triangle (z = +dz)
    -dx,
    y0,
    dz,
    dx,
    0,
    dz,
    dx,
    y1,
    dz,
    // Back side triangle (z = -dz)
    -dx,
    y0,
    -dz,
    dx,
    y1,
    -dz,
    dx,
    0,
    -dz,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  geo.translate(cx, 0, cz);
  return geo;
}

function RampMesh({ surface }: { surface: FloorSurface }) {
  const geo = useMemo(() => buildRampGeometry(surface), [surface]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color="#38BDF8" roughness={0.48} metalness={0.2} />
    </mesh>
  );
}

function SandboxStage({
  inputRef,
  zeroG,
  autoCommand,
  onTelemetry,
}: {
  inputRef: MutableRefObject<SandboxInputRefState>;
  zeroG: boolean;
  autoCommand: SandboxAutoTestCommand | null;
  onTelemetry: (t: SandboxTelemetry) => void;
}) {
  const playerMeshRef = useRef<THREE.Group>(null);
  const physRef = useRef<SandboxPhysicsState>({
    x: SANDBOX_SPAWN_POS[0],
    y: SANDBOX_SPAWN_POS[1],
    z: SANDBOX_SPAWN_POS[2],
    vy: 0,
    yaw: 0,
    isGrounded: true,
    zeroG: false,
    rescuedFromVoid: false,
    blockedByStep: false,
    lastSurfaceId: "main-deck",
  });
  const rescuedCountRef = useRef(0);
  const lastCmdNonceRef = useRef(0);
  const autoWalkRef = useRef<{
    moveX: number;
    moveZ: number;
    remainingSec: number;
  } | null>(null);
  const accumRef = useRef(0);
  const zeroGRef = useRef(zeroG);

  useEffect(() => {
    zeroGRef.current = zeroG;
  }, [zeroG]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (autoCommand && autoCommand.nonce !== lastCmdNonceRef.current) {
      lastCmdNonceRef.current = autoCommand.nonce;
      if (autoCommand.kind === "reset") {
        physRef.current = {
          ...physRef.current,
          x: SANDBOX_SPAWN_POS[0],
          y: SANDBOX_SPAWN_POS[1],
          z: SANDBOX_SPAWN_POS[2],
          vy: 0,
          isGrounded: true,
          rescuedFromVoid: false,
          blockedByStep: false,
          lastSurfaceId: "main-deck",
        };
        autoWalkRef.current = null;
      } else if (autoCommand.kind === "ramp") {
        physRef.current = {
          ...physRef.current,
          x: 5.0,
          y: 0,
          z: 0,
          vy: 0,
          isGrounded: true,
          blockedByStep: false,
        };
        autoWalkRef.current = { moveX: 1, moveZ: 0, remainingSec: 1.35 };
      } else if (autoCommand.kind === "steps") {
        physRef.current = {
          ...physRef.current,
          x: -2.4,
          y: 0,
          z: -3.8,
          vy: 0,
          isGrounded: true,
          blockedByStep: false,
        };
        autoWalkRef.current = { moveX: 0, moveZ: -1, remainingSec: 1.1 };
      } else if (autoCommand.kind === "void") {
        physRef.current = {
          ...physRef.current,
          x: -7.5,
          y: 0.2,
          z: 0,
          vy: 0,
          isGrounded: false,
          blockedByStep: false,
        };
        autoWalkRef.current = null;
      }
    }

    const inp = inputRef.current;
    let moveX = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    let moveZ = (inp.backward ? 1 : 0) - (inp.forward ? 1 : 0);

    if (moveX !== 0 || moveZ !== 0) {
      autoWalkRef.current = null;
    } else if (autoWalkRef.current && autoWalkRef.current.remainingSec > 0) {
      moveX = autoWalkRef.current.moveX;
      moveZ = autoWalkRef.current.moveZ;
      autoWalkRef.current.remainingSec -= dt;
      if (autoWalkRef.current.remainingSec <= 0) {
        autoWalkRef.current = null;
      }
    }

    const next = stepSandboxPlayer(
      { ...physRef.current, zeroG: zeroGRef.current },
      {
        moveX,
        moveZ,
        sprint: inp.sprint,
        jump: inp.jump,
        descend: inp.descend,
      },
      dt,
      {
        surfaces: SANDBOX_DEFAULT_SURFACES,
        spawnPos: SANDBOX_SPAWN_POS,
      }
    );

    if (next.rescuedFromVoid) {
      rescuedCountRef.current += 1;
    }
    physRef.current = next;

    if (playerMeshRef.current) {
      playerMeshRef.current.position.set(next.x, next.y, next.z);
      playerMeshRef.current.rotation.y = next.yaw;
    }

    // Câmera suave em 3ª pessoa
    const desiredCamX = next.x * 0.6 + 2.5;
    const desiredCamY = Math.max(4.5, next.y + 5.8);
    const desiredCamZ = next.z + 11.5;
    state.camera.position.lerp(
      new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ),
      Math.min(1, dt * 6)
    );
    state.camera.lookAt(next.x, next.y + 0.9, next.z - 0.5);

    accumRef.current += dt;
    if (accumRef.current >= 0.08) {
      accumRef.current = 0;
      const surfaceObj = SANDBOX_DEFAULT_SURFACES.find(
        (s) => s.id === next.lastSurfaceId
      );
      onTelemetry({
        x: next.x,
        y: next.y,
        z: next.z,
        vy: next.vy,
        isGrounded: next.isGrounded,
        zeroG: next.zeroG,
        rescuedCount: rescuedCountRef.current,
        blockedByStep: next.blockedByStep,
        surfaceLabel: surfaceObj?.label ?? "Vazio (em queda)",
      });
    }
  });

  return (
    <>
      <color attach="background" args={["#0A1024"]} />
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={1.4}
        color="#FFF6E6"
      />
      <gridHelper
        args={[44, 44, "#24355E", "#15203E"]}
        position={[0, -2.05, 0]}
      />

      {/* Superfícies de teste: deck principal, mezanino, degraus baixos, bloco alto e ilha */}
      {SANDBOX_DEFAULT_SURFACES.map((s) => {
        if (s.kind === "ramp") {
          return <RampMesh key={s.id} surface={s} />;
        }
        const width = s.maxX - s.minX;
        const depth = s.maxZ - s.minZ;
        const height =
          s.id === "step-tall-block"
            ? s.yStart
            : Math.max(0.32, s.yStart + 0.25);
        const cx = (s.minX + s.maxX) / 2;
        const cz = (s.minZ + s.maxZ) / 2;
        const topY = s.yStart;
        const color =
          s.id === "step-tall-block"
            ? "#EF4444"
            : s.kind === "step"
              ? "#4ADE80"
              : s.id === "high-deck"
                ? "#FFB830"
                : s.id === "island-west"
                  ? "#A78BFA"
                  : "#1F2E54";
        return (
          <mesh key={s.id} position={[cx, topY - height / 2, cz]}>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial
              color={color}
              roughness={0.55}
              metalness={0.18}
            />
          </mesh>
        );
      })}

      {/* Avatar simples de regressão (pés em y = 0) */}
      <group ref={playerMeshRef} position={[0, 0, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <capsuleGeometry args={[0.32, 0.5, 8, 14]} />
          <meshStandardMaterial color="#FFFDF5" roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.18, 0]}>
          <sphereGeometry args={[0.28, 16, 14]} />
          <meshStandardMaterial color="#FFFDF5" roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.2, -0.22]}>
          <boxGeometry args={[0.32, 0.16, 0.1]} />
          <meshStandardMaterial
            color="#38BDF8"
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
        {/* Sombra de contato no chão */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.38, 16]} />
          <meshBasicMaterial color="#050814" transparent opacity={0.45} />
        </mesh>
      </group>
    </>
  );
}

export function MovementSandboxScene({
  inputRef,
  zeroG,
  autoCommand,
  onTelemetry,
  onWebglError,
}: {
  inputRef: MutableRefObject<SandboxInputRefState>;
  zeroG: boolean;
  autoCommand: SandboxAutoTestCommand | null;
  onTelemetry: (t: SandboxTelemetry) => void;
  onWebglError: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [2.5, 6.2, 11.5], fov: 56, near: 0.1, far: 160 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onWebglError();
        });
      }}
    >
      <SandboxStage
        inputRef={inputRef}
        zeroG={zeroG}
        autoCommand={autoCommand}
        onTelemetry={onTelemetry}
      />
    </Canvas>
  );
}
