import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  classifyExoplanetHabitability,
  HABITABILITY_DIDACTIC_NOTICE,
} from "./habitability.ts";

describe("classifyExoplanetHabitability (critério didático)", () => {
  it("classifica um planeta semelhante à Terra (TRAPPIST-1 e) como possível candidato", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 0.92,
      equilibriumTempK: 251,
      massEarth: 0.69,
      starTempK: 2566,
    });

    assert.equal(result.verdict, "candidate");
    assert.equal(result.label, "Possível candidato a água líquida");
    assert.equal(result.reasons.length, 2);
    assert.equal(result.didacticNotice, HABITABILITY_DIDACTIC_NOTICE);
  });

  it("classifica um gigante gasoso temperado como improvável (sem superfície sólida)", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 9.5,
      equilibriumTempK: 260,
      massEarth: 280,
      starTempK: 5700,
    });

    assert.equal(result.verdict, "unlikely");
    assert.equal(result.label, "Improvável");
    assert.ok(result.reasons.some((r) => r.includes("gasoso")));
  });

  it("classifica um planeta rochoso escaldante (55 Cancri e) como improvável", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 1.87,
      equilibriumTempK: 1958,
      massEarth: 8.0,
      starTempK: 5196,
    });

    assert.equal(result.verdict, "unlikely");
    assert.ok(result.reasons.some((r) => r.includes("muito alta")));
  });

  it("classifica um planeta gelado extremo como improvável", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 1.1,
      equilibriumTempK: 95,
      massEarth: 1.3,
      starTempK: 4200,
    });

    assert.equal(result.verdict, "unlikely");
    assert.ok(result.reasons.some((r) => r.includes("muito baixa")));
  });

  it("classifica um mini-Netuno temperado (2,1 R⊕) como indeterminado", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 2.1,
      equilibriumTempK: 255,
      massEarth: 6.5,
      starTempK: 3500,
    });

    assert.equal(result.verdict, "indeterminate");
    assert.equal(result.label, "Indeterminado");
    assert.ok(result.reasons.some((r) => r.includes("transição")));
  });

  it("classifica um planeta rochoso na borda térmica (330 K) como indeterminado", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 1.2,
      equilibriumTempK: 330,
      massEarth: 1.8,
      starTempK: 5400,
    });

    assert.equal(result.verdict, "indeterminate");
    assert.ok(result.reasons.some((r) => r.includes("efeito estufa")));
  });

  it("classifica dados inválidos/zerados como indeterminado com aviso didático", () => {
    const result = classifyExoplanetHabitability({
      radiusEarth: 0,
      equilibriumTempK: 280,
      massEarth: null,
      starTempK: null,
    });

    assert.equal(result.verdict, "indeterminate");
    assert.equal(result.didacticNotice, HABITABILITY_DIDACTIC_NOTICE);
  });
});
