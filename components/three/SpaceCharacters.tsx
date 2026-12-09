"use client";

import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const ASTRONAUT_GLB = "/models/nasa-astronaut.glb";
const SATURN_V_GLB = "/models/nasa-saturn-v.glb";

class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Iluminação PBR de estúdio orbital assada uma única vez na GPU (frames={1}).
 * Dá reflexo autêntico de luz solar e brilho azul da Terra no visor do astronauta
 * e na fuselagem metálica do foguete Saturn V sem custo por frame.
 */
export function SpaceStudioEnvironment() {
  return (
    <Environment resolution={128} frames={1}>
      {/* Luz solar principal quente */}
      <Lightformer
        form="circle"
        intensity={3.4}
        color="#FFF5E2"
        scale={6}
        position={[-6, 6, 6]}
        target={[0, 0, 0]}
      />
      {/* Albedo azul refletido pela atmosfera da Terra vindo de baixo/direita */}
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#4BB8FF"
        scale={[10, 6, 1]}
        position={[5, -4, 3]}
        target={[0, 0, 0]}
      />
      {/* Recorte frio sutil de contorno espacial */}
      <Lightformer
        form="ring"
        intensity={1.2}
        color="#7FE8F2"
        scale={5}
        position={[0, 5, -6]}
        target={[0, 0, 0]}
      />
    </Environment>
  );
}

function NormalizedGlb({
  url,
  targetHeight,
  onReadyYBounds,
}: {
  url: string;
  targetHeight: number;
  onReadyYBounds?: (minY: number) => void;
}) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const s = targetHeight / maxDim;

    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = false;
        child.receiveShadow = false;
        const mats = Array.isArray(child.material)
          ? child.material
          : [child.material];
        mats.forEach((m) => {
          if (m && "envMapIntensity" in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.15;
          }
        });
      }
    });

    return {
      object: clone,
      scale: s,
      offset: [-center.x * s, -center.y * s, -center.z * s] as [
        number,
        number,
        number,
      ],
      bottomY: (box.min.y - center.y) * s,
    };
  }, [scene, targetHeight]);

  useEffect(() => {
    onReadyYBounds?.(normalized.bottomY);
  }, [normalized.bottomY, onReadyYBounds]);

  useEffect(() => {
    return () => {
      normalized.object.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.geometry?.dispose();
          if (Array.isArray(node.material)) {
            node.material.forEach((m) => m.dispose());
          } else {
            node.material?.dispose();
          }
        }
      });
    };
  }, [normalized]);

  return (
    <group position={normalized.offset} scale={normalized.scale}>
      <primitive object={normalized.object} />
    </group>
  );
}

/**
 * Foguete 3D oficial NASA Saturn V (905 KB, NASA/Michael D. Carbajal)
 * com pluma realista de propulsão em 3 camadas nos motores F-1.
 */
export function StylizedRocket3D({
  scale = 1,
  thrust = 1,
  reducedMotion = false,
}: {
  scale?: number;
  thrust?: number;
  reducedMotion?: boolean;
  showPilot?: boolean;
}) {
  const outerFlameRef = useRef<THREE.Mesh>(null);
  const midFlameRef = useRef<THREE.Mesh>(null);
  const coreFlameRef = useRef<THREE.Mesh>(null);
  const flameGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const flicker = 0.9 + Math.sin(t * 32) * 0.08 + Math.cos(t * 51) * 0.05;
    if (outerFlameRef.current) {
      outerFlameRef.current.scale.set(
        0.96 + flicker * 0.06,
        Math.max(0.15, thrust * flicker),
        0.96 + flicker * 0.06
      );
    }
    if (midFlameRef.current) {
      midFlameRef.current.scale.set(
        0.94,
        Math.max(0.12, thrust * flicker * 0.92),
        0.94
      );
    }
    if (coreFlameRef.current) {
      coreFlameRef.current.scale.set(
        0.9,
        Math.max(0.1, thrust * (0.95 + Math.sin(t * 59) * 0.07)),
        0.9
      );
    }
  });

  const fallbackMesh = (
    <mesh>
      <cylinderGeometry args={[0.12, 0.16, 1.5, 24]} />
      <meshStandardMaterial color="#EEF4FF" roughness={0.3} metalness={0.2} />
    </mesh>
  );

  return (
    <group scale={scale}>
      <GlbErrorBoundary fallback={fallbackMesh}>
        <Suspense fallback={null}>
          <NormalizedGlb
            url={SATURN_V_GLB}
            targetHeight={2.05}
            onReadyYBounds={(bottomY) => {
              if (flameGroupRef.current) {
                flameGroupRef.current.position.y = bottomY + 0.02;
              }
            }}
          />
        </Suspense>
      </GlbErrorBoundary>

      {/* Pluma de propulsão dos motores F-1 */}
      {thrust > 0.05 && (
        <group ref={flameGroupRef} position={[0, -1.0, 0]}>
          <mesh
            ref={outerFlameRef}
            position={[0, -0.32, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.145, 0.68, 20]} />
            <meshBasicMaterial
              color="#F59E3F"
              transparent
              opacity={0.58}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={midFlameRef}
            position={[0, -0.21, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.09, 0.44, 18]} />
            <meshBasicMaterial
              color="#FFE2A3"
              transparent
              opacity={0.82}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={coreFlameRef}
            position={[0, -0.11, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.048, 0.24, 14]} />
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
 * Astronauta 3D oficial da NASA (745 KB, DigitalSpace Corporation / NASA Science 3D Resources)
 * com flutuação em microgravidade e propulsores discretos de controle de atitude (RCS).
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
  const leftJetRef = useRef<THREE.Mesh>(null);
  const rightJetRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.25) * 0.06;
      rootRef.current.rotation.z = Math.sin(t * 0.85) * 0.055;
      rootRef.current.rotation.x = Math.cos(t * 0.7) * 0.04;
    }
    const pulse = 0.82 + Math.sin(t * 24) * 0.18;
    if (leftJetRef.current) {
      leftJetRef.current.scale.set(1, pulse, 1);
    }
    if (rightJetRef.current) {
      rightJetRef.current.scale.set(1, pulse, 1);
    }
  });

  const fallbackMesh = (
    <mesh>
      <capsuleGeometry args={[0.22, 0.45, 10, 18]} />
      <meshStandardMaterial color="#EEF4FF" roughness={0.3} />
    </mesh>
  );

  return (
    <group ref={rootRef} scale={scale}>
      <GlbErrorBoundary fallback={fallbackMesh}>
        <Suspense fallback={null}>
          <NormalizedGlb url={ASTRONAUT_GLB} targetHeight={1.45} />
        </Suspense>
      </GlbErrorBoundary>

      {/* Micro-jatos RCS sutis atrás da mochila de suporte de vida (PLSS) */}
      {jetpackActive && (
        <>
          <mesh
            ref={leftJetRef}
            position={[-0.14, -0.06, -0.26]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.036, 0.19, 14]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={rightJetRef}
            position={[0.14, -0.06, -0.26]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.036, 0.19, 14]} />
            <meshBasicMaterial
              color="#5CE1E6"
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </group>
  );
}
