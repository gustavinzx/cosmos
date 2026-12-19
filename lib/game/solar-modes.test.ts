import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampOrreryIsoDate,
  computeOrreryAnglesByBody,
  parseSolarModeParam,
} from "./solar-modes.ts";

describe("Motor único de Sistema Solar (lib/game/solar-modes.ts)", () => {
  it("normaliza parâmetros de modo com fallback seguro para foguete", () => {
    assert.equal(parseSolarModeParam("orbital"), "orbital");
    assert.equal(parseSolarModeParam("ORRERY"), "orrery");
    assert.equal(parseSolarModeParam("foguete"), "foguete");
    assert.equal(parseSolarModeParam("desconhecido"), "foguete");
    assert.equal(parseSolarModeParam(null), "foguete");
  });

  it("limita datas do Orrery ao intervalo JPL 1800–2050", () => {
    assert.equal(clampOrreryIsoDate("1750-05-01"), "1800-01-01");
    assert.equal(clampOrreryIsoDate("2120-08-10"), "2050-12-31");
    assert.equal(clampOrreryIsoDate("2026-12-19"), "2026-12-19");
    assert.equal(clampOrreryIsoDate("invalido"), "2026-01-01");
  });

  it("calcula ângulos heliocêntricos reais distintos para datas diferentes", () => {
    const d1 = computeOrreryAnglesByBody("2000-01-01");
    const d2 = computeOrreryAnglesByBody("2000-07-01");
    assert.ok(typeof d1.terra === "number" && Number.isFinite(d1.terra));
    assert.ok(typeof d2.terra === "number" && Number.isFinite(d2.terra));
    assert.ok(
      Math.abs((d1.terra ?? 0) - (d2.terra ?? 0)) > 2.5,
      "Terra deve avançar ~180° em 6 meses"
    );
    assert.ok(typeof d1.netuno === "number");
    assert.ok(typeof d1.saturno === "number");
  });
});
