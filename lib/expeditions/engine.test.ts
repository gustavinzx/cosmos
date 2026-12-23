import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  COSMOS_EXPEDITIONS,
  advanceFlightState,
  buildLiveMissionEvents,
  computeOneWayLightDelaySec,
  computeOverallExpeditionProgress,
  computeRoundTripLightDelaySec,
  formatRadioDelay,
  interpolateExpeditionDistanceKm,
} from "./engine.ts";
import { parseExpeditionProgress } from "./storage.ts";

describe("Expedições Cinematográficas 2.0 (lib/expeditions)", () => {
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

  it("valida 5 expedições com fontes HTTPS, duração de trecho e modelos NASA existentes", () => {
    assert.equal(COSMOS_EXPEDITIONS.length, 5);
    for (const exp of COSMOS_EXPEDITIONS) {
      assert.ok(exp.source.url.startsWith("https://"));
      assert.ok(exp.legs.length >= 3);
      const glbPath = path.join(
        process.cwd(),
        "public",
        exp.spacecraftModelPath.replace(/^\//, "")
      );
      assert.ok(fs.existsSync(glbPath), `GLB ausente: ${glbPath}`);
      for (const leg of exp.legs) {
        assert.ok(leg.distanceFromEarthKm > 0);
        assert.ok(leg.durationSec >= 20 && leg.durationSec <= 40);
        assert.ok(leg.cruiseSpeedKmS > 0);
        assert.ok(leg.checkpointFactPt.length > 20);
      }
    }
  });

  it("interpola distância, progresso geral e avança voo contínuo (checkpoint, troca e conclusão)", () => {
    const voyager = COSMOS_EXPEDITIONS.find(
      (e) => e.id === "heliopausa-voyager"
    )!;
    assert.equal(
      interpolateExpeditionDistanceKm(voyager, 2, 1),
      18_250_000_000
    );
    assert.equal(computeOverallExpeditionProgress(voyager, 0, 0), 0);
    assert.equal(computeOverallExpeditionProgress(voyager, 2, 1), 100);

    const midLeg = advanceFlightState(voyager, 0, 0.4, 4, 1);
    assert.equal(midLeg.legChanged, false);
    assert.equal(midLeg.checkpointReached, true);
    assert.equal(midLeg.completed, false);

    const nextLeg = advanceFlightState(voyager, 0, 0.9, 5, 2);
    assert.equal(nextLeg.legChanged, true);
    assert.equal(nextLeg.legIdx, 1);
    assert.equal(nextLeg.legProgress, 0);

    const done = advanceFlightState(voyager, 2, 0.95, 10, 4);
    assert.equal(done.completed, true);
    assert.equal(done.legProgress, 1);
  });

  it("valida persistência local com parseExpeditionProgress e descarta payloads corrompidos", () => {
    assert.equal(parseExpeditionProgress(null), null);
    assert.equal(parseExpeditionProgress("{broken"), null);
    assert.equal(
      parseExpeditionProgress(
        JSON.stringify({ version: 1, expeditionId: "terra-lua" })
      ),
      null
    );
    assert.equal(
      parseExpeditionProgress(
        JSON.stringify({ version: 2, expeditionId: "inexistente" })
      ),
      null
    );

    const valid = parseExpeditionProgress(
      JSON.stringify({
        version: 2,
        expeditionId: "marte-hohmann",
        legIdx: 99,
        legProgress: 1.7,
        completedIds: ["terra-lua", "invalida"],
        decisions: { "ev-solar-marte-hohmann": "shield-safe" },
        logbook: Array.from({ length: 25 }, (_, i) => ({
          id: `log-${i}`,
          atIso: "2026-12-23T20:00:00.000Z",
          textPt: `Marco ${i}`,
        })),
        updatedAt: "2026-12-23T20:00:00.000Z",
      })
    );

    assert.ok(valid);
    assert.equal(valid.legIdx, 2);
    assert.equal(valid.legProgress, 1);
    assert.deepEqual(valid.completedIds, ["terra-lua"]);
    assert.equal(valid.logbook.length, 20);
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
