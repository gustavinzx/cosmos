import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clampCorridorPosition,
  computeDoorTarget,
  computeSolarAlertLevel,
  CORRIDOR_BOUNDS,
  findActiveStation,
  getCupolaBodyById,
  N1_CUPOLA_BODIES,
  N1_DOORS,
} from "./vertical-slice.ts";

test("clampCorridorPosition limita largura lateral e bloqueia porta fechada", () => {
  const blocked = clampCorridorPosition(
    -1.0,
    9.0,
    -2.1,
    { eclusa: 0.1, cupula: 0 },
    false
  );
  assert.equal(blocked.x, CORRIDOR_BOUNDS.maxX);
  assert.equal(blocked.blockedByDoorId, "eclusa");
  assert.ok(blocked.z >= -2.0 + 0.54);

  const passed = clampCorridorPosition(
    -1.0,
    0,
    -2.2,
    { eclusa: 0.92, cupula: 0 },
    false
  );
  assert.equal(passed.blockedByDoorId, null);
  assert.equal(passed.z, -2.2);
});

test("computeDoorTarget abre porta por proximidade e aceita abertura forcada", () => {
  const eclusa = N1_DOORS[0];
  assert.equal(computeDoorTarget(3.0, eclusa, false), 0);
  assert.equal(computeDoorTarget(-0.5, eclusa, false), 1);
  assert.equal(computeDoorTarget(4.0, eclusa, true), 1);
});

test("findActiveStation identifica Estacao Hoje perto de z = -7", () => {
  const nearHoje = findActiveStation(0.8, -6.0);
  assert.equal(nearHoje?.id, "hoje");

  const nearPonte = findActiveStation(0, 3.2);
  assert.equal(nearPonte?.id, "ponte");

  const hallwayGap = findActiveStation(0, -11.8);
  assert.equal(hallwayGap, null);
});

test("N1_CUPOLA_BODIES le Sol, Terra, Marte e Saturno da base verificada lib/universe", () => {
  assert.deepEqual(
    N1_CUPOLA_BODIES.map((b) => b.id),
    ["sol", "terra", "marte", "saturno"]
  );
  const terra = getCupolaBodyById("terra");
  assert.equal(terra.namePt, "Terra");
  assert.ok(terra.keyData.length >= 3);
  assert.ok(terra.facts.length >= 3);
  assert.ok(terra.facts[0].source.url.startsWith("https://"));
});

test("computeSolarAlertLevel diferencia regime calmo, M e tempestade/CME", () => {
  assert.equal(computeSolarAlertLevel("C2.1", 0).severity, "calm");
  assert.equal(computeSolarAlertLevel("M4.2", 0).severity, "elevated");
  assert.equal(computeSolarAlertLevel("X1.0", 0).severity, "storm");
  assert.equal(computeSolarAlertLevel("C1.0", 2).severity, "storm");
});
