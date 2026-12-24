"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { WING_DOORS } from "@/lib/game/world-layout";
import {
  createWingSignTexture,
  type ShipToonAtlas,
} from "@/lib/nave/ship-materials";

/**
 * Luminárias emissivas de teto e braçadeiras de tubulação em InstancedMesh
 * (pouquíssimas draw calls, mantendo 60+ FPS mesmo em laptops/celulares).
 */
function CeilingLuminairesInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo<readonly [number, number, number, number][]>(
    () => [
      // Ala Norte
      [-3.4, 4.72, -14, 0],
      [3.4, 4.72, -14, 0],
      [-3.4, 4.72, -19, 0],
      [3.4, 4.72, -19, 0],
      [-3.4, 4.72, -23.5, 0],
      [3.4, 4.72, -23.5, 0],
      // Ala Sul
      [-3.8, 4.72, 14.5, 0],
      [3.8, 4.72, 14.5, 0],
      [-3.8, 4.72, 20.5, 0],
      [3.8, 4.72, 20.5, 0],
      [-3.8, 4.72, 25.5, 0],
      [3.8, 4.72, 25.5, 0],
      // Ala Leste
      [15, 4.72, -3.8, Math.PI / 2],
      [15, 4.72, 3.8, Math.PI / 2],
      [21, 4.72, -3.8, Math.PI / 2],
      [21, 4.72, 3.8, Math.PI / 2],
      [26.5, 4.72, -3.8, Math.PI / 2],
      [26.5, 4.72, 3.8, Math.PI / 2],
      // Ala Oeste
      [-15, 4.72, -3.8, Math.PI / 2],
      [-15, 4.72, 3.8, Math.PI / 2],
      [-21, 4.72, -3.8, Math.PI / 2],
      [-21, 4.72, 3.8, Math.PI / 2],
      [-26.5, 4.72, -3.8, Math.PI / 2],
      [-26.5, 4.72, 3.8, Math.PI / 2],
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
      <boxGeometry args={[2.2, 0.08, 0.28]} />
      <meshBasicMaterial color="#FFFDF5" />
    </instancedMesh>
  );
}

/**
 * Vigas estruturais instanciadas no teto das 4 alas (ocultas em câmera aérea).
 */
function CeilingRibsInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ribs = useMemo<readonly [number, number, number, number, number][]>(
    () => [
      // Ala Norte (x-span 13.8)
      [0, 4.62, -13.5, 0, 13.8],
      [0, 4.62, -17.5, 0, 13.8],
      [0, 4.62, -21.5, 0, 13.8],
      [0, 4.62, -25.0, 0, 13.8],
      // Ala Sul (x-span 14.6)
      [0, 4.62, 13.8, 0, 14.6],
      [0, 4.62, 18.2, 0, 14.6],
      [0, 4.62, 22.8, 0, 14.6],
      [0, 4.62, 26.8, 0, 14.6],
      // Ala Leste (z-span 14.6)
      [14.0, 4.62, 0, Math.PI / 2, 14.6],
      [19.2, 4.62, 0, Math.PI / 2, 14.6],
      [24.4, 4.62, 0, Math.PI / 2, 14.6],
      [28.6, 4.62, 0, Math.PI / 2, 14.6],
      // Ala Oeste (z-span 14.6)
      [-14.0, 4.62, 0, Math.PI / 2, 14.6],
      [-19.2, 4.62, 0, Math.PI / 2, 14.6],
      [-24.4, 4.62, 0, Math.PI / 2, 14.6],
      [-28.6, 4.62, 0, Math.PI / 2, 14.6],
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
      <boxGeometry args={[1, 0.28, 0.36]} />
      <meshStandardMaterial color="#18223A" roughness={0.45} metalness={0.48} />
    </instancedMesh>
  );
}

/**
 * Canaletas técnicas e grades de piso instanciadas nos corredores (quebra grandes planos lisos).
 */
