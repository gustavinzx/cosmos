"use client";

import { Canvas } from "@react-three/fiber";
import { Component, Suspense, type ReactNode } from "react";
import * as THREE from "three";
import { SolarSystemScene } from "@/components/solar/SolarSystemScene";
import type { SolarDeviceProfile } from "@/lib/solar/device";
import type { PlanetId } from "@/lib/solar/planets";

interface CanvasErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface SolarSystemCanvasProps {
  selectedPlanetId: PlanetId | null;
  externalHighlightedPlanetId: PlanetId | null;
  onSelectPlanet: (id: PlanetId) => void;
  reducedMotion: boolean;
  liteMode: boolean;
  paused: boolean;
  deviceProfile: SolarDeviceProfile;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNormRef: React.MutableRefObject<{ x: number; y: number }>;
  onReady: () => void;
  onContextError: () => void;
}

export default function SolarSystemCanvas({
  selectedPlanetId,
  externalHighlightedPlanetId,
  onSelectPlanet,
  reducedMotion,
  liteMode,
  paused,
  deviceProfile,
  scrollProgressRef,
  pointerNormRef,
  onReady,
  onContextError,
}: SolarSystemCanvasProps) {
  const effectiveDpr: [number, number] = liteMode
    ? [0.75, 1]
    : deviceProfile.dpr;

  return (
    <CanvasErrorBoundary onError={onContextError}>
      <div
        className="h-full w-full"
        role="img"
        aria-label="Cena 3D interativa: Terra renderizada por shader GLSL em tempo real com dia, noite e nuvens, conectada por travelling ao Sistema Solar com o Sol e os oito planetas. Utilize a barra de planetas abaixo para navegação por teclado."
      >
        <Canvas
          dpr={effectiveDpr}
          frameloop={paused ? "never" : "always"}
          camera={{
            position: [-4.5, 0.2, -7.2],
            fov: 42,
            near: 0.05,
            far: 240,
          }}
          gl={{
            antialias: !liteMode && deviceProfile.antialias,
            alpha: true,
            powerPreference: "high-performance",
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
            const handleContextLost = (event: Event) => {
              event.preventDefault();
              onContextError();
            };
            gl.domElement.addEventListener(
              "webglcontextlost",
              handleContextLost,
              false
            );
          }}
        >
          <Suspense fallback={null}>
            <SolarSystemScene
              selectedPlanetId={selectedPlanetId}
              externalHighlightedPlanetId={externalHighlightedPlanetId}
              onSelectPlanet={onSelectPlanet}
              reducedMotion={reducedMotion}
              liteMode={liteMode}
              sphereSegments={deviceProfile.sphereSegments}
              starCount={deviceProfile.starCount}
              scrollProgressRef={scrollProgressRef}
              pointerNormRef={pointerNormRef}
              onSceneReady={onReady}
            />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
