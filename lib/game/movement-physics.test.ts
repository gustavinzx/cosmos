import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeFloorHeightAt,
  SANDBOX_DEFAULT_SURFACES,
  SANDBOX_SPAWN_POS,
  stepSandboxPlayer,
  type SandboxPhysicsInput,
  type SandboxPhysicsState,
} from "./movement-physics.ts";
import { getSceneInspectorMeta } from "./scene-inspector.ts";

const IDLE_INPUT: SandboxPhysicsInput = {
  moveX: 0,
  moveZ: 0,
  sprint: false,
  jump: false,
  descend: false,
};

const baseOpts = {
  surfaces: SANDBOX_DEFAULT_SURFACES,
  spawnPos: SANDBOX_SPAWN_POS,
};

function makeState(
  overrides: Partial<SandboxPhysicsState> = {}
): SandboxPhysicsState {
  return {
    x: 0,
    y: 0,
    z: 0,
    vy: 0,
    yaw: 0,
    isGrounded: true,
    zeroG: false,
    rescuedFromVoid: false,
    blockedByStep: false,
    lastSurfaceId: "main-deck",
    ...overrides,
  };
}

describe("Física da Sala de Testes de Movimento (Estágio S0)", () => {
  it("calcula corretamente a altura da rampa suave de 0 a 1,6 m", () => {
    const start = computeFloorHeightAt(6, 0, SANDBOX_DEFAULT_SURFACES);
    const mid = computeFloorHeightAt(9, 0, SANDBOX_DEFAULT_SURFACES);
    const top = computeFloorHeightAt(12, 0, SANDBOX_DEFAULT_SURFACES);
    assert.equal(start?.y, 0);
    assert.ok(mid && Math.abs(mid.y - 0.8) < 0.01);
    assert.equal(top?.y, 1.6);
  });

  it("sobe a rampa suave sem atravessar o piso e chega ao mezanino", () => {
    let state = makeState({ x: 5.2, z: 0 });
    for (let i = 0; i < 65; i += 1) {
      state = stepSandboxPlayer(
        state,
        { ...IDLE_INPUT, moveX: 1 },
        0.025,
        baseOpts
      );
    }
    assert.ok(state.x > 12, `esperava x > 12, veio ${state.x}`);
    assert.ok(
      Math.abs(state.y - 1.6) < 0.05,
      `esperava y ≈ 1.6, veio ${state.y}`
    );
    assert.equal(state.isGrounded, true);
    assert.equal(state.lastSurfaceId, "high-deck");
  });

  it("sobe degraus baixos escaláveis (0,35 m e 0,70 m <= 0,48 m/degrau) automaticamente", () => {
    let state = makeState({ x: -2.4, z: -4.6 });
    for (let i = 0; i < 8; i += 1) {
      state = stepSandboxPlayer(
        state,
        { ...IDLE_INPUT, moveZ: -1 },
        0.025,
        baseOpts
      );
    }
    assert.equal(state.blockedByStep, false);
    assert.ok(state.z < -5.2);
    assert.ok(
      Math.abs(state.y - 0.35) < 0.05,
      `esperava y ≈ 0.35 no degrau 1, veio ${state.y}`
    );

    for (let i = 0; i < 12; i += 1) {
      state = stepSandboxPlayer(
        state,
        { ...IDLE_INPUT, moveZ: -1 },
        0.025,
        baseOpts
      );
    }
    assert.ok(
      Math.abs(state.y - 0.7) < 0.05,
      `esperava y ≈ 0.70 no degrau 2, veio ${state.y}`
    );
  });

  it("bloqueia caminhada em degrau alto (1,20 m > 0,48 m)", () => {
    const state = stepSandboxPlayer(
      makeState({ x: 2.5, z: -4.9 }),
      { ...IDLE_INPUT, moveZ: -1 },
      0.04,
      baseOpts
    );
    assert.equal(state.blockedByStep, true);
    assert.ok(state.z >= -5.0);
  });

  it("aplica queda ao sair da borda e resgata do vazio abaixo de -2 m", () => {
    let state = makeState({ x: -7.5, z: 0, isGrounded: false });
    let rescued = false;
    for (let i = 0; i < 80; i += 1) {
      state = stepSandboxPlayer(state, IDLE_INPUT, 0.03, baseOpts);
      if (state.rescuedFromVoid) {
        rescued = true;
        break;
      }
    }
    assert.equal(rescued, true);
    assert.equal(state.x, 0);
    assert.equal(state.y, 0);
    assert.equal(state.z, 0);
    assert.equal(state.isGrounded, true);
  });

  it("permite subir e descer em Zero-G, respeita o teto e volta à gravidade normal", () => {
    let state = makeState({ zeroG: true });
    for (let i = 0; i < 60; i += 1) {
      state = stepSandboxPlayer(
        state,
        { ...IDLE_INPUT, jump: true },
        0.03,
        baseOpts
      );
    }
    assert.ok(state.y > 4.0 && state.y <= 5.5);

    const highY = state.y;
    for (let i = 0; i < 20; i += 1) {
      state = stepSandboxPlayer(
        state,
        { ...IDLE_INPUT, descend: true },
        0.03,
        baseOpts
      );
    }
    assert.ok(state.y < highY);

    state = { ...state, zeroG: false };
    for (let i = 0; i < 80; i += 1) {
      state = stepSandboxPlayer(state, IDLE_INPUT, 0.03, baseOpts);
    }
    assert.equal(state.y, 0);
    assert.equal(state.isGrounded, true);
  });

  it("recupera de valores NaN sem quebrar a simulação", () => {
    const recovered = stepSandboxPlayer(
      makeState({
        x: Number.NaN,
        y: Number.NaN,
        z: Number.NaN,
        vy: Number.NaN,
      }),
      IDLE_INPUT,
      0.016,
      baseOpts
    );
    assert.equal(Number.isFinite(recovered.x), true);
    assert.equal(Number.isFinite(recovered.y), true);
    assert.equal(Number.isFinite(recovered.z), true);
  });

  it("lê metadados do Inspetor de Cena subindo a hierarquia", () => {
    const root = {
      name: "PonteCentral",
      userData: {
        cosmosInspector: {
          id: "station:ponte",
          name: "Console da Ponte Central",
          sourceFile: "components/game/SpaceObservatoryWorldScene.tsx",
          purpose: "Terminal central e sonda Voyager",
          animated: true,
        },
      },
      parent: null,
    };
    const child = { name: "MeshFilho", userData: {}, parent: root };
    const meta = getSceneInspectorMeta(child);
    assert.equal(meta?.id, "station:ponte");
    assert.equal(meta?.animated, true);
  });
});