function FloorServiceStripsInstanced() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const strips = useMemo<readonly [number, number, number, number][]>(
    () => [
      // Corredor Norte
      [-3.1, 0.014, -14.5, 0],
      [3.1, 0.014, -14.5, 0],
      [-3.1, 0.014, -19.5, 0],
      [3.1, 0.014, -19.5, 0],
      // Corredor Sul
      [-3.1, 0.014, 15.0, 0],
      [3.1, 0.014, 15.0, 0],
      [-3.1, 0.014, 21.5, 0],
      [3.1, 0.014, 21.5, 0],
      // Corredor Leste
      [15.0, 0.014, -3.1, Math.PI / 2],
      [15.0, 0.014, 3.1, Math.PI / 2],
      [21.5, 0.014, -3.1, Math.PI / 2],
      [21.5, 0.014, 3.1, Math.PI / 2],
      // Corredor Oeste
      [-15.0, 0.014, -3.1, Math.PI / 2],
      [-15.0, 0.014, 3.1, Math.PI / 2],
      [-21.5, 0.014, -3.1, Math.PI / 2],
      [-21.5, 0.014, 3.1, Math.PI / 2],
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
      <boxGeometry args={[0.92, 0.02, 2.2]} />
      <meshStandardMaterial color="#1F2E50" roughness={0.55} metalness={0.42} />
    </instancedMesh>
  );
}

/**
 * Braçadeiras de tubulação em InstancedMesh ao longo da Ala Norte.
 */
