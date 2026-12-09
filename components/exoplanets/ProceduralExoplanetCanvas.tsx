"use client";

import { Canvas } from "@react-three/fiber";
import { Component, type ReactNode } from "react";
import * as THREE from "three";
import { ProceduralExoplanetScene } from "@/components/exoplanets/ProceduralExoplanetScene";
import type { SolarDeviceProfile } from "@/lib/solar/device";
import type { Exoplanet } from "@/types/nasa";

interface ErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ExoplanetErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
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

export interface ProceduralExoplanetCanvasProps {
  planet: Exoplanet;
  reducedMotion: boolean;
  paused: boolean;
  deviceProfile: SolarDeviceProfile;
  onReady: () => void;
  onContextError: () => void;
}

export default function ProceduralExoplanetCanvas({
  planet,
  reducedMotion,
  paused,
  deviceProfile,
  onReady,
  onContextError,
}: ProceduralExoplanetCanvasProps) {
  return (
    <ExoplanetErrorBoundary onError={onContextError}>
      <div
        className="h-full w-full"
        role="img"
        aria-label={`Visualização artística procedural em 3D do exoplaneta ${planet.name}, com raio de ${planet.radiusEarth} vezes a Terra e temperatura de equilíbrio de ${planet.equilibriumTempK} Kelvin.`}
      >
        <Canvas
          dpr={deviceProfile.dpr}
          frameloop={paused ? "never" : "always"}
          camera={{ position: [0, 0, 4.8], fov: 38, near: 0.1, far: 50 }}
          gl={{
            antialias: deviceProfile.antialias,
            alpha: true,
            powerPreference: "high-performance",
            outputColorSpace: THREE.SRGBColorSpace,
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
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
          <ProceduralExoplanetScene
            planet={planet}
            reducedMotion={reducedMotion}
            sphereSegments={deviceProfile.sphereSegments}
            onReady={onReady}
          />
        </Canvas>
      </div>
    </ExoplanetErrorBoundary>
  );
}
