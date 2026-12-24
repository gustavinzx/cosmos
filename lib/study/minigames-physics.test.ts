import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createInitialLanderState,
  evaluateMarsLaunchWindow,
  evaluateRadioTuning,
  simulateGolfShot,
  SPACE_RADIO_SIGNALS,
  stepLunarLander,
} from "./minigames-physics.ts";

describe("Física dos Mini-Jogos Espaciais M5 (lib/study/minigames-physics)", () => {
  it("pouso lunar acelera para baixo sem empuxo e detecta pouso suave ou queda", () => {
    let s = createInitialLanderState();
    for (let i = 0; i < 400 && s.status === "flying"; i++) {
      s = stepLunarLander(s, false, 0.05);
    }
    assert.equal(s.status, "crashed");

    const soft = stepLunarLander(
      { altitudeM: 10, velocityYMs: -1.2, fuelPct: 50, status: "flying" },
      true,
      0.05
    );
    assert.equal(soft.status, "flying");
    assert.ok(soft.velocityYMs > -1.2);
    const touchdown = stepLunarLander(
      { altitudeM: 0.01, velocityYMs: -1.5, fuelPct: 50, status: "flying" },
      false,
      0.05
    );
    assert.equal(touchdown.status, "landed");
  });

  it("golfe lunar rende cerca de 6x mais alcance que na Terra", () => {
    const shot = simulateGolfShot(45, 70, 120);
    const ratio = shot.moonRangeM / shot.earthRangeM;
    assert.ok(ratio > 5.9 && ratio < 6.2);
    assert.ok(shot.points.length >= 10);
  });

  it("avalia corretamente a janela de Hohmann até Marte (~44°)", () => {
    assert.equal(evaluateMarsLaunchWindow(44).success, true);
    assert.equal(evaluateMarsLaunchWindow(40).success, true);
    assert.equal(evaluateMarsLaunchWindow(120).success, false);
  });

  it("sintoniza sinais espaciais com força percentual coerente", () => {
    const target = SPACE_RADIO_SIGNALS[0].freqMhz;
    assert.equal(evaluateRadioTuning(target, target).locked, true);
    assert.equal(evaluateRadioTuning(target, target).strengthPct, 100);
    assert.equal(evaluateRadioTuning(target + 10, target).locked, false);
  });
});
