import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clampCorridorPosition,
  computeDoorTarget,
  computeSolarAlertLevel,
  CORRIDOR_BOUNDS,
  CUPOLA_BODIES,
  findActiveStation,
  formatCupolaTelemetry,
  getCupolaBodyById,
  getCupolaMoonMetadata,
  getStationById,
  getStationByRoute,
  SHIP_DOORS,
  SHIP_STATIONS,
  SIMPLE_MODE_LINKS,
} from "./ship-graph.ts";

test("SHIP_STATIONS contem todas as 10 estacoes alternando lados ate z=-71", () => {
  assert.equal(SHIP_STATIONS.length, 10);
  assert.equal(SHIP_STATIONS[0].id, "ponte");
  assert.equal(SHIP_STATIONS[9].id, "sobre");
  assert.equal(SHIP_STATIONS[9].stationPos.z, -71.0);
  assert.equal(SHIP_DOORS.length, 3);
  assert.equal(getStationById("missoes")?.route, "/universo/missoes");
  assert.equal(getStationByRoute("/quiz")?.id, "quiz");
  assert.ok(SIMPLE_MODE_LINKS.length >= 10);
});

test("clampCorridorPosition limita largura e bloqueia todas as 3 portas fechadas", () => {
  const closed = { eclusa: 0.1, "setor-profundo": 0.1, cupula: 0.1 };
  const blockedDoor1 = clampCorridorPosition(-1.0, 9.0, -2.1, closed, false);
  assert.equal(blockedDoor1.x, CORRIDOR_BOUNDS.maxX);
  assert.equal(blockedDoor1.blockedByDoorId, "eclusa");

  const blockedDoor2 = clampCorridorPosition(-34.0, 0, -35.1, closed, false);
  assert.equal(blockedDoor2.blockedByDoorId, "setor-profundo");
  assert.ok(blockedDoor2.z >= -35.0 + 0.54);

  const openDoors = { eclusa: 0.95, "setor-profundo": 0.95, cupula: 0.2 };
  const passed = clampCorridorPosition(-34.0, 0, -36.0, openDoors, false);
  assert.equal(passed.blockedByDoorId, null);
  assert.equal(passed.z, -36.0);
});

test("computeDoorTarget abre porta por proximidade e aceita abertura forcada", () => {
  const eclusa = SHIP_DOORS[0];
  assert.equal(computeDoorTarget(3.5, eclusa, false), 0);
  assert.equal(computeDoorTarget(-0.5, eclusa, false), 1);
  assert.equal(computeDoorTarget(4.0, eclusa, true), 1);
});

test("findActiveStation identifica todas as estacoes ao longo do corredor", () => {
  assert.equal(findActiveStation(0, 3.2)?.id, "ponte");
  assert.equal(findActiveStation(0.8, -6.0)?.id, "hoje");
  assert.equal(findActiveStation(-0.8, -30.5)?.id, "missoes");
  assert.equal(findActiveStation(-0.8, -62.5)?.id, "quiz");
  assert.equal(findActiveStation(0.8, -70.5)?.id, "sobre");
  assert.equal(findActiveStation(0, -11.0), null);
});

test("CUPOLA_BODIES le Sol + 8 planetas e Lua da base verificada lib/universe", () => {
  assert.deepEqual(
    CUPOLA_BODIES.map((b) => b.id),
    [
      "sol",
      "mercurio",
      "venus",
      "terra",
      "marte",
      "jupiter",
      "saturno",
      "urano",
      "netuno",
    ]
  );
  const terra = getCupolaBodyById("terra");
  assert.equal(terra.namePt, "Terra");
  assert.ok(terra.keyData.length >= 3);
  assert.ok(terra.facts.length >= 3);
  assert.ok(terra.facts[0].source.url.startsWith("https://"));
  assert.ok(formatCupolaTelemetry(terra).includes("8 min 19 s"));

  const lua = getCupolaMoonMetadata();
  assert.equal(lua.namePt, "Lua");
  assert.ok(lua.facts.length >= 3);
});

test("computeSolarAlertLevel diferencia regime calmo, M e tempestade/CME", () => {
  assert.equal(computeSolarAlertLevel("C2.1", 0).severity, "calm");
  assert.equal(computeSolarAlertLevel("M4.2", 0).severity, "elevated");
  assert.equal(computeSolarAlertLevel("X1.0", 0).severity, "storm");
  assert.equal(computeSolarAlertLevel("C1.0", 2).severity, "storm");
});
