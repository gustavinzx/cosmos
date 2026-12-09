"use client";

import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";
import * as THREE from "three";
import { StarNeighborhoodScene } from "@/components/star-map/StarNeighborhoodScene";
import type { SolarDeviceProfile } from "@/lib/solar/device";
import type { HostStarNode } from "@/lib/star-map/stars";

class StarMapErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { onError: () => void; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export interface StarNeighborhoodCanvasProps {
  stars: HostStarNode[];
  selectedStarId: string | null;
  onSelectStar: (star: HostStarNode | null) => void;
  resetSignal: number;
  reducedMotion: boolean;
  paused: boolean;
  deviceProfile: SolarDeviceProfile;
  onReady: () => void;
  onContextError: () => void;
}

export default function StarNeighborhoodCanvas({
  stars,
  selectedStarId,
  onSelectStar,
  resetSignal,
  reducedMotion,
  paused,
  deviceProfile,
  onReady,
  onContextError,
}: StarNeighborhoodCanvasProps) {
  return (
    <StarMapErrorBoundary onError={onContextError}>
      <div
        className="h-full w-full"
        role="img"
        aria-label={`Mapa estelar interativo em 3D exibindo ${stars.length} estrelas hospedeiras de exoplanetas ao redor do Sol. Utilize a busca ou o modo tabela para navegação por teclado.`}
      >
        <Canvas
          dpr={deviceProfile.dpr}
          frameloop={paused ? "never" : "always"}
          camera={{ position: [0, 58, 128], fov: 44, near: 0.5, far: 12000 }}
          gl={{
            antialias: deviceProfile.antialias,
            alpha: true,
            powerPreference: "high-performance",
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.NeutralToneMapping,
          }}
          onCreated={({ gl, raycaster }) => {
            if (raycaster.params.Points) {
              raycaster.params.Points.threshold = 2.8;
            }
            const handleLost = (event: Event) => {
              event.preventDefault();
              onContextError();
            };
            gl.domElement.addEventListener(
              "webglcontextlost",
              handleLost,
              false
            );
          }}
        >
          <StarNeighborhoodScene
            stars={stars}
            selectedStarId={selectedStarId}
            onSelectStar={onSelectStar}
            resetSignal={resetSignal}
            reducedMotion={reducedMotion}
            onReady={onReady}
          />
        </Canvas>
      </div>
    </StarMapErrorBoundary>
  );
}
