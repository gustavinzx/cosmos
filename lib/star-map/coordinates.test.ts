import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  convertStarPosition,
  equatorialToCartesian,
  PARSEC_TO_LIGHT_YEARS,
} from "./coordinates.ts";

function assertClose(actual: number, expected: number, eps = 1e-6) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `Esperado ${expected}, obtido ${actual} (diferença ${Math.abs(actual - expected)})`
  );
}

describe("equatorialToCartesian (ICRS → cartesiano)", () => {
  it("posiciona RA=0°, Dec=0° sobre o eixo +X", () => {
    const p = equatorialToCartesian(0, 0, 10);
    assertClose(p.x, 10);
    assertClose(p.y, 0);
    assertClose(p.z, 0);
  });

  it("posiciona RA=90°, Dec=0° sobre o eixo +Y", () => {
    const p = equatorialToCartesian(90, 0, 10);
    assertClose(p.x, 0);
    assertClose(p.y, 10);
    assertClose(p.z, 0);
  });

  it("posiciona Dec=+90° no polo norte celeste (+Z) e Dec=-90° no polo sul (-Z)", () => {
    const north = equatorialToCartesian(123.4, 90, 25);
    assertClose(north.x, 0);
    assertClose(north.y, 0);
    assertClose(north.z, 25);

    const south = equatorialToCartesian(45, -90, 25);
    assertClose(south.x, 0);
    assertClose(south.y, 0);
    assertClose(south.z, -25);
  });

  it("preserva a distância euclidiana para Proxima Centauri (ICRS real)", () => {
    const pos = convertStarPosition({
      raDeg: 217.4289,
      decDeg: -62.6795,
      distanceParsecs: 1.3012,
    });
    const expectedLy = 1.3012 * PARSEC_TO_LIGHT_YEARS;
    const normIcrs = Math.hypot(pos.icrsLy.x, pos.icrsLy.y, pos.icrsLy.z);
    const normScene = Math.hypot(pos.sceneLy.x, pos.sceneLy.y, pos.sceneLy.z);

    assertClose(pos.distanceLightYears, expectedLy, 1e-4);
    assertClose(normIcrs, expectedLy, 1e-4);
    assertClose(normScene, expectedLy, 1e-4);
    // Declinação sul (-62,68°) implica Z negativo (e Y negativo na cena Three.js)
    assert.ok(pos.icrsLy.z < 0);
    assert.ok(pos.sceneLy.y < 0);
  });
});
