import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampObservatoryPosition,
  computeWingDoorOpening,
  COSMIC_STARS,
  detectCurrentWing,
  EARTH_CUTAWAY_LAYERS,
  findNearestInteractable,
  OBSERVATORY_BOUNDS,
  OBSERVATORY_STATIONS,
  OBSERVATORY_TOYS,
  PLANET_WEIGHT_SAMPLES,
  WING_DOORS,
} from "./world-layout.ts";

describe("Cosmos Game Engine — Mapa em Cruz da Nave-Observatório", () => {
  it("contém 10 estações, 15 experimentos e easter eggs científicos, 4 portas e 10 estrelas colecionáveis", () => {
    assert.equal(OBSERVATORY_STATIONS.length, 10);
    assert.equal(OBSERVATORY_TOYS.length, 15);
    assert.equal(WING_DOORS.length, 4);
    assert.equal(COSMIC_STARS.length, 10);
    assert.equal(PLANET_WEIGHT_SAMPLES.length, 6);
    assert.equal(EARTH_CUTAWAY_LAYERS.length, 4);
  });

  it("permite caminhar livremente pela Praça Central e pelas 4 Alas e contém colisão suave", () => {
    assert.deepEqual(clampObservatoryPosition(0, 0), { x: 0, z: 0 });
    assert.deepEqual(clampObservatoryPosition(22, 0), { x: 22, z: 0 });
    assert.deepEqual(clampObservatoryPosition(-22, 0), { x: -22, z: 0 });
    assert.deepEqual(clampObservatoryPosition(0, -20), { x: 0, z: -20 });
    assert.deepEqual(clampObservatoryPosition(0, 20), { x: 0, z: 20 });

    const clamped = clampObservatoryPosition(50, 0);
    assert.equal(clamped.x, OBSERVATORY_BOUNDS.east.maxX);
    assert.equal(clamped.z, 0);
  });

  it("identifica a ala atual e abre a comporta correspondente por proximidade", () => {
    assert.equal(detectCurrentWing(0, 0), "central");
    assert.equal(detectCurrentWing(0, -15), "norte");
    assert.equal(detectCurrentWing(18, 0), "leste");
    assert.equal(detectCurrentWing(-18, 0), "oeste");
    assert.equal(detectCurrentWing(0, 18), "sul");

    const northDoor = WING_DOORS.find((d) => d.id === "door-norte")!;
    assert.equal(computeWingDoorOpening(northDoor, 0, -10.5), 1);
    assert.equal(computeWingDoorOpening(northDoor, 0, 0), 0);
  });

  it("detecta estação, experimento interativo ou Portal de Dobra mais próximo", () => {
    const warp = findNearestInteractable(0, -23.0);
    assert.equal(warp?.kind, "warp");

    const blackHole = findNearestInteractable(-4.4, 23.2);
    assert.equal(blackHole?.kind, "toy");
    if (blackHole?.kind === "toy") {
      assert.equal(blackHole.toy.id, "toy-blackhole");
    }

    const hangar = findNearestInteractable(-24.0, 0);
    assert.equal(hangar?.kind, "station");
    if (hangar?.kind === "station") {
      assert.equal(hangar.station.id, "missoes");
    }
  });
});
