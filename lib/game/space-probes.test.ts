import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeProbeWorldPosition,
  formatProbeLightTime,
  NASA_SPACE_PROBES,
} from "./space-probes.ts";

describe("Sondas reais da NASA (lib/game/space-probes)", () => {
  it("contém as 5 sondas com URLs HTTPS oficiais e distâncias positivas", () => {
    assert.equal(NASA_SPACE_PROBES.length, 5);
    for (const p of NASA_SPACE_PROBES) {
      assert.ok(p.distanceAu > 0);
      assert.ok(p.speedKmS > 0);
      assert.ok(p.sourceUrl.startsWith("https://"));
    }
  });

  it("formata tempo-luz em segundos, minutos e horas", () => {
    assert.match(formatProbeLightTime(0.1), /s de luz/);
    assert.match(formatProbeLightTime(1), /8,3 min de luz/);
    assert.match(formatProbeLightTime(165), /h \d{2} min de luz/);
  });

  it("calcula posições 3D finitas tanto em escala visual quanto em escala real", () => {
    for (const p of NASA_SPACE_PROBES) {
      const vis = computeProbeWorldPosition(p, false);
      const real = computeProbeWorldPosition(p, true);
      assert.ok(vis.every(Number.isFinite));
      assert.ok(real.every(Number.isFinite));
      assert.ok(Math.hypot(real[0], real[2]) <= 118.01);
    }
  });
});
