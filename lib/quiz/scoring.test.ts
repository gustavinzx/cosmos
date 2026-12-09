import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateQuestionPoints,
  getQuizLevel,
  getQuizLevelInfo,
  gradeQuizRound,
  type PlanetForGrading,
} from "./scoring.ts";

const SAMPLE_PLANETS: Record<string, PlanetForGrading> = {
  "trappist-1-e": {
    slug: "trappist-1-e",
    name: "TRAPPIST-1 e",
    radiusEarth: 0.92,
    equilibriumTempK: 250,
    massEarth: 0.69,
    starTempK: 2566,
  },
  "55-cnc-e": {
    slug: "55-cnc-e",
    name: "55 Cnc e",
    radiusEarth: 1.88,
    equilibriumTempK: 1958,
    massEarth: 7.99,
    starTempK: 5172,
  },
  "k2-18-b": {
    slug: "k2-18-b",
    name: "K2-18 b",
    radiusEarth: 2.37,
    equilibriumTempK: 284,
    massEarth: 8.92,
    starTempK: 3457,
  },
  "hd-189733-b": {
    slug: "hd-189733-b",
    name: "HD 189733 b",
    radiusEarth: 12.67,
    equilibriumTempK: 1209,
    massEarth: 359.15,
    starTempK: 5052,
  },
};

describe("Quiz — cálculo de pontos por sequência", () => {
  it("retorna 0 pontos em caso de erro", () => {
    assert.equal(calculateQuestionPoints(false, 0), 0);
    assert.equal(calculateQuestionPoints(false, 5), 0);
  });

  it("aplica bônus progressivo de sequência com teto de +80 por questão", () => {
    assert.equal(calculateQuestionPoints(true, 1), 100);
    assert.equal(calculateQuestionPoints(true, 2), 120);
    assert.equal(calculateQuestionPoints(true, 3), 140);
    assert.equal(calculateQuestionPoints(true, 4), 160);
    assert.equal(calculateQuestionPoints(true, 5), 180);
    assert.equal(calculateQuestionPoints(true, 10), 180);
  });
});

describe("Quiz — progressão de níveis (Iniciante, Explorador, Astrônomo)", () => {
  it("classifica corretamente os limiares de pontuação", () => {
    assert.equal(getQuizLevel(0), "Iniciante");
    assert.equal(getQuizLevel(799), "Iniciante");
    assert.equal(getQuizLevel(800), "Explorador");
    assert.equal(getQuizLevel(2499), "Explorador");
    assert.equal(getQuizLevel(2500), "Astrônomo");
    assert.equal(getQuizLevel(9999), "Astrônomo");
  });

  it("informa corretamente os pontos restantes para o próximo nível", () => {
    const ini = getQuizLevelInfo(300);
    assert.equal(ini.level, "Iniciante");
    assert.equal(ini.nextLevel, "Explorador");
    assert.equal(ini.pointsToNextLevel, 500);

    const exp = getQuizLevelInfo(2000);
    assert.equal(exp.level, "Explorador");
    assert.equal(exp.nextLevel, "Astrônomo");
    assert.equal(exp.pointsToNextLevel, 500);

    const ast = getQuizLevelInfo(3200);
    assert.equal(ast.level, "Astrônomo");
    assert.equal(ast.nextLevel, null);
    assert.equal(ast.pointsToNextLevel, 0);
  });
});

describe("Quiz — gradeQuizRound (correção no servidor)", () => {
  it("calcula acertos, melhor sequência e pontuação com reinício após erro", () => {
    const result = gradeQuizRound(
      [
        { slug: "trappist-1-e", choice: "candidate" }, // acerto 1 -> 100 (streak 1)
        { slug: "55-cnc-e", choice: "unlikely" }, // acerto 2 -> 120 (streak 2)
        { slug: "k2-18-b", choice: "candidate" }, // erro -> 0 (streak 0; esperado indeterminate)
        { slug: "hd-189733-b", choice: "unlikely" }, // acerto 3 -> 100 (streak 1)
      ],
      (slug) => SAMPLE_PLANETS[slug] ?? null
    );

    assert.equal(result.correctCount, 3);
    assert.equal(result.totalCount, 4);
    assert.equal(result.bestStreak, 2);
    assert.equal(result.score, 320);
    assert.equal(result.items[2].isCorrect, false);
    assert.equal(result.items[2].expectedVerdict, "indeterminate");
  });

  it("calcula pontuação máxima de 1600 pontos em 10/10 acertos consecutivos", () => {
    const tenAnswers = Array.from({ length: 10 }, () => ({
      slug: "trappist-1-e",
      choice: "candidate" as const,
    }));
    const result = gradeQuizRound(
      tenAnswers,
      (slug) => SAMPLE_PLANETS[slug] ?? null
    );
    assert.equal(result.correctCount, 10);
    assert.equal(result.bestStreak, 10);
    assert.equal(result.score, 1600);
  });

  it("lança erro se receber slug de exoplaneta inexistente", () => {
    assert.throws(() =>
      gradeQuizRound(
        [{ slug: "planeta-falso", choice: "candidate" }],
        () => null
      )
    );
  });
});
