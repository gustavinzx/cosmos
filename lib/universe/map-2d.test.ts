import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeMapExplorationProgress,
  filterMapNodes,
  mergeExoplanetHostStars,
  UNIVERSE_MAP_NODES,
} from "./map-2d-data.ts";
import {
  applyWheelZoomAtPoint,
  computeScaleBar,
  computeSimulatedJumpTelemetry,
  formatLightTravelTime,
  getScaleBandForLog,
  UNIVERSE_SCALE_BANDS,
  ZOOM_MAX_LOG,
  ZOOM_MIN_LOG,
} from "./map-2d-viewport.ts";

describe("Mapa do Universo 2D — viewport e zoom semântico (S3)", () => {
  it("cobre exatamente as 7 faixas semânticas em ordem crescente de escala", () => {
    assert.equal(UNIVERSE_SCALE_BANDS.length, 7);
    assert.equal(getScaleBandForLog(ZOOM_MIN_LOG).id, "sistema-solar");
    assert.equal(getScaleBandForLog(-0.35).id, "heliopausa-oort");
    assert.equal(getScaleBandForLog(1.75).id, "estrelas-proximas");
    assert.equal(getScaleBandForLog(4.55).id, "via-lactea");
    assert.equal(getScaleBandForLog(6.42).id, "grupo-local");
    assert.equal(getScaleBandForLog(7.45).id, "galaxias-famosas");
    assert.equal(getScaleBandForLog(ZOOM_MAX_LOG).id, "universo-observavel");
  });

  it("calcula barra de escala em anos-luz e unidade secundária no Sistema Solar", () => {
    const solar = computeScaleBar(-3.05, 900);
    assert.ok(solar.barWidthPx >= 48 && solar.barWidthPx <= 200);
    assert.ok(solar.lightYearsLabel.includes("al"));
    assert.ok(solar.secondaryUnitLabel !== null);

    const galaxies = computeScaleBar(7.45, 900);
    assert.ok(galaxies.lightYearsLabel.includes("M al"));
    assert.equal(galaxies.secondaryUnitLabel, null);
  });

  it("formata corretamente tempos de viagem da luz e telemetria simulada", () => {
    assert.equal(formatLightTravelTime(0), "0 s (origem)");
    assert.match(formatLightTravelTime(0.00001581), /min/);
    assert.equal(formatLightTravelTime(0.0000114), "6 min");
    assert.match(formatLightTravelTime(4.24), /4,24 anos/);
    assert.match(formatLightTravelTime(2_540_000), /milhões de anos/);

    const jump = computeSimulatedJumpTelemetry(0, 2_540_000);
    assert.ok(jump.simulatedDurationMs >= 900);
    assert.ok(jump.lightTimeLabel.includes("milhões"));
  });

  it("aplica zoom semântico com clamp entre mínimo e máximo", () => {
    const zoomedOut = applyWheelZoomAtPoint({
      currentZoomLog: ZOOM_MAX_LOG,
      deltaY: 120,
      panX: 10,
      panY: -5,
      pointerX: 450,
      pointerY: 270,
      width: 900,
      height: 540,
    });
    assert.equal(zoomedOut.nextZoomLog, ZOOM_MAX_LOG);
  });
});

describe("Mapa do Universo 2D — curadoria e rigor científico (S3)", () => {
  it("filtra marcadores sem acento e por faixa semântica", () => {
    const andromeda = filterMapNodes(UNIVERSE_MAP_NODES, "andromeda");
    assert.equal(andromeda.length, 1);
    assert.equal(andromeda[0].id, "andromeda");

    const localGroup = filterMapNodes(UNIVERSE_MAP_NODES, "", "grupo-local");
    assert.ok(localGroup.length >= 4);
    assert.ok(localGroup.every((n) => n.band === "grupo-local"));
  });

  it("não inventa planetas fora da Via Láctea e credita toda mídia real", () => {
    const extragalactic = UNIVERSE_MAP_NODES.filter(
      (n) =>
        (n.band === "grupo-local" && n.id !== "via-lactea-node") ||
        n.band === "galaxias-famosas" ||
        n.band === "universo-observavel"
    );
    assert.ok(extragalactic.length > 0);
    for (const node of extragalactic) {
      assert.ok(
        Boolean(node.noExtragalacticPlanetsNote),
        `Nó extragaláctico "${node.id}" deve explicitar ausência de exoplanetas confirmados.`
      );
    }

    for (const node of UNIVERSE_MAP_NODES) {
      assert.ok(node.facts.length > 0, `Nó "${node.id}" precisa de fonte.`);
      if (node.media) {
        assert.ok(node.media.credit.length > 0);
        assert.ok(node.media.license.length > 0);
        assert.ok(node.media.sourceUrl.startsWith("https://"));
        assert.ok(node.media.url.startsWith("https://images-assets.nasa.gov/"));
      }
    }
  });

  it("mescla estrelas hospedeiras do catálogo sem duplicar nós existentes", () => {
    const merged = mergeExoplanetHostStars(UNIVERSE_MAP_NODES, [
      {
        name: "TRAPPIST-1 e",
        slug: "trappist-1-e",
        hostStar: "TRAPPIST-1",
        distanceParsecs: 12.47,
      },
      {
        name: "Kepler-22 b",
        slug: "kepler-22-b",
        hostStar: "Kepler-22",
        distanceParsecs: 190,
      },
    ]);
    const trappistCount = merged.filter(
      (n) => n.namePt === "TRAPPIST-1"
    ).length;
    assert.equal(trappistCount, 1);
    assert.ok(merged.some((n) => n.namePt === "Kepler-22"));

    const prog = computeMapExplorationProgress(["sol", "terra"], 10);
    assert.equal(prog.visitedCount, 2);
    assert.equal(prog.pct, 20);
  });
});
