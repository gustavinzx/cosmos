import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyPlanet,
  hashPlanetNameToSeed,
  isMassEstimated,
  isPlanetTidallyLocked,
  type ClassifyPlanetInput,
} from "./classify-planet.ts";

function makePlanet(
  overrides: Partial<ClassifyPlanetInput> & {
    name: string;
    radiusEarth: number;
    equilibriumTempK: number;
  }
): ClassifyPlanetInput {
  return {
    orbitalPeriodDays: 120,
    semiMajorAxisAu: 0.5,
    starTempK: 5700,
    starSpectralType: "G2V",
    massProvenance: "Mass",
    ...overrides,
  };
}

describe("hashPlanetNameToSeed (determinismo)", () => {
  it("retorna sempre a mesma semente para o mesmo nome", () => {
    const first = hashPlanetNameToSeed("TRAPPIST-1 e");
    const second = hashPlanetNameToSeed("TRAPPIST-1 e");
    const trimmed = hashPlanetNameToSeed("  trappist-1 e  ");
    assert.equal(first, second);
    assert.equal(first, trimmed);
    assert.ok(first >= 0 && first < 100);
  });

  it("gera sementes distintas para planetas diferentes do mesmo sistema", () => {
    const e = hashPlanetNameToSeed("TRAPPIST-1 e");
    const f = hashPlanetNameToSeed("TRAPPIST-1 f");
    const g = hashPlanetNameToSeed("TRAPPIST-1 g");
    assert.notEqual(e, f);
    assert.notEqual(f, g);
    assert.notEqual(e, g);
  });
});

describe("classifyPlanet (9 classes mínimas)", () => {
  it("classifica rochoso frio / gelado (TRAPPIST-1 h)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "TRAPPIST-1 h",
        radiusEarth: 0.76,
        equilibriumTempK: 172,
        orbitalPeriodDays: 18.77,
        semiMajorAxisAu: 0.0619,
        starTempK: 2566,
      })
    );
    assert.equal(result.classId, "rochoso-gelado");
    assert.equal(result.shaderMode, 0);
    assert.equal(result.isTidallyLocked, true);
  });

  it("classifica rochoso temperado (TRAPPIST-1 e)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "TRAPPIST-1 e",
        radiusEarth: 0.92,
        equilibriumTempK: 250,
        orbitalPeriodDays: 6.1,
        semiMajorAxisAu: 0.0292,
        starTempK: 2566,
      })
    );
    assert.equal(result.classId, "rochoso-temperado");
    assert.equal(result.shaderMode, 1);
    assert.equal(result.isTidallyLocked, true);
    assert.equal(result.hasPolarCaps, true);
  });

  it("classifica rochoso quente / lava (55 Cnc e)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "55 Cnc e",
        radiusEarth: 1.88,
        equilibriumTempK: 1958,
        orbitalPeriodDays: 0.74,
        semiMajorAxisAu: 0.0154,
        starTempK: 5172,
      })
    );
    assert.equal(result.classId, "rochoso-lava");
    assert.equal(result.shaderMode, 2);
    assert.ok(result.emissiveStrength > 0.5);
  });

  it("classifica super-Terra (Kepler-452 b)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "Kepler-452 b",
        radiusEarth: 1.63,
        equilibriumTempK: 265,
        orbitalPeriodDays: 384.84,
        semiMajorAxisAu: 1.046,
        starTempK: 5757,
        massProvenance: "M-R relationship",
      })
    );
    assert.equal(result.classId, "super-terra");
    assert.equal(result.shaderMode, 3);
    assert.equal(result.isTidallyLocked, false);
    assert.equal(result.massIsEstimated, true);
  });

  it("classifica sub-Netuno / mini-Netuno (K2-18 b)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "K2-18 b",
        radiusEarth: 2.37,
        equilibriumTempK: 284,
        orbitalPeriodDays: 32.94,
        semiMajorAxisAu: 0.1429,
        starTempK: 3457,
      })
    );
    assert.equal(result.classId, "sub-netuno");
    assert.equal(result.shaderMode, 4);
    assert.equal(result.isTidallyLocked, true);
  });

  it("classifica gigante de gelo (HD 192310 c)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "HD 192310 c",
        radiusEarth: 5.25,
        equilibriumTempK: 185,
        orbitalPeriodDays: 525.8,
        semiMajorAxisAu: 1.18,
        starTempK: 5166,
      })
    );
    assert.equal(result.classId, "gigante-de-gelo");
    assert.equal(result.shaderMode, 5);
    assert.equal(result.isTidallyLocked, false);
  });

  it("classifica gigante gasoso frio (Kepler-16 b)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "Kepler-16 b",
        radiusEarth: 8.45,
        equilibriumTempK: 206,
        orbitalPeriodDays: 228.78,
        semiMajorAxisAu: 0.7048,
        starTempK: 4450,
      })
    );
    assert.equal(result.classId, "gigante-gasoso-frio");
    assert.equal(result.shaderMode, 6);
    assert.equal(result.isTidallyLocked, false);
  });

  it("classifica júpiter quente (HD 189733 b)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "HD 189733 b",
        radiusEarth: 12.67,
        equilibriumTempK: 1209,
        orbitalPeriodDays: 2.22,
        semiMajorAxisAu: 0.0313,
        starTempK: 5052,
      })
    );
    assert.equal(result.classId, "jupiter-quente");
    assert.equal(result.shaderMode, 7);
    assert.equal(result.isTidallyLocked, true);
  });

  it("classifica júpiter ultraquente (WASP-12 b)", () => {
    const result = classifyPlanet(
      makePlanet({
        name: "WASP-12 b",
        radiusEarth: 22.03,
        equilibriumTempK: 2601,
        orbitalPeriodDays: 1.09,
        semiMajorAxisAu: 0.0234,
        starTempK: 6265,
      })
    );
    assert.equal(result.classId, "jupiter-ultraquente");
    assert.equal(result.shaderMode, 8);
    assert.ok(result.emissiveStrength > 0.5);
  });
});

describe("rotação síncrona e proveniência de massa", () => {
  it("identifica corretamente rotação síncrona vs. rotação livre", () => {
    assert.equal(
      isPlanetTidallyLocked({
        orbitalPeriodDays: 4.2,
        semiMajorAxisAu: 0.05,
        starTempK: 5760,
      }),
      true
    );
    assert.equal(
      isPlanetTidallyLocked({
        orbitalPeriodDays: 384.8,
        semiMajorAxisAu: 1.046,
        starTempK: 5757,
      }),
      false
    );
  });

  it("distingue massa medida de massa inferida via pl_bmassprov", () => {
    assert.equal(isMassEstimated("Mass"), false);
    assert.equal(isMassEstimated("M-R relationship"), true);
    assert.equal(isMassEstimated("Msini"), true);
    assert.equal(isMassEstimated(null), true);
  });
});