function NorthPipeFlangesInstanced({
  toonGradient,
}: {
  toonGradient: THREE.DataTexture;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const items = useMemo<readonly [number, number, number][]>(() => {
    const list: [number, number, number][] = [];
    for (const side of [-1, 1]) {
      for (const z of [-13.5, -16.5, -19.5, -22.5, -25.0]) {
        list.push([side * 6.72, 0.92, z]);
        list.push([side * 6.72, 1.32, z]);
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
      <cylinderGeometry args={[0.16, 0.16, 0.14, 10]} />
      <meshToonMaterial color="#FFB830" gradientMap={toonGradient} />
    </instancedMesh>
  );
}

/**
 * Estágio M2 — Arquitetura densa da Nave-Observatório por ala:
 * - Sinalização em português em cada ala e deck
 * - Elevador de Convés na diagonal nordeste da Praça Central
 * - Tubulações, pórtico rolante, estufas orbitais, arquivos e caixas de carga
 * - Nenhuma peça bloqueia caminhos ou portas deslizantes (`WING_DOORS`)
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
  const signs = useMemo(
    () => ({
      elevator: createWingSignTexture(
        "ELEVADOR DE CONVÉS",
        "DECK 00 · DECK 01",
        "#7DD3FC"
      ),
      norte: createWingSignTexture(
        "DECK 01 · ALA NORTE",
        "PORTAL DE DOBRA",
        "#FFB830"
      ),
      leste: createWingSignTexture(
        "DECK 01 · ALA LESTE",
        "CIÊNCIAS & ESTUFA",
        "#7DD3FC"
      ),
      oeste: createWingSignTexture(
        "DECK 01 · ALA OESTE",
        "HANGAR NASA 3D",
        "#FF7A4D"
      ),
      sul: createWingSignTexture(
        "DECK 01 · ALA SUL",
        "OBSERVATÓRIO & QUIZ",
        "#FFB830"
      ),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(signs).forEach((t) => t.dispose());
    };
  }, [signs]);

  const g = atlas.toonGradient;

  return (
    <group>
      {/* Luminárias e vigas estruturais de teto (ocultas em câmera aérea) */}
      {!hideCeilings && <CeilingLuminairesInstanced />}
      {!hideCeilings && <CeilingRibsInstanced />}
      <FloorServiceStripsInstanced />

      {/* ============================================================
          DECK 00 · PRAÇA CENTRAL: CONDUÍTES, ECLUSAS E ELEVADOR
         ============================================================ */}
      {/* Conduítes verticais e arandelas nas 4 colunas diagonais */}
      {!liteMode &&
        [
          Math.PI / 4,
          (3 * Math.PI) / 4,
          (5 * Math.PI) / 4,
          (7 * Math.PI) / 4,
        ].map((a) => (
          <group
            key={`col-${a}`}
            position={[Math.cos(a) * 10.62, 0, Math.sin(a) * 10.62]}
            rotation={[0, -a, 0]}
          >
            <mesh position={[0, 2.2, -0.95]}>
              <cylinderGeometry args={[0.09, 0.09, 4.2, 8]} />
              <meshToonMaterial color="#7DD3FC" gradientMap={g} />
            </mesh>
            <mesh position={[0, 2.2, 0.95]}>
              <cylinderGeometry args={[0.09, 0.09, 4.2, 8]} />
              <meshToonMaterial color="#FF7A4D" gradientMap={g} />
            </mesh>
            <mesh position={[-0.22, 3.65, 0]}>
              <boxGeometry args={[0.08, 0.2, 1.3]} />
              <meshBasicMaterial color="#FFFDF5" />
            </mesh>
          </group>
        ))}

      {/* Elevador de Convés na diagonal nordeste (virado para o centro da Praça Central) */}
      <group position={[7.42, 0, -7.42]} rotation={[0, (-3 * Math.PI) / 4, 0]}>
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[0.45, 3.7, 2.2]} />
          <meshStandardMaterial
            color="#11192D"
            roughness={0.42}
            metalness={0.45}
          />
        </mesh>
        {/* Folhas chanfradas da porta do elevador */}
        <mesh position={[0.24, 1.4, -0.45]}>
          <boxGeometry args={[0.08, 2.5, 0.82]} />
          <meshStandardMaterial
            color="#223050"
            roughness={0.36}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0.24, 1.4, 0.45]}>
          <boxGeometry args={[0.08, 2.5, 0.82]} />
          <meshStandardMaterial
            color="#223050"
            roughness={0.36}
            metalness={0.5}
          />
        </mesh>
        {/* Moldura lateral laranja de segurança */}
        <mesh position={[0.26, 1.4, -0.96]}>
          <boxGeometry args={[0.1, 2.7, 0.16]} />
          <meshStandardMaterial
            color="#FF7A4D"
            roughness={0.4}
            metalness={0.25}
          />
        </mesh>
        <mesh position={[0.26, 1.4, 0.96]}>
          <boxGeometry args={[0.1, 2.7, 0.16]} />
          <meshStandardMaterial
            color="#FF7A4D"
            roughness={0.4}
            metalness={0.25}
          />
        </mesh>
        {/* Placa luminosa "ELEVADOR · DECK 00 / 01" */}
        <mesh position={[0.28, 3.12, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.95, 0.36]} />
          <meshBasicMaterial map={signs.elevator} />
        </mesh>
      </group>

      {/* Luzes de status e moldura de eclusa nas 4 comportas */}
      {WING_DOORS.map((door) => {
        const rotY = door.axis === "x" ? Math.PI / 2 : 0;
        return (
          <group
            key={`airlock-${door.id}`}
            position={[door.pos[0], 0, door.pos[1]]}
            rotation={[0, rotY, 0]}
          >
            {/* Fechamento superior até o teto eliminando fresta */}
            <mesh position={[0, 4.4, 0]}>
              <boxGeometry args={[5.8, 0.82, 0.42]} />
              <meshToonMaterial color="#1E1B4B" gradientMap={g} />
            </mesh>
            {/* Faróis laterais discretos */}
            {([-2.4, 2.4] as const).map((bx) => (
              <mesh key={bx} position={[bx, 3.55, 0.28]}>
                <boxGeometry args={[0.18, 0.18, 0.12]} />
                <meshBasicMaterial color={door.accentHex} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ============================================================
          ALA NORTE · TUBULAÇÕES DE PROPULSÃO, CABOS E PLACA
         ============================================================ */}
      <mesh position={[0, 4.18, -25.88]}>
        <planeGeometry args={[5.6, 0.88]} />
        <meshBasicMaterial map={signs.norte} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`north-pipes-${side}`}>
          <mesh
            position={[side * 6.72, 0.92, -18.8]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.11, 0.11, 13.6, 10]} />
            <meshToonMaterial color="#FF7A4D" gradientMap={g} />
          </mesh>
          <mesh
            position={[side * 6.72, 1.32, -18.8]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.09, 0.09, 13.6, 10]} />
            <meshToonMaterial color="#7DD3FC" gradientMap={g} />
          </mesh>
          {/* Cabos de energia convergindo para o portal */}
          <mesh position={[side * 2.1, 0.025, -21.5]}>
            <boxGeometry args={[0.16, 0.03, 7.6]} />
            <meshBasicMaterial color="#FFB830" />
          </mesh>
        </group>
      ))}
      {!liteMode && <NorthPipeFlangesInstanced toonGradient={g} />}
      {/* Tanques gêmeos de refrigeração e manifold na Sala de Máquinas (Ala Norte) */}
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group
            key={`north-coolant-${side}`}
            position={[side * 5.9, 0, -23.8]}
            userData={{
              cosmosInspector: {
                id: `prop:north-coolant-${side > 0 ? "e" : "w"}`,
                name: "Tanque de Refrigeração do Portal",
                sourceFile: "components/game/ShipWingArchitectureScene.tsx",
                purpose:
                  "Equipamento da sala de máquinas para manter os anéis magnéticos estáveis",
                animated: false,
              },
            }}
          >
            <mesh position={[0, 1.05, 0]}>
              <cylinderGeometry args={[0.52, 0.56, 2.1, 16]} />
              <meshStandardMaterial
                color="#26385E"
                roughness={0.38}
                metalness={0.52}
              />
            </mesh>
            <mesh position={[0, 2.18, 0]}>
              <sphereGeometry
                args={[0.52, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
              />
              <meshStandardMaterial
                color="#38BDF8"
                roughness={0.32}
                metalness={0.4}
              />
            </mesh>
            <mesh position={[0, 1.12, side < 0 ? 0.54 : -0.54]}>
              <boxGeometry args={[0.26, 0.52, 0.08]} />
              <meshBasicMaterial color="#7DD3FC" />
            </mesh>
          </group>
        ))}

      {/* ============================================================
          ALA LESTE · ESTUFA ORBITAL, O₂/ÁGUA E BANCADAS DE LAB
         ============================================================ */}
      <mesh position={[29.66, 4.18, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.6, 0.88]} />
        <meshBasicMaterial map={signs.leste} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={`east-greenhouse-${side}`}>
          {/* Tubulação de água/O₂ em ciano */}
          <mesh
            position={[20.4, 3.85, side * 7.12]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.09, 0.09, 17.5, 10]} />
            <meshToonMaterial color="#7DD3FC" gradientMap={g} />
          </mesh>
          {/* Módulos de estufa orbital encostados nas paredes */}
          {!liteMode &&
            ([14.5, 20.5, 26.2] as const).map((px, i) => (
              <group key={px} position={[px, 0, side * 6.92]}>
                <mesh position={[0, 0.45, 0]}>
                  <boxGeometry args={[1.6, 0.9, 0.72]} />
                  <meshToonMaterial color="#1E1B4B" gradientMap={g} />
                </mesh>
                {i % 2 === 0 ? (
                  <>
                    <mesh position={[-0.36, 1.02, 0]}>
                      <sphereGeometry args={[0.24, 10, 10]} />
                      <meshToonMaterial color="#4ADE80" gradientMap={g} />
                    </mesh>
                    <mesh position={[0.32, 1.08, 0]}>
                      <sphereGeometry args={[0.28, 10, 10]} />
                      <meshToonMaterial color="#4ADE80" gradientMap={g} />
                    </mesh>
                    {/* Barra de luz de cultivo orbital (grow-light) */}
                    <mesh position={[0, 1.56, 0]}>
                      <boxGeometry args={[1.38, 0.06, 0.22]} />
                      <meshBasicMaterial color="#C4B5FD" />
                    </mesh>
                    <mesh position={[0, 1.08, 0]}>
                      <cylinderGeometry args={[0.72, 0.72, 0.56, 12]} />
                      <meshBasicMaterial
                        color="#7DD3FC"
                        transparent
                        opacity={0.18}
                        depthWrite={false}
                      />
                    </mesh>
                  </>
                ) : (
                  <mesh position={[0, 1.05, 0]}>
                    <boxGeometry args={[0.92, 0.34, 0.52]} />
                    <meshToonMaterial color="#FFB830" gradientMap={g} />
                  </mesh>
                )}
              </group>
            ))}
        </group>
      ))}

      {/* ============================================================
          ALA OESTE · HANGAR NASA 3D: PONTE ROLANTE E CARGA
         ============================================================ */}
      <mesh position={[-29.66, 4.18, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.6, 0.88]} />
        <meshBasicMaterial map={signs.oeste} />
      </mesh>
      {/* Vigas da ponte rolante suspensa no teto */}
      {([-16.5, -24.5] as const).map((px) => (
        <group key={`gantry-${px}`} position={[px, 4.25, 0]}>
          <mesh>
            <boxGeometry args={[0.42, 0.32, 14.4]} />
            <meshToonMaterial color="#2A3F68" gradientMap={g} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[0.48, 0.08, 14.4]} />
            <meshToonMaterial color="#FF7A4D" gradientMap={g} />
          </mesh>
        </group>
      ))}
      {/* Caixas de carga de missão e armários nas laterais */}
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group key={`west-cargo-${side}`}>
            {([-14.5, -21.0, -26.8] as const).map((px, idx) => (
              <group key={px} position={[px, 0, side * 6.55]}>
                <mesh position={[0, 0.42, 0]}>
                  <boxGeometry args={[1.15, 0.84, 0.72]} />
                  <meshToonMaterial
                    color={idx === 1 ? "#FFB830" : "#2A3F68"}
                    gradientMap={g}
                  />
                </mesh>
                <mesh position={[0, 0.88, 0]}>
                  <boxGeometry args={[1.2, 0.1, 0.76]} />
                  <meshToonMaterial color="#FF7A4D" gradientMap={g} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      {/* Marcação discreta de baia de carga no piso do hangar */}
      <mesh position={[-20.8, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.58, 32]} />
        <meshBasicMaterial color="#FF7A4D" transparent opacity={0.42} />
      </mesh>
      {/* Carro e gancho da ponte rolante no Hangar Oeste */}
      {!liteMode && (
        <group
          position={[-20.5, 4.02, -1.8]}
          userData={{
            cosmosInspector: {
              id: "prop:hangar-hoist",
              name: "Guincho da Ponte Rolante",
              sourceFile: "components/game/ShipWingArchitectureScene.tsx",
              purpose:
                "Sistema de içamento de carga e maquetes de missões no Hangar NASA 3D",
              animated: false,
            },
          }}
        >
          <mesh>
            <boxGeometry args={[1.1, 0.28, 0.75]} />
            <meshStandardMaterial
              color="#FFB830"
              roughness={0.35}
              metalness={0.4}
            />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.92, 8]} />
            <meshStandardMaterial
              color="#94A3B8"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, -1.06, 0]}>
            <boxGeometry args={[0.38, 0.16, 0.24]} />
            <meshStandardMaterial color="#FF7A4D" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* ============================================================
          ALA SUL · OBSERVATÓRIO & QUIZ: ESTANTES DE ARQUIVO
         ============================================================ */}
      <mesh position={[0, 4.18, 27.88]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.6, 0.88]} />
        <meshBasicMaterial map={signs.sul} />
      </mesh>
      {!liteMode &&
        ([-1, 1] as const).map((side) => (
          <group key={`south-archive-${side}`}>
            {([15.2, 20.6, 25.4] as const).map((pz) => (
              <group key={pz} position={[side * 7.05, 0, pz]}>
                <mesh position={[0, 1.15, 0]}>
                  <boxGeometry args={[0.48, 2.3, 1.65]} />
                  <meshToonMaterial color="#1E1B4B" gradientMap={g} />
                </mesh>
                {/* Fileiras de fitas de dados / livros espaciais */}
                {([0.6, 1.15, 1.7] as const).map((py, rIdx) => (
                  <mesh
                    key={py}
                    position={[-side * 0.25, py, 0]}
                    rotation={[0, 0, 0]}
                  >
                    <boxGeometry args={[0.06, 0.18, 1.32]} />
                    <meshBasicMaterial
                      color={
                        rIdx === 0
                          ? "#7DD3FC"
                          : rIdx === 1
                            ? "#FFB830"
                            : "#FF7A4D"
                      }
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
