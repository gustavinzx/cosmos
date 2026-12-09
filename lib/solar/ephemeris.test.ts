import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AU_IN_KM,
  LIGHT_SECONDS_PER_AU,
  computeLightTimeSeconds,
  computePlanetHeliocentricPosition,
  computePlanetOrbitPathAu,
  dateToJulianDate,
  formatLightTimePt,
  isWithinJplValidRange,
  solveKeplerEquation,
} from "./ephemeris.ts";

describe("Efemérides planetárias aproximadas (NASA/JPL Tabela 1)", () => {
  it("converte J2000.0 (2000-01-01T12:00:00Z) exatamente para JD 2451545.0", () => {
    const j2000 = new Date("2000-01-01T12:00:00.000Z");
    assert.equal(dateToJulianDate(j2000), 2451545.0);
  });

  it("valida corretamente o intervalo de validade da Tabela 1 (1800–2050)", () => {
    assert.equal(isWithinJplValidRange(new Date("1800-01-01T00:00:00Z")), true);
    assert.equal(isWithinJplValidRange(new Date("2026-06-15T00:00:00Z")), true);
    assert.equal(isWithinJplValidRange(new Date("2050-12-31T23:59:59Z")), true);
    assert.equal(
      isWithinJplValidRange(new Date("1799-12-31T00:00:00Z")),
      false
    );
    assert.equal(
      isWithinJplValidRange(new Date("2051-01-01T00:00:00Z")),
      false
    );
  });

  it("resolve a Equação de Kepler com resíduo inferior a 1e-6 radiano", () => {
    const e = 0.20563593; // Excentricidade de Mercúrio
    const mDeg = 47.5;
    const eRad = solveKeplerEquation(mDeg, e);
    const reconstructedM = (eRad - e * Math.sin(eRad)) * (180 / Math.PI);
    assert.ok(Math.abs(reconstructedM - mDeg) < 1e-5);
  });

  it("posiciona a Terra (EM Bary) próxima ao periélio em 3 de janeiro (~0,983 UA) e ao afélio em 4 de julho (~1,017 UA)", () => {
    const perihelion = computePlanetHeliocentricPosition(
      "terra",
      new Date("2025-01-03T12:00:00Z")
    );
    const aphelion = computePlanetHeliocentricPosition(
      "terra",
      new Date("2025-07-04T12:00:00Z")
    );

    assert.ok(
      perihelion.distanceAu > 0.982 && perihelion.distanceAu < 0.985,
      `Periélio esperado ~0.9833 UA, obtido ${perihelion.distanceAu}`
    );
    assert.ok(
      aphelion.distanceAu > 1.015 && aphelion.distanceAu < 1.018,
      `Afélio esperado ~1.0167 UA, obtido ${aphelion.distanceAu}`
    );
  });

  it("reproduz a longitude eclíptica de J2000 para a Terra (~100,46°) e distâncias heliocêntricas de todos os planetas", () => {
    const j2000 = new Date("2000-01-01T12:00:00Z");
    const earth = computePlanetHeliocentricPosition("terra", j2000);
    // Na época J2000, L0 ≈ 100,46° (próximo ao periélio em ~102,94°, então longitude verdadeira ≈ 100,4°)
    assert.ok(
      earth.longitudeDeg > 99.5 && earth.longitudeDeg < 101.5,
      `Longitude J2000 da Terra esperada ~100.4°, obtida ${earth.longitudeDeg}`
    );

    const expectedRanges = {
      mercurio: [0.3, 0.48],
      venus: [0.71, 0.74],
      terra: [0.98, 1.02],
      marte: [1.38, 1.67],
      jupiter: [4.95, 5.46],
      saturno: [9.0, 10.1],
      urano: [18.2, 20.1],
      netuno: [29.7, 30.4],
    } as const;

    for (const [planetId, [minAu, maxAu]] of Object.entries(expectedRanges)) {
      const pos = computePlanetHeliocentricPosition(
        planetId as keyof typeof expectedRanges,
        j2000
      );
      assert.ok(
        pos.distanceAu >= minAu && pos.distanceAu <= maxAu,
        `${planetId}: distância ${pos.distanceAu} UA fora da faixa [${minAu}, ${maxAu}]`
      );
    }
  });

  it("calcula o tempo-luz de 1 UA como ~499,0 s (8 min 19 s) com constantes IAU/SI", () => {
    assert.equal(AU_IN_KM, 149_597_870.7);
    assert.ok(Math.abs(LIGHT_SECONDS_PER_AU - 499.0047838) < 1e-4);
    assert.equal(formatLightTimePt(computeLightTimeSeconds(1.0)), "8 min 19 s");
  });

  it("gera elipse orbital fechada com pontos finitos", () => {
    const path = computePlanetOrbitPathAu(
      "marte",
      new Date("2026-01-01T00:00:00Z"),
      64
    );
    assert.equal(path.length, 65);
    const [firstX, firstY, firstZ] = path[0];
    const [lastX, lastY, lastZ] = path[path.length - 1];
    assert.ok(
      Math.hypot(firstX - lastX, firstY - lastY, firstZ - lastZ) < 1e-9
    );
  });
});
