import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeCodexSummary, getCodexRank } from "./codex.ts";

describe("Códice e progresso unificado M5 (lib/study/codex)", () => {
  it("calcula percentual 0% para iniciante e 100% para códice completo", () => {
    const empty = computeCodexSummary({
      xp: 0,
      starsCount: 0,
      toysCount: 0,
      conqueredPlanetsCount: 0,
      classifiedCount: 0,
      enigmasCount: 0,
      minigamesCount: 0,
      photosCount: 0,
    });
    assert.equal(empty.overallPct, 0);
    assert.equal(empty.rank, "Cadete");
    assert.equal(empty.badges.length, 7);
    assert.equal(empty.suits.filter((s) => s.unlocked).length, 1);

    const full = computeCodexSummary({
      xp: 1200,
      starsCount: 99,
      toysCount: 99,
      conqueredPlanetsCount: 99,
      classifiedCount: 99,
      enigmasCount: 99,
      minigamesCount: 99,
      photosCount: 99,
      easterEggsCount: 99,
    });
    assert.equal(full.overallPct, 100);
    assert.equal(full.rank, "Astrônomo-Chefe");
    assert.ok(full.badges.every((b) => b.unlocked));
    assert.ok(full.suits.every((s) => s.unlocked));
  });

  it("atribui patentes corretas por XP", () => {
    assert.equal(getCodexRank(150), "Piloto Orbital");
    assert.equal(getCodexRank(350), "Navegador Estelar");
    assert.equal(getCodexRank(600), "Comandante");
  });
});
