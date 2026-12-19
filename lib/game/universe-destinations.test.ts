import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_COSMIC_DESTINATIONS,
  EXOPLANET_DESTINATIONS,
  GALAXY_DESTINATIONS,
  getCosmicDestinationById,
  SECTOR_JUMP_POINTS,
  SOLAR_DESTINATIONS,
} from "./universe-destinations.ts";

describe("Universe Flight Destinations (Sistema Solar + Exoplanetas + Galáxias)", () => {
  it("contém 27 destinos completos distribuídos nos 3 setores voadores (incluindo todas as 12 galáxias + Sagitário A*)", () => {
    assert.equal(SOLAR_DESTINATIONS.length, 9);
    assert.equal(EXOPLANET_DESTINATIONS.length, 5);
    assert.equal(GALAXY_DESTINATIONS.length, 13);
    assert.equal(ALL_COSMIC_DESTINATIONS.length, 27);
    assert.ok(SECTOR_JUMP_POINTS["sistema-solar"]);
    assert.ok(SECTOR_JUMP_POINTS.exoplanetas);
    assert.ok(SECTOR_JUMP_POINTS.galaxias);
    for (const gal of GALAXY_DESTINATIONS) {
      assert.equal(gal.canLandOnSurface, false);
      assert.equal(gal.isSimulatedTravel, true);
    }
  });

  it("permite pouso em todos os planetas e exoplanetas com gravidade real positiva e fontes verificadas", () => {
    for (const dest of ALL_COSMIC_DESTINATIONS) {
      assert.ok(dest.gravityRatio > 0, `Gravidade inválida em ${dest.id}`);
      assert.ok(dest.keyMetrics.length >= 4, `Faltam métricas em ${dest.id}`);
      assert.ok(
        dest.facts.length >= 2,
        `Faltam fatos verificados em ${dest.id}`
      );
      for (const fact of dest.facts) {
        assert.ok(
          fact.sourceUrl.startsWith("https://"),
          `URL inválida em ${dest.id}`
        );
      }
    }

    const mars = getCosmicDestinationById("marte");
    assert.equal(mars?.canLandOnSurface, true);
    assert.equal(mars?.gravityRatio, 0.38);

    const trappist = getCosmicDestinationById("trappist-1-e");
    assert.equal(trappist?.canLandOnSurface, true);

    const andromeda = getCosmicDestinationById("andromeda-m31");
    assert.equal(andromeda?.canLandOnSurface, false);
  });
});
