"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { COSMOS_COLORS } from "@/lib/design/tokens";

interface ModelErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  ModelErrorBoundaryProps,
  ModelErrorBoundaryState
> {
  constructor(props: ModelErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ModelErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function NormalizedGltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 2.6 / maxDim;

    return {
      object: clone,
      scale,
      offset: [-center.x * scale, -center.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [scene]);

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

function LoadingWireframe() {
  return (
    <mesh rotation={[0.4, 0.6, 0]}>
      <octahedronGeometry args={[0.9, 1]} />
      <meshBasicMaterial color={COSMOS_COLORS.ignition} wireframe />
    </mesh>
  );
}

export interface MissionModelViewerProps {
  modelUrl: string;
  missionName: string;
  previewImageUrl: string;
  credit: string;
  reducedMotion: boolean;
}

export function MissionModelViewer({
  modelUrl,
  missionName,
  previewImageUrl,
  credit,
  reducedMotion,
}: MissionModelViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const handleVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVis);
    return () => document.removeEventListener("visibilitychange", handleVis);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallbackNode = (
    <div className="flex h-full w-full flex-col items-center justify-center bg-cosmos-bg p-4 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={previewImageUrl}
        alt={`Prévia oficial da missão ${missionName}`}
        className="max-h-64 w-auto object-contain"
      />
      <p className="mt-3 font-mono text-[11px] text-cosmos-text-muted">
        Visualização 3D indisponível neste dispositivo · Imagem de referência (
        {credit})
      </p>
    </div>
  );

  if (webglFailed) {
    return (
      <div className="h-[360px] w-full rounded-control border border-cosmos-border bg-cosmos-bg sm:h-[420px]">
        {fallbackNode}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-[360px] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg sm:h-[420px]"
    >
      <ModelErrorBoundary fallback={fallbackNode}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView && tabVisible ? "always" : "demand"}
          camera={{ position: [2.8, 1.9, 3.4], fov: 38, near: 0.05, far: 100 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          aria-label={`Modelo 3D interativo da missão ${missionName}`}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setWebglFailed(true);
            });
          }}
        >
          <color attach="background" args={[COSMOS_COLORS.night]} />
          <ambientLight intensity={0.75} color={COSMOS_COLORS.text} />
          <directionalLight
            position={[5, 6, 4]}
            intensity={1.7}
            color={COSMOS_COLORS.text}
          />
          <directionalLight
            position={[-5, -2, -4]}
            intensity={0.7}
            color={COSMOS_COLORS.coldData}
          />
          <hemisphereLight
            args={[COSMOS_COLORS.text, COSMOS_COLORS.surface, 0.5]}
          />

          <Suspense fallback={<LoadingWireframe />}>
            <NormalizedGltfModel url={modelUrl} />
          </Suspense>

          <OrbitControls
            enableDamping
            dampingFactor={0.08}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.65}
            minDistance={1.4}
            maxDistance={9}
          />
        </Canvas>
      </ModelErrorBoundary>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-tag border border-cosmos-border bg-cosmos-bg/90 px-2.5 py-1 font-mono text-[10px] text-cosmos-text-muted">
        Arraste para girar · Roda do mouse para aproximar
      </div>
    </div>
  );
}
