"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useMemo, type ReactNode } from "react";
import * as THREE from "three";

class NasaGlbErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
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

export interface RealNasaModelProps {
  url: string;
  /** Tamanho máximo desejado (altura ou comprimento maior) em unidades do mundo */
  targetSize: number;
  /** Rotação aplicada ANTES de medir a bounding box (útil para modelos Z-up) */
  preRotation?: [number, number, number];
  /** Se true, apoia a base do modelo em y = 0; se false, centraliza em (0, 0, 0) */
  alignBottom?: boolean;
  /** Multiplicador de intensidade do Environment map nos materiais PBR */
  envIntensity?: number;
  /** Opcional: reforço de cor/brilho caso algum material NASA venha escuro */
  tintHex?: string;
  fallback?: ReactNode;
}

function RealNasaModelInner({
  url,
  targetSize,
  preRotation = [0, 0, 0],
  alignBottom = true,
  envIntensity = 1.35,
  tintHex,
}: Omit<RealNasaModelProps, "fallback">) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const tintColor = tintHex ? new THREE.Color(tintHex) : null;

    clone.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        const mats = Array.isArray(node.material)
          ? node.material
          : [node.material];
        const nextMats = mats.map((m) => {
          if (!m) return m;
          const clonedMat = m.clone();
          if (
            clonedMat instanceof THREE.MeshStandardMaterial ||
            clonedMat instanceof THREE.MeshPhysicalMaterial
          ) {
            clonedMat.envMapIntensity = envIntensity;
            if (tintColor) {
              clonedMat.color.lerp(tintColor, 0.28);
            }
            // Garante boa leitura sem deixar materiais quase pretos no espaço
            if (
              !clonedMat.map &&
              clonedMat.color.r + clonedMat.color.g + clonedMat.color.b < 0.25
            ) {
              clonedMat.color.setHex(0x4b5563);
            }
            clonedMat.needsUpdate = true;
          }
          return clonedMat;
        });
        node.material = Array.isArray(node.material) ? nextMats : nextMats[0];
      }
    });

    const wrapper = new THREE.Group();
    wrapper.rotation.set(preRotation[0], preRotation[1], preRotation[2]);
    wrapper.add(clone);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    const offset: [number, number, number] = [
      -center.x * scale,
      alignBottom ? -box.min.y * scale : -center.y * scale,
      -center.z * scale,
    ];

    return { wrapper, scale, offset };
  }, [scene, targetSize, preRotation, alignBottom, envIntensity, tintHex]);

  return (
    <group position={normalized.offset} scale={normalized.scale}>
      <primitive object={normalized.wrapper} />
    </group>
  );
}

/**
 * Componente seguro e normalizado para qualquer modelo 3D oficial NASA (.glb).
 * Aplica fallback automático em erro/carregamento e ajusta pivô, escala e PBR.
 */
export function RealNasaModel(props: RealNasaModelProps) {
  const { fallback = null, ...rest } = props;
  return (
    <NasaGlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <RealNasaModelInner {...rest} />
      </Suspense>
    </NasaGlbErrorBoundary>
  );
}
