"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createWingSignTexture,
  type ShipToonAtlas,
} from "@/lib/nave/ship-materials";

/**
 * Luminárias lineares embutidas de teto (InstancedMesh) alinhadas às 4 alas MK-II.
 */
function CeilingLuminairesInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo<readonly [number, number, number, number][]>(
    () => [
      // Ala Norte (x: ±5.2, teto y=4.6)
      [-2.5, 4.54, -13.0, 0],
      [2.5, 4.54, -13.0, 0],
      [-2.5, 4.54, -17.5, 0],
      [2.5, 4.54, -17.5, 0],
      [-2.5, 4.54, -21.8, 0],
      [2.5, 4.54, -21.8, 0],
      // Ala Sul (x: ±6.0, teto y=4.6)
      [-3.0, 4.54, 13.5, 0],
      [3.0, 4.54, 13.5, 0],
      [-3.0, 4.54, 19.0, 0],
      [3.0, 4.54, 19.0, 0],
      [-3.0, 4.54, 24.0, 0],
      [3.0, 4.54, 24.0, 0],
      // Ala Leste (z: ±6.0, teto y=4.6)
      [13.5, 4.54, -3.0, Math.PI / 2],
      [13.5, 4.54, 3.0, Math.PI / 2],
      [19.0, 4.54, -3.0, Math.PI / 2],
      [19.0, 4.54, 3.0, Math.PI / 2],
      [24.5, 4.54, -3.0, Math.PI / 2],
      [24.5, 4.54, 3.0, Math.PI / 2],
      // Ala Oeste — Hangar Abobadado (z: ±6.4, teto y=5.6)
      [-13.5, 5.54, -3.4, Math.PI / 2],
      [-13.5, 5.54, 3.4, Math.PI / 2],
      [-19.5, 5.54, -3.4, Math.PI / 2],
      [-19.5, 5.54, 3.4, Math.PI / 2],
      [-25.0, 5.54, -3.4, Math.PI / 2],
      [-25.0, 5.54, 3.4, Math.PI / 2],
    ],
    []
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    placements.forEach(([x, y, z, ry], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [placements]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, placements.length]}
    >
      <boxGeometry args={[2.2, 0.06, 0.22]} />
      <meshBasicMaterial color="#DCEBFF" />
    </instancedMesh>
  );
}

/**
 * Vigas estruturais chanfradas (fuselage ribs) alinhadas às 4 alas MK-II.
 */
function CeilingRibsInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ribs = useMemo<readonly [number, number, number, number, number][]>(
    () => [
      // Ala Norte (x-span 10.4, y=4.44)
      [0, 4.44, -12.0, 0, 10.4],
      [0, 4.44, -16.0, 0, 10.4],
      [0, 4.44, -20.0, 0, 10.4],
      [0, 4.44, -23.6, 0, 10.4],
      // Ala Sul (x-span 12.0, y=4.44)
      [0, 4.44, 12.2, 0, 12.0],
      [0, 4.44, 16.8, 0, 12.0],
      [0, 4.44, 21.4, 0, 12.0],
      [0, 4.44, 25.4, 0, 12.0],
      // Ala Leste (z-span 12.0, y=4.44)
      [12.4, 4.44, 0, Math.PI / 2, 12.0],
      [17.4, 4.44, 0, Math.PI / 2, 12.0],
      [22.4, 4.44, 0, Math.PI / 2, 12.0],
      [26.8, 4.44, 0, Math.PI / 2, 12.0],
      // Ala Oeste — Hangar Abobadado (z-span 12.8, y=5.42)
      [-12.4, 5.42, 0, Math.PI / 2, 12.8],
      [-17.4, 5.42, 0, Math.PI / 2, 12.8],
      [-22.4, 5.42, 0, Math.PI / 2, 12.8],
      [-27.2, 5.42, 0, Math.PI / 2, 12.8],
    ],
    []
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    ribs.forEach(([x, y, z, ry, len], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(len, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [ribs]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ribs.length]}>
      <boxGeometry args={[1, 0.26, 0.34]} />
      <meshStandardMaterial color="#18243E" roughness={0.38} metalness={0.62} />
    </instancedMesh>
  );
}

/**
 * Canaletas técnicas discretas no piso dos 4 corredores MK-II.
 */
function FloorServiceStripsInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const strips = useMemo<readonly [number, number, number, number][]>(
    () => [
      [-2.4, 0.014, -13.5, 0],
      [2.4, 0.014, -13.5, 0],
      [-2.4, 0.014, -18.5, 0],
      [2.4, 0.014, -18.5, 0],
      [-2.6, 0.014, 14.0, 0],
      [2.6, 0.014, 14.0, 0],
      [-2.6, 0.014, 19.5, 0],
      [2.6, 0.014, 19.5, 0],
      [13.5, 0.014, -2.6, Math.PI / 2],
      [13.5, 0.014, 2.6, Math.PI / 2],
      [19.5, 0.014, -2.6, Math.PI / 2],
      [19.5, 0.014, 2.6, Math.PI / 2],
      [-13.5, 0.014, -2.8, Math.PI / 2],
      [-13.5, 0.014, 2.8, Math.PI / 2],
      [-19.5, 0.014, -2.8, Math.PI / 2],
      [-19.5, 0.014, 2.8, Math.PI / 2],
    ],
    []
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    strips.forEach(([x, y, z, ry], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [strips]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, strips.length]}>
      <boxGeometry args={[0.78, 0.02, 2.0]} />
      <meshStandardMaterial color="#182642" roughness={0.48} metalness={0.52} />
    </instancedMesh>
  );
}

/**
 * Braçadeiras de tubulação em InstancedMesh ao longo da Ala Norte (PBR puro).
 */
function NorthPipeFlangesInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const items = useMemo<readonly [number, number, number][]>(() => {
    const list: [number, number, number][] = [];
    for (const side of [-1, 1]) {
      for (const z of [-12.0, -15.0, -18.0, -21.0, -23.2]) {
        list.push([side * 4.86, 0.92, z]);
        list.push([side * 4.86, 1.32, z]);
      }
    }
    return list;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    items.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, items.length]}>
      <cylinderGeometry args={[0.14, 0.14, 0.12, 12]} />
      <meshStandardMaterial color="#3B5278" roughness={0.3} metalness={0.76} />
    </instancedMesh>
  );
}

/**
 * Arquitetura aeroespacial PBR da Nave Cosmos MK-II (zero meshToonMaterial):
 * - Arandelas de alumínio anodizado nas 4 diagonais da Ponte Central Octogonal
 * - Dutos e tanques criogênicos na Ala Norte (x=±4.7)
 * - Estufas hidropônicas envidraçadas na Ala Leste (z=±5.45)
 * - Ponte rolante industrial no Hangar Oeste (teto 5,6m, treliça em y=5.15)
 * - Consoles de arquivo holográfico na Ala Sul (x=±5.55)
 */
