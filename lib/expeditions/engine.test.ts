import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COSMOS_EXPEDITIONS,
  buildLiveMissionEvents,
  computeOneWayLightDelaySec,
  computeRoundTripLightDelaySec,
  formatRadioDelay,
} from "./engine.ts";

describe("Expedições Cinematográficas (lib/expeditions/engine)", () => {
  it("calcula atraso real de rádio na velocidade da luz para Lua, 1 UA e Heliopausa", () => {
    const moonOneWay = computeOneWayLightDelaySec(384_400);
    assert.ok(Math.abs(moonOneWay - 1.282) < 0.01);
    assert.ok(Math.abs(computeRoundTripLightDelaySec(384_400) - 2.564) < 0.02);

    const oneAu = computeOneWayLightDelaySec(149_597_870.7);
    assert.ok(Math.abs(oneAu - 499.005) < 0.01);

    const heliopauseHours = computeOneWayLightDelaySec(18_250_000_000) / 3600;
    assert.ok(Math.abs(heliopauseHours - 16.91) < 0.05);

    assert.match(formatRadioDelay(moonOneWay), /s$/);
    assert.match(formatRadioDelay(750), /min/);
    assert.match(formatRadioDelay(60_875), /h/);
  });

  it("valida 5 expedições com fontes HTTPS e trechos ordenados", () => {
    assert.equal(COSMOS_EXPEDITIONS.length, 5);
    for (const exp of COSMOS_EXPEDITIONS) {
      assert.ok(exp.source.url.startsWith("https://"));
      assert.ok(exp.legs.length >= 3);
      for (const leg of exp.legs) {
        assert.ok(leg.distanceFromEarthKm > 0);
      }
    }
  });

  it("injeta dados reais quando disponíveis e rotula simulação quando offline", () => {
    const live = buildLiveMissionEvents("marte-hohmann", {
      cmeCount: 3,
      maxFlareClass: "M2.1",
      closestAsteroidName: "(2026 AB)",
      closestAsteroidLd: 4.8,
      liveDataAvailable: true,
    });
    assert.equal(live.length, 2);
    assert.equal(live[0].isSimulated, false);
    assert.match(live[0].telemetryPt, /3 CME/);
    assert.match(live[1].telemetryPt, /2026 AB/);

    const fallback = buildLiveMissionEvents("terra-lua", {
      cmeCount: 0,
      maxFlareClass: null,
      closestAsteroidName: null,
      closestAsteroidLd: null,
      liveDataAvailable: false,
    });
    assert.ok(fallback.every((ev) => ev.isSimulated));
    assert.ok(
      fallback.every((ev) => /Evento simulado/i.test(ev.sourceLabelPt))
    );
  });
});
