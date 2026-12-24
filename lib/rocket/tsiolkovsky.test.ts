import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  G0_M_S2,
  ROCKET_ENGINES,
  ROCKET_PRESETS,
  simulateRocketDesign,
} from "./tsiolkovsky.ts";

describe("Equação de Tsiolkovsky (lib/rocket/tsiolkovsky)", () => {
  it("valida cálculo exato Δv = Isp · g0 · ln(m0 / mf) em estágio único", () => {
    const res = simulateRocketDesign(
      {
        namePt: "Teste",
        payloadTons: 10,
        stages: [
          {
            id: "s1",
            engineId: "rs-25",
            engineCount: 1,
            propellantTons: 100,
            dryMassTons: 10,
          },
        ],
      },
      "leo"
    );
    const expected = 452 * G0_M_S2 * Math.log(120 / 20);
    assert.ok(Math.abs(res.totalDeltaVMs - expected) < 0.01);
    assert.equal(res.canLiftoff, true);
  });

  it("bloqueia decolagem com TWR <= 1.05 (ex.: motor iônico no 1º estágio)", () => {
    const res = simulateRocketDesign(
      {
        namePt: "Iônico no solo",
        payloadTons: 1,
        stages: [
          {
            id: "s1",
            engineId: "ion-nstar",
            engineCount: 1,
            propellantTons: 2,
            dryMassTons: 1,
          },
        ],
      },
      "suborbital"
    );
    assert.equal(res.canLiftoff, false);
    assert.equal(res.missionAchieved, false);
    assert.match(res.diagnosisPt, /TWR/);
  });

  it("comprova vantagem de 2 estágios sobre 1 estágio com mesma massa total", () => {
    const single = simulateRocketDesign(
      {
        namePt: "1 estágio",
        payloadTons: 10,
        stages: [
          {
            id: "s1",
            engineId: "merlin-1d",
            engineCount: 5,
            propellantTons: 200,
            dryMassTons: 20,
          },
        ],
      },
      "leo"
    );
    const twoStage = simulateRocketDesign(
      {
        namePt: "2 estágios",
        payloadTons: 10,
        stages: [
          {
            id: "s1",
            engineId: "merlin-1d",
            engineCount: 5,
            propellantTons: 140,
            dryMassTons: 14,
          },
          {
            id: "s2",
            engineId: "merlin-1d",
            engineCount: 1,
            propellantTons: 60,
            dryMassTons: 6,
          },
        ],
      },
      "leo"
    );
    assert.ok(twoStage.totalDeltaVMs > single.totalDeltaVMs);
  });

  it("aprova os presets oficiais em suas missões e mantém fontes HTTPS", () => {
    for (const preset of ROCKET_PRESETS) {
      const res = simulateRocketDesign(preset.design, preset.missionId);
      assert.equal(res.canLiftoff, true, `${preset.id} deveria decolar`);
      assert.equal(
        res.missionAchieved,
        true,
        `${preset.id} deveria atingir ${preset.missionId} (Δv=${Math.round(res.totalDeltaVMs)})`
      );
    }
    for (const engine of ROCKET_ENGINES) {
      assert.ok(engine.source.url.startsWith("https://"));
    }
  });
});
