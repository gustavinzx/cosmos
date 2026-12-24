import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_S3_MINIGAME_IDS,
  getRecommendedMinigameForDestination,
} from "./minigame-contract.ts";
import { validateMinigameSubmission } from "./minigame-scoring.ts";
import {
  ASTEROID_RADAR_ROUNDS,
  buildConstellationPuzzles,
  buildSwipeFactDeck,
  createMemoryDeck,
  evaluateAsteroidRadarPick,
  evaluateConstellationEdges,
  evaluateGalaxyClassification,
  evaluateMemoryMatch,
  evaluatePlanetOrder,
  evaluateSizeComparison,
  evaluateSwipeVerdict,
  evaluateTimelineOrder,
  GALAXY_CLASSIFICATION_DECK,
  normalizeEdgeKey,
  PLANET_ORDER_CORRECT,
  SIZE_COMPARISON_PAIRS,
  TIMELINE_EVENTS_CORRECT,
} from "./minigames-kit.ts";
import {
  createInitialLander2DState,
  evaluateSatelliteOrbit,
  stepLunarLander2D,
} from "./minigames-physics.ts";

describe("Kit de 10 Mini-Jogos 2D (S3)", () => {
  it("possui exatamente os 10 mini-jogos e recomendações por destino", () => {
    assert.equal(ALL_S3_MINIGAME_IDS.length, 10);
    assert.equal(getRecommendedMinigameForDestination("lua"), "pouso-lunar");
    assert.equal(
      getRecommendedMinigameForDestination("andromeda"),
      "classificar-galaxia"
    );
  });

  it("1. Ordene os planetas pontua ordem exata e detecta erro", () => {
    const perfect = evaluatePlanetOrder(PLANET_ORDER_CORRECT.map((p) => p.id));
    assert.equal(perfect.acertos, 8);
    assert.equal(perfect.won, true);
    assert.equal(perfect.perfect, true);

    const wrong = evaluatePlanetOrder(
      PLANET_ORDER_CORRECT.map((p) => p.id).reverse()
    );
    assert.equal(wrong.acertos, 0);
    assert.equal(wrong.won, false);
  });

  it("2. Ligue as constelações valida arestas não direcionadas", () => {
    const puzzles = buildConstellationPuzzles();
    assert.equal(puzzles.length, 3);
    const crux = puzzles[0];
    assert.equal(normalizeEdgeKey(1, 0), normalizeEdgeKey(0, 1));
    const ok = evaluateConstellationEdges(
      crux.requiredEdges,
      crux.requiredEdges
    );
    assert.equal(ok.complete, true);
    assert.equal(ok.wrong, 0);

    const bad = evaluateConstellationEdges(["0-4"], crux.requiredEdges);
    assert.equal(bad.complete, false);
    assert.equal(bad.wrong, 1);
  });

  it("3. Classifique a galáxia (Hubble) diferencia espiral, elíptica e irregular", () => {
    assert.ok(GALAXY_CLASSIFICATION_DECK.length >= 6);
    assert.equal(
      evaluateGalaxyClassification("andromeda", "espiral").correct,
      true
    );
    assert.equal(evaluateGalaxyClassification("m87", "eliptica").correct, true);
    assert.equal(
      evaluateGalaxyClassification("lmc", "irregular").correct,
      true
    );
    assert.equal(evaluateGalaxyClassification("m87", "espiral").correct, false);
  });

  it("4. Pouso Lunar 2D avalia pouso suave, inclinação excessiva e impacto forte", () => {
    const soft = stepLunarLander2D(
      {
        xM: 0,
        altitudeM: 0.01,
        vxMs: 0.2,
        vyMs: -1.5,
        tiltDeg: 3,
        fuelPct: 40,
        padCenterM: 0,
        padHalfWidthM: 12,
        status: "flying",
        failReason: null,
      },
      { thrustOn: false, tiltInput: 0 },
      0.05
    );
    assert.equal(soft.status, "landed");

    const tilted = stepLunarLander2D(
      {
        xM: 0,
        altitudeM: 0.01,
        vxMs: 0.1,
        vyMs: -1.0,
        tiltDeg: 28,
        fuelPct: 40,
        padCenterM: 0,
        padHalfWidthM: 12,
        status: "flying",
        failReason: null,
      },
      { thrustOn: false, tiltInput: 0 },
      0.05
    );
    assert.equal(tilted.status, "crashed");
    assert.match(tilted.failReason ?? "", /inclinado/i);

    let falling = createInitialLander2DState();
    for (let i = 0; i < 200 && falling.status === "flying"; i++) {
      falling = stepLunarLander2D(
        falling,
        { thrustOn: false, tiltInput: 0 },
        0.1
      );
    }
    assert.equal(falling.status, "crashed");
  });

  it("5. Satélite em órbita identifica reentrada, órbita fechada e escape", () => {
    const low = evaluateSatelliteOrbit(400, 5.0);
    assert.equal(low.outcome, "reentry");
    assert.equal(low.isSuccess, false);

    const closed = evaluateSatelliteOrbit(400, 7.67);
    assert.equal(closed.outcome, "closed-orbit");
    assert.equal(closed.isSuccess, true);

    const esc = evaluateSatelliteOrbit(400, 11.5);
    assert.equal(esc.outcome, "escape");
    assert.equal(esc.isSuccess, false);
  });

  it("6. Qual é maior compara diâmetros reais corretamente", () => {
    assert.equal(SIZE_COMPARISON_PAIRS.length, 6);
    assert.equal(evaluateSizeComparison("lua-mercurio", "right").correct, true);
    assert.equal(evaluateSizeComparison("tita-mercurio", "left").correct, true);
    assert.equal(evaluateSizeComparison("jupiter-sol", "left").correct, false);
  });

  it("7. Linha do tempo valida sequência cronológica", () => {
    const ok = evaluateTimelineOrder(TIMELINE_EVENTS_CORRECT.map((e) => e.id));
    assert.equal(ok.perfect, true);
    assert.equal(ok.won, true);

    const bad = evaluateTimelineOrder(
      TIMELINE_EVENTS_CORRECT.map((e) => e.id).reverse()
    );
    assert.equal(bad.acertos, 0);
    assert.equal(bad.won, false);
  });

  it("8. Radar de asteroides aponta menor distância lunar (LD)", () => {
    assert.equal(ASTEROID_RADAR_ROUNDS.length, 3);
    assert.equal(evaluateAsteroidRadarPick("scan-1", "neo-b").correct, true);
    assert.equal(evaluateAsteroidRadarPick("scan-1", "neo-c").correct, false);
  });

  it("9. Memória cósmica cria baralho determinístico de 12 cartas (6 pares)", () => {
    const deck = createMemoryDeck();
    assert.equal(deck.length, 12);
    const idxA = deck.findIndex((c) => c.uid === "venus-a");
    const idxB = deck.findIndex((c) => c.uid === "venus-b");
    const idxOther = deck.findIndex((c) => c.uid === "marte-a");
    assert.equal(evaluateMemoryMatch(deck, idxA, idxB), true);
    assert.equal(evaluateMemoryMatch(deck, idxA, idxOther), false);
    assert.equal(evaluateMemoryMatch(deck, idxA, idxA), false);
  });

  it("10. Fato ou Fake em deslize deriva dos Arquivos Classificados", () => {
    const deck = buildSwipeFactDeck(8);
    assert.equal(deck.length, 8);
    assert.ok(deck.some((c) => c.expected === "fato"));
    assert.ok(deck.some((c) => c.expected === "fake"));
    assert.equal(evaluateSwipeVerdict(deck[0], deck[0].expected), true);
  });

  it("Validação no servidor recalcula pontos e rejeita payload adulterado", () => {
    const ok = validateMinigameSubmission({
      gameId: "qual-e-maior",
      acertos: 5,
      total: 6,
      durationSec: 28,
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.ok(ok.value.pontos > 600 && ok.value.pontos <= 1000);
      assert.equal(ok.value.won, true);
      assert.ok(ok.value.xpGranted >= 25 && ok.value.xpGranted <= 50);
    }

    const tampered = validateMinigameSubmission({
      gameId: "qual-e-maior",
      acertos: 10,
      total: 6,
      durationSec: 20,
    });
    assert.equal(tampered.ok, false);

    const tooFast = validateMinigameSubmission({
      gameId: "qual-e-maior",
      acertos: 6,
      total: 6,
      durationSec: 1,
    });
    assert.equal(tooFast.ok, false);

    const unknown = validateMinigameSubmission({
      gameId: "jogo-inexistente",
      acertos: 1,
      total: 2,
      durationSec: 10,
    });
    assert.equal(unknown.ok, false);
  });
});
