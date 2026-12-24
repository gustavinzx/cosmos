import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeHeadLookYaw,
  createInitialAstronautFsm,
  detectFloorMaterialAt,
  stepAstronautFsm,
  type AstronautFsmInput,
} from "./astronaut-fsm.ts";

function makeInput(
  overrides: Partial<AstronautFsmInput> = {}
): AstronautFsmInput {
  return {
    speed: 0,
    vy: 0,
    isGrounded: true,
    isJetpacking: false,
    isSprinting: false,
    zeroG: false,
    nowMs: 1000,
    interactUntilMs: 0,
    celebrateUntilMs: 0,
    emote: null,
    emoteUntilMs: 0,
    ...overrides,
  };
}

describe("Máquina de Estados do Astronauta (Estágio S2)", () => {
  it("transita corretamente entre todos os 11 estados previstos", () => {
    const fsm = createInitialAstronautFsm();
    assert.equal(stepAstronautFsm(fsm, makeInput(), 0.016).state, "idle");
    assert.equal(
      stepAstronautFsm(fsm, makeInput({ speed: 4 }), 0.016).state,
      "walk"
    );
    assert.equal(
      stepAstronautFsm(fsm, makeInput({ speed: 11, isSprinting: true }), 0.016)
        .state,
      "run"
    );
    assert.equal(
      stepAstronautFsm(fsm, makeInput({ isGrounded: false, vy: 5 }), 0.016)
        .state,
      "jump"
    );
    assert.equal(
      stepAstronautFsm(fsm, makeInput({ isGrounded: false, vy: -3.2 }), 0.016)
        .state,
      "fall"
    );
    const landed = stepAstronautFsm(
      fsm,
      makeInput({ isGrounded: true, vy: 0 }),
      0.016
    );
    assert.equal(landed.state, "land");
    assert.ok(landed.squashY <= 1 && landed.squashXZ >= 1);

    // Após expirar landTimer, testa jetpack, zero-g-float, interact, wave e celebrate
    for (let i = 0; i < 15; i += 1) {
      stepAstronautFsm(fsm, makeInput(), 0.02);
    }
    assert.equal(
      stepAstronautFsm(
        fsm,
        makeInput({ isGrounded: false, isJetpacking: true, vy: 3 }),
        0.016
      ).state,
      "jetpack"
    );
    assert.equal(
      stepAstronautFsm(
        fsm,
        makeInput({ isGrounded: false, zeroG: true, vy: 0.2 }),
        0.016
      ).state,
      "zero-g-float"
    );
    assert.equal(
      stepAstronautFsm(
        fsm,
        makeInput({ nowMs: 1000, interactUntilMs: 1600 }),
        0.016
      ).state,
      "interact"
    );
    assert.equal(
      stepAstronautFsm(
        fsm,
        makeInput({ nowMs: 1000, emote: "wave", emoteUntilMs: 2000 }),
        0.016
      ).state,
      "wave"
    );
    assert.equal(
      stepAstronautFsm(
        fsm,
        makeInput({ nowMs: 1000, celebrateUntilMs: 2500 }),
        0.016
      ).state,
      "celebrate"
    );
  });

  it("evita deslizamento de pés: speed 0 não avança passada nem dispara passo", () => {
    const fsm = createInitialAstronautFsm();
    const still = stepAstronautFsm(fsm, makeInput({ speed: 0 }), 0.05);
    assert.equal(still.stridePhase, 0);
    assert.equal(still.stepTriggered, false);

    let steps = 0;
    for (let i = 0; i < 40; i += 1) {
      const out = stepAstronautFsm(fsm, makeInput({ speed: 6.5 }), 0.02);
      if (out.stepTriggered) steps += 1;
    }
    assert.ok(steps >= 4, `esperava >= 4 passos, obteve ${steps}`);
  });

  it("limita o olhar da cabeça ao alvo dentro de [-maxRad, +maxRad]", () => {
    const right = computeHeadLookYaw(0, 0, 0, [5, 0], 0.58);
    assert.equal(right, -0.58);
    const left = computeHeadLookYaw(0, 0, 0, [-5, 0], 0.58);
    assert.equal(left, 0.58);
    const ahead = computeHeadLookYaw(0, 0, 0, [0, -5], 0.58);
    assert.ok(Math.abs(ahead) < 0.01);
    assert.equal(computeHeadLookYaw(0, 0, 0, null, 0.58), 0);
  });

  it("detecta o material de piso correto em cada ala e superfície", () => {
    assert.equal(detectFloorMaterialAt(0, 0, "surface"), "planet-regolith");
    assert.equal(detectFloorMaterialAt(18, 0, "hall"), "greenhouse-grate");
    assert.equal(detectFloorMaterialAt(-18, 0, "hall"), "hangar-steel");
    assert.equal(detectFloorMaterialAt(3.8, 0, "hall"), "plaza-ring");
    assert.equal(detectFloorMaterialAt(0, 0, "hall"), "deck-metal");
  });
});
