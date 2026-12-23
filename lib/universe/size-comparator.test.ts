import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COSMIC_SIZE_BODIES,
  compareCosmicSizes,
  computeLogScalePercent,
  formatDiameterMetric,
  formatLightCrossingTime,
} from "./size-comparator.ts";

describe("Comparador de Tamanhos Cósmicos (lib/universe/size-comparator)", () => {
  it("mantém os 12 corpos ordenados por diâmetro crescente e com fontes HTTPS", () => {
    assert.equal(COSMIC_SIZE_BODIES.length, 12);
    for (let i = 0; i < COSMIC_SIZE_BODIES.length; i += 1) {
      const body = COSMIC_SIZE_BODIES[i];
      assert.ok(body.source.url.startsWith("https://"));
      if (i > 0) {
        assert.ok(
          body.diameterKm > COSMIC_SIZE_BODIES[i - 1].diameterKm,
          `${body.id} deveria ser maior que ${COSMIC_SIZE_BODIES[i - 1].id}`
        );
      }
    }
  });

  it("calcula razões físicas corretas para Terra × Sol e Sol × VY Canis Majoris", () => {
    const earthSun = compareCosmicSizes("terra", "sol", 128);
    assert.equal(earthSun.larger.id, "sol");
    assert.ok(Math.abs(earthSun.diameterRatio - 109.3) < 0.2);
    assert.ok(Math.abs(earthSun.lightCrossingSecA - 0.0425) < 0.002);
    assert.ok(Math.abs(earthSun.lightCrossingSecB - 4.646) < 0.01);
    assert.equal(earthSun.isSubPixelClamped, true);

    const sunVy = compareCosmicSizes("sol", "vy-canis-majoris", 128);
    assert.ok(Math.abs(sunVy.diameterRatio - 1418) < 20);
    assert.equal(sunVy.larger.status, "estimado");
    assert.equal(sunVy.isSubPixelClamped, true);
  });

  it("mantém corpos comparáveis sem clamping sub-pixel e formata métricas", () => {
    const earthJupiter = compareCosmicSizes("terra", "jupiter", 128);
    assert.equal(earthJupiter.isSubPixelClamped, false);
    assert.ok(earthJupiter.radiusAPx > 10);

    const extreme = compareCosmicSizes("onibus-escolar", "sol", 128);
    assert.equal(extreme.isSubPixelClamped, true);
    assert.ok(extreme.rawSmallerRadiusPx < 0.01);

    assert.equal(formatDiameterMetric(0.012), "12 m");
    assert.match(formatLightCrossingTime(0.0425), /ms$/);
    assert.equal(computeLogScalePercent(COSMIC_SIZE_BODIES[0].diameterKm), 0);
    assert.equal(
      computeLogScalePercent(
        COSMIC_SIZE_BODIES[COSMIC_SIZE_BODIES.length - 1].diameterKm
      ),
      100
    );
  });
});