export function ShipWingArchitectureScene({
  atlas,
  liteMode,
  hideCeilings = false,
}: {
  atlas: ShipToonAtlas;
  liteMode: boolean;
  hideCeilings?: boolean;
}) {
  void atlas;
  const signs = useMemo(
    () => ({
      norte: createWingSignTexture(
        "DECK 01 · ALA NORTE",
        "PORTAL DE DOBRA",
        "#F5B84B"
      ),
      leste: createWingSignTexture(
        "DECK 01 · ALA LESTE",
        "CIÊNCIAS & TERRA",
        "#56B4FF"
      ),
      oeste: createWingSignTexture(
        "DECK 01 · ALA OESTE",
        "HANGAR NASA 3D",
        "#42D9E8"
      ),
      sul: createWingSignTexture(
        "DECK 01 · ALA SUL",
        "OBSERVATÓRIO & QUIZ",
        "#34D399"
      ),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(signs).forEach((t) => t.dispose());
    };
  }, [signs]);

  return (
    <group>
      {!hideCeilings && <CeilingLuminairesInstanced />}
      {!hideCeilings && <CeilingRibsInstanced />}
      <FloorServiceStripsInstanced />

      {/* Arandelas verticais sutis em alumínio anodizado nas 4 diagonais da Ponte */}
      {!liteMode &&
        [
          Math.PI / 4,
          (3 * Math.PI) / 4,
          (5 * Math.PI) / 4,
          (7 * Math.PI) / 4,
        ].map((a) => (
          <group
            key={`col-${a}`}
            position={[Math.cos(a) * 9.08, 0, Math.sin(a) * 9.08]}
            rotation={[0, -a, 0]}
          >
            <mesh position={[-0.2, 2.3, 0]}>
              <boxGeometry args={[0.06, 2.4, 0.14]} />
              <meshStandardMaterial
                color="#1E3256"
                roughness={0.32}
                metalness={0.68}
              />
            </mesh>
            <mesh position={[-0.24, 2.3, 0]}>
              <boxGeometry args={[0.02, 2.1, 0.04]} />
              <meshBasicMaterial color="#42D9E8" transparent opacity={0.78} />
            </mesh>
          </group>
        ))}

      {/* ============================================================
          ALA NORTE · PROPULSÃO, DUTOS E TANQUES CRIOGÊNICOS
         ============================================================ */}
      <mesh position={[0, 4.02, -23.7]}>
        <planeGeometry args={[5.2, 0.82]} />
        <meshBasicMaterial map={signs.norte} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`north-pipes-${side}`}>
          <mesh
            position={[side * 4.86, 0.92, -16.8]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.075, 0.075, 13.8, 12]} />
            <meshStandardMaterial
              color="#1E3050"
              roughness={0.34}
              metalness={0.72}
            />
          </mesh>
          <mesh
            position={[side * 4.86, 1.32, -16.8]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.065, 0.065, 13.8, 12]} />
            <meshStandardMaterial
              color="#2E4A7D"
              roughness={0.32}
              metalness={0.74}
            />
          </mesh>
          <mesh position={[side * 1.9, 0.02, -19.5]}>
            <boxGeometry args={[0.055, 0.015, 7.2]} />
            <meshBasicMaterial color="#F5B84B" transparent opacity={0.42} />
          </mesh>
        </group>
      ))}
      {!liteMode && <NorthPipeFlangesInstanced />}
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group
            key={`north-coolant-${side}`}
            position={[side * 4.35, 0, -22.2]}
            userData={{
              cosmosInspector: {
                id: `prop:north-coolant-${side > 0 ? "e" : "w"}`,
                name: "Tanque Criogênico do Portal",
                sourceFile: "components/game/ShipWingArchitectureScene.tsx",
                purpose:
                  "Refrigeração magnética dos anéis de dobra na Ala Norte",
                animated: false,
              },
            }}
          >
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.46, 0.5, 2.0, 18]} />
              <meshStandardMaterial
                color="#1E3050"
                roughness={0.34}
                metalness={0.68}
              />
            </mesh>
            <mesh position={[0, 2.06, 0]}>
              <sphereGeometry
                args={[0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
              />
              <meshStandardMaterial
                color="#3B5278"
                roughness={0.28}
                metalness={0.72}
              />
            </mesh>
            <mesh position={[0, 1.1, side < 0 ? 0.48 : -0.48]}>
              <boxGeometry args={[0.2, 0.46, 0.06]} />
              <meshBasicMaterial color="#42D9E8" />
            </mesh>
          </group>
        ))}

      {/* ============================================================
          ALA LESTE · ESTUFAS HIDROPÔNICAS ENVIDRAÇADAS (z=±5.45)
         ============================================================ */}
      <mesh position={[27.3, 4.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.2, 0.82]} />
        <meshBasicMaterial map={signs.leste} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`east-greenhouse-${side}`}>
          <mesh
            position={[18.5, 3.72, side * 5.65]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.08, 0.08, 16.4, 12]} />
            <meshStandardMaterial
              color="#3B5278"
              roughness={0.32}
              metalness={0.7}
            />
          </mesh>
          {!liteMode &&
            ([13.2, 18.8, 24.0] as const).map((px, i) => (
              <group key={px} position={[px, 0, side * 5.45]}>
                <mesh position={[0, 0.42, 0]}>
                  <boxGeometry args={[1.52, 0.84, 0.62]} />
                  <meshStandardMaterial
                    color="#121C30"
                    roughness={0.38}
                    metalness={0.6}
                  />
                </mesh>
                {i % 2 === 0 ? (
                  <>
                    <mesh position={[-0.32, 0.98, 0]}>
                      <sphereGeometry args={[0.2, 12, 12]} />
                      <meshStandardMaterial
                        color="#34D399"
                        roughness={0.62}
                        metalness={0.08}
                      />
                    </mesh>
                    <mesh position={[0.3, 1.02, 0]}>
                      <sphereGeometry args={[0.24, 12, 12]} />
                      <meshStandardMaterial
                        color="#34D399"
                        roughness={0.62}
                        metalness={0.08}
                      />
                    </mesh>
                    <mesh position={[0, 1.48, 0]}>
                      <boxGeometry args={[1.34, 0.05, 0.18]} />
                      <meshBasicMaterial color="#73BFFF" />
                    </mesh>
                    <mesh position={[0, 1.08, 0]}>
                      <boxGeometry args={[1.44, 0.72, 0.56]} />
                      <meshBasicMaterial
                        color="#42D9E8"
                        transparent
                        opacity={0.12}
                        depthWrite={false}
                      />
                    </mesh>
                  </>
                ) : (
                  <mesh position={[0, 0.98, 0]}>
                    <boxGeometry args={[0.88, 0.3, 0.46]} />
                    <meshStandardMaterial
                      color="#263B5E"
                      roughness={0.32}
                      metalness={0.68}
                    />
                  </mesh>
                )}
              </group>
            ))}
        </group>
      ))}

      {/* ============================================================
          ALA OESTE · HANGAR NASA 3D: PONTE ROLANTE INDUSTRIAL (y=5.15)
         ============================================================ */}
      <mesh position={[-27.7, 4.82, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.4, 0.86]} />
        <meshBasicMaterial map={signs.oeste} />
      </mesh>
      {([-15.5, -23.5] as const).map((px) => (
        <group key={`gantry-${px}`} position={[px, 5.15, 0]}>
          <mesh>
            <boxGeometry args={[0.38, 0.28, 12.6]} />
            <meshStandardMaterial
              color="#1E3050"
              roughness={0.34}
              metalness={0.72}
            />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <boxGeometry args={[0.42, 0.06, 12.6]} />
            <meshStandardMaterial
              color="#3B5278"
              roughness={0.3}
              metalness={0.78}
            />
          </mesh>
        </group>
      ))}
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group key={`west-cargo-${side}`}>
            {([-13.8, -19.8, -25.4] as const).map((px) => (
              <group key={px} position={[px, 0, side * 5.75]}>
                <mesh position={[0, 0.38, 0]}>
                  <boxGeometry args={[1.08, 0.76, 0.64]} />
                  <meshStandardMaterial
                    color="#1B2A46"
                    roughness={0.38}
                    metalness={0.62}
                  />
                </mesh>
                <mesh position={[0, 0.8, 0]}>
                  <boxGeometry args={[1.14, 0.08, 0.68]} />
                  <meshStandardMaterial
                    color="#3B5278"
                    roughness={0.3}
                    metalness={0.74}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      {/* Marcação discreta da baia principal de exposição NASA */}
      <mesh position={[-24.4, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.54, 48]} />
        <meshBasicMaterial color="#42D9E8" transparent opacity={0.38} />
      </mesh>
      {!liteMode && (
        <group
          position={[-19.5, 4.92, -1.6]}
          userData={{
            cosmosInspector: {
              id: "prop:hangar-hoist",
              name: "Guincho da Ponte Rolante",
              sourceFile: "components/game/ShipWingArchitectureScene.tsx",
              purpose:
                "Sistema de içamento de maquetes de missões no Hangar NASA 3D",
              animated: false,
            },
          }}
        >
          <mesh>
            <boxGeometry args={[1.05, 0.24, 0.7]} />
            <meshStandardMaterial
              color="#263B5E"
              roughness={0.32}
              metalness={0.74}
            />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.96, 8]} />
            <meshStandardMaterial
              color="#9AAAC0"
              metalness={0.82}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, -1.08, 0]}>
            <boxGeometry args={[0.34, 0.14, 0.22]} />
            <meshStandardMaterial
              color="#F5B84B"
              roughness={0.34}
              metalness={0.5}
            />
          </mesh>
        </group>
      )}

      {/* ============================================================
          ALA SUL · CONSOLES DE ARQUIVO HOLOGRÁFICO (x=±5.55)
         ============================================================ */}
      <mesh position={[0, 4.02, 25.9]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.2, 0.82]} />
        <meshBasicMaterial map={signs.sul} />
      </mesh>
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group key={`south-archive-${side}`}>
            {([13.8, 18.8, 23.6] as const).map((pz) => (
              <group key={pz} position={[side * 5.55, 0, pz]}>
                <mesh position={[0, 1.12, 0]}>
                  <boxGeometry args={[0.44, 2.24, 1.56]} />
                  <meshStandardMaterial
                    color="#121C30"
                    roughness={0.38}
                    metalness={0.62}
                  />
                </mesh>
                {([0.6, 1.15, 1.7] as const).map((py, rIdx) => (
                  <mesh key={py} position={[-side * 0.23, py, 0]}>
                    <boxGeometry args={[0.04, 0.14, 1.24]} />
                    <meshBasicMaterial
                      color={
                        rIdx === 0
                          ? "#42D9E8"
                          : rIdx === 1
                            ? "#56B4FF"
                            : "#F5B84B"
                      }
                      transparent
                      opacity={0.72}
                    />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}
    </group>
  );
}
