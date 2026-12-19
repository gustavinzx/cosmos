"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type {
  MultiplayerViewMode,
  RemotePlayerPose,
  SquadPeerSummary,
} from "@/lib/multiplayer/cosmos-room";

function createNameTagTexture(
  name: string,
  accentHex: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = "#09071A";
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 44, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  ctx.fillStyle = "#FFFDF5";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name.slice(0, 16), 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function RemoteFriendAvatar({
  peer,
  posesRef,
  currentViewMode,
  toonGradient,
}: {
  peer: SquadPeerSummary;
  posesRef: MutableRefObject<Record<string, RemotePlayerPose>>;
  currentViewMode: MultiplayerViewMode;
  toonGradient: THREE.DataTexture;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tagTex = useMemo(
    () => createNameTagTexture(peer.name, peer.colorHex),
    [peer.name, peer.colorHex]
  );

  useEffect(() => {
    return () => {
      tagTex?.dispose();
    };
  }, [tagTex]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const pose = posesRef.current[peer.clientId];
    const shouldShow = Boolean(pose && pose.viewMode === currentViewMode);
    g.visible = shouldShow;
    if (!shouldShow || !pose) return;

    const dt = Math.min(delta, 0.05);
    const lerpAlpha = Math.min(1, dt * 11);
    g.position.x = THREE.MathUtils.lerp(g.position.x, pose.x, lerpAlpha);
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      pose.y +
        (currentViewMode === "solar"
          ? 0
          : Math.sin(state.clock.elapsedTime * 5) *
            (pose.speed > 0.4 ? 0.06 : 0)),
      lerpAlpha
    );
    g.position.z = THREE.MathUtils.lerp(g.position.z, pose.z, lerpAlpha);
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pose.yaw, lerpAlpha);
  });

  if (currentViewMode === "solar") {
    // Nave / Foguete cooperativo do amigo voando pelo Sistema Solar e Galáxias!
    return (
      <group ref={groupRef} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.55, 1.8, 8, 16]} />
          <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
        </mesh>
        <mesh position={[0, 0.2, -0.35]}>
          <sphereGeometry args={[0.42, 16, 14]} />
          <meshBasicMaterial color={peer.colorHex} />
        </mesh>
        <mesh position={[0, -0.1, 0.55]}>
          <boxGeometry args={[2.3, 0.12, 0.85]} />
          <meshToonMaterial color={peer.colorHex} gradientMap={toonGradient} />
        </mesh>
        {/* Chama propulsora do amigo */}
        <mesh position={[0, 0, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.32, 1.1, 10]} />
          <meshBasicMaterial color="#FFB830" />
        </mesh>
        {tagTex && (
          <sprite position={[0, 1.9, 0]} scale={[3.4, 0.85, 1]}>
            <spriteMaterial map={tagTex} transparent depthWrite={false} />
          </sprite>
        )}
      </group>
    );
  }

  // Astronauta cooperativo do amigo caminhando na Nave ou pousado no Planeta!
  return (
    <group ref={groupRef} visible={false}>
      {/* Corpo do traje */}
      <mesh position={[0, 0.72, 0]}>
        <capsuleGeometry args={[0.25, 0.34, 8, 16]} />
        <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
      </mesh>
      {/* Mochila colorida do amigo */}
      <mesh position={[0, 0.78, 0.25]}>
        <boxGeometry args={[0.32, 0.42, 0.16]} />
        <meshToonMaterial color={peer.colorHex} gradientMap={toonGradient} />
      </mesh>
      {/* Capacete + visor */}
      <mesh position={[0, 1.32, 0]}>
        <sphereGeometry args={[0.36, 18, 18]} />
        <meshToonMaterial color="#FFFDF5" gradientMap={toonGradient} />
      </mesh>
      <mesh position={[0, 1.34, -0.22]} scale={[0.92, 0.72, 0.65]}>
        <sphereGeometry args={[0.27, 16, 14]} />
        <meshBasicMaterial color={peer.colorHex} />
      </mesh>
      {/* Botinhas */}
      <mesh position={[-0.12, 0.16, 0]}>
        <boxGeometry args={[0.16, 0.3, 0.24]} />
        <meshToonMaterial color={peer.colorHex} gradientMap={toonGradient} />
      </mesh>
      <mesh position={[0.12, 0.16, 0]}>
        <boxGeometry args={[0.16, 0.3, 0.24]} />
        <meshToonMaterial color={peer.colorHex} gradientMap={toonGradient} />
      </mesh>
      {tagTex && (
        <sprite position={[0, 2.15, 0]} scale={[1.8, 0.45, 1]}>
          <spriteMaterial map={tagTex} transparent depthWrite={false} />
        </sprite>
      )}
    </group>
  );
}

export function RemotePlayersScene({
  peers,
  posesRef,
  currentViewMode,
  toonGradient,
}: {
  peers: readonly SquadPeerSummary[];
  posesRef: MutableRefObject<Record<string, RemotePlayerPose>>;
  currentViewMode: MultiplayerViewMode;
  toonGradient: THREE.DataTexture;
}) {
  if (peers.length === 0) return null;
  return (
    <group>
      {peers.map((peer) => (
        <RemoteFriendAvatar
          key={peer.clientId}
          peer={peer}
          posesRef={posesRef}
          currentViewMode={currentViewMode}
          toonGradient={toonGradient}
        />
      ))}
    </group>
  );
}
