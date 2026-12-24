import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampAndResolveObservatory,
  clampObservatoryCameraPosition,
  clampObservatoryPosition,
  computeWingDoorOpening,
  COSMIC_STARS,
  detectCurrentWing,
  EARTH_CUTAWAY_LAYERS,
  findNearestInteractable,
  getObservatoryCeilingHeight,
  OBSERVATORY_BOUNDS,
  OBSERVATORY_OBSTACLES,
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

  it("permite caminhar livremente pela Ponte Central, vestíbulos e 4 Alas com anteparas reais", () => {
    assert.deepEqual(clampObservatoryPosition(0, 0), { x: 0, z: 0 });
    assert.deepEqual(clampObservatoryPosition(0, -9.4), { x: 0, z: -9.4 });
    assert.deepEqual(clampObservatoryPosition(22, 0), { x: 22, z: 0 });
    assert.deepEqual(clampObservatoryPosition(-22, 0), { x: -22, z: 0 });
    assert.deepEqual(clampObservatoryPosition(0, -20), { x: 0, z: -20 });
    assert.deepEqual(clampObservatoryPosition(0, 20), { x: 0, z: 20 });

    // Lateral da antepara Norte (x=3.5, z=-9.4) deve ser bloqueada pela parede
    const bulkhead = clampObservatoryPosition(3.5, -9.4);
    assert.notDeepEqual(bulkhead, { x: 3.5, z: -9.4 });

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
    assert.equal(computeWingDoorOpening(northDoor, 0, -9.4), 1);
    assert.equal(computeWingDoorOpening(northDoor, 0, 0), 0);
  });

  it("detecta estação, experimento interativo ou Portal de Dobra mais próximo", () => {
    const warp = findNearestInteractable(0, -21.8);
    assert.equal(warp?.kind, "warp");

    const blackHole = findNearestInteractable(-4.2, 21.4);
    assert.equal(blackHole?.kind, "toy");
    if (blackHole?.kind === "toy") {
      assert.equal(blackHole.toy.id, "toy-blackhole");
    }

    const hangar = findNearestInteractable(-22.5, 0);
    assert.equal(hangar?.kind, "station");
    if (hangar?.kind === "station") {
      assert.equal(hangar.station.id, "missoes");
    }
  });

  it("alinha obstáculos com pedestais reais e mantém todos os spawns e experimentos nos bounds", () => {
    const centerObs = OBSERVATORY_OBSTACLES.find((o) => o.x === 0 && o.z === 0);
    assert.equal(centerObs, undefined);
    const ponteObs = OBSERVATORY_OBSTACLES.find(
      (o) => o.x === 0 && o.z === -1.2
    );
    assert.ok(ponteObs);

    for (const st of OBSERVATORY_STATIONS) {
      const [sx, sz] = st.spawnPos;
      assert.deepEqual(
        clampObservatoryPosition(sx, sz),
        { x: sx, z: sz },
        `spawn de ${st.id} (${sx},${sz}) fora dos bounds MK-II`
      );
      for (const obs of OBSERVATORY_OBSTACLES) {
        const dist = Math.hypot(sx - obs.x, sz - obs.z);
        assert.ok(
          dist > obs.radius + 0.48,
          `spawn de ${st.id} (${sx},${sz}) colide com obstáculo (${obs.x},${obs.z})`
        );
      }
    }

    for (const toy of OBSERVATORY_TOYS) {
      const [tx, tz] = toy.pos;
      assert.deepEqual(
        clampObservatoryPosition(tx, tz),
        { x: tx, z: tz },
        `experimento ${toy.id} (${tx},${tz}) fora dos bounds MK-II`
      );
    }
  });

  it("impede obstáculo perto da parede de empurrar jogador para fora e limita teto/câmera", () => {
    const safe = clampAndResolveObservatory(24.6, 0, 0.48);
    assert.deepEqual(clampObservatoryPosition(safe.x, safe.z), safe);

    assert.equal(getObservatoryCeilingHeight(0, 0), 5.4);
    assert.equal(getObservatoryCeilingHeight(-20, 0), 4.2);
    assert.equal(getObservatoryCeilingHeight(18, 0), 3.2);

    const camWing = clampObservatoryCameraPosition(35, 10, 0, 24, 0);
    assert.ok(camWing.x <= OBSERVATORY_BOUNDS.east.maxX);
    assert.ok(camWing.y <= 4.0);

    const camHangar = clampObservatoryCameraPosition(-20, 10, 0, -20, 0);
    assert.ok(camHangar.y <= 4.9);

    const camCenter = clampObservatoryCameraPosition(0, 12, 0, 0, 0);
    assert.ok(camCenter.y <= 5.6);
  });
});
