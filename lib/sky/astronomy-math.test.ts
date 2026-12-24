import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeMoonPhase,
  computeVisibleSky,
  dateToJulianDate,
  equatorialToHorizontal,
  greenwichMeanSiderealTimeDeg,
} from "./astronomy-math.ts";

describe("Matemática Astronômica Local (lib/sky/astronomy-math)", () => {
  it("calcula J2000 (JD 2451545.0) e GMST (~280.46°) corretamente", () => {
    const j2000 = new Date("2000-01-01T12:00:00Z");
    const jd = dateToJulianDate(j2000);
    assert.ok(Math.abs(jd - 2451545.0) < 1e-6);

    const gmst = greenwichMeanSiderealTimeDeg(jd);
    assert.ok(Math.abs(gmst - 280.4606) < 0.05);
  });

  it("posiciona um astro com RA=LST e Dec=Lat exatamente no zênite (~90°)", () => {
    const zenith = equatorialToHorizontal(120, -23.5, -23.5, 120);
    assert.ok(Math.abs(zenith.altitudeDeg - 90) < 0.01);
  });

  it("identifica Lua Nova de referência (~0% iluminação) e fase cheia", () => {
    const newMoon = computeMoonPhase(new Date("2000-01-06T18:14:00Z"));
    assert.ok(newMoon.illuminationPct <= 1);
    assert.equal(newMoon.phaseNamePt, "Lua Nova");

    const fullMoon = computeMoonPhase(
      new Date(Date.parse("2000-01-06T18:14:00Z") + 14.765 * 86400 * 1000)
    );
    assert.ok(fullMoon.illuminationPct >= 98);
    assert.equal(fullMoon.phaseNamePt, "Lua Cheia");
  });

  it("gera catálogo visível completo (Sol, Lua, 5 planetas e 16 estrelas) com ângulos válidos", () => {
    const sky = computeVisibleSky(
      new Date("2026-12-23T23:00:00Z"),
      -23.5505,
      -46.6333
    );
    assert.equal(sky.length, 23);
    for (const body of sky) {
      assert.ok(body.altitudeDeg >= -90 && body.altitudeDeg <= 90);
      assert.ok(body.azimuthDeg >= 0 && body.azimuthDeg < 360);
    }
  });
});
