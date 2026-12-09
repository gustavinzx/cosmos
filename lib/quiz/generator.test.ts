import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getKnowledgeQuestionBank,
  getQuickQuizForObject,
  gradeKnowledgeQuizRound,
  selectKnowledgeQuizRound,
} from "./generator.ts";

describe("Gerador de quizzes da base de conhecimento (lib/quiz/generator)", () => {
  it("garante qualidade em TODAS as perguntas do banco (1 resposta correta, fonte HTTPS, sem distratores duplicados)", () => {
    const bank = getKnowledgeQuestionBank();
    assert.ok(
      bank.length >= 100,
      `Esperado banco amplo, obtido ${bank.length}.`
    );

    const ids = new Set<string>();
    for (const q of bank) {
      assert.ok(!ids.has(q.id), `ID duplicado: ${q.id}`);
      ids.add(q.id);

      assert.ok(q.options.length >= 2, `Poucas opções em ${q.id}`);
      assert.equal(
        new Set(q.options).size,
        q.options.length,
        `Distratores duplicados em ${q.id}`
      );
      const matches = q.options.filter((opt) => opt === q.correctOption);
      assert.equal(
        matches.length,
        1,
        `Esperada exatamente 1 resposta correta em ${q.id}`
      );

      assert.ok(
        q.source.url.startsWith("https://"),
        `Fonte sem HTTPS em ${q.id}`
      );
      assert.ok(
        q.source.name.trim().length >= 3,
        `Nome de fonte vazio em ${q.id}`
      );
      assert.ok(
        q.explanation.trim().length >= 15,
        `Explicação curta demais em ${q.id}`
      );
    }
  });

  it("gera rodadas de 10 perguntas para Sistema Solar, Galáxias e Misto nos 3 níveis", () => {
    for (const mode of ["sistema-solar", "galaxias", "misto"] as const) {
      for (const difficulty of [1, 2, 3] as const) {
        const round = selectKnowledgeQuizRound({
          mode,
          difficulty,
          count: 10,
          seedKey: "test-seed",
        });
        assert.equal(round.length, 10, `Falha em ${mode} nível ${difficulty}`);
      }
    }
  });

  it("gera 3 perguntas de Quiz rápido para objetos conhecidos", () => {
    for (const slug of ["marte", "europa", "plutao", "andromeda", "m51"]) {
      const quick = getQuickQuizForObject(slug, 3);
      assert.equal(
        quick.length,
        3,
        `Quiz rápido de ${slug} deve ter 3 perguntas.`
      );
    }
  });

  it("recalcula pontuação corretamente no servidor via gradeKnowledgeQuizRound", () => {
    const round = selectKnowledgeQuizRound({
      mode: "misto",
      count: 10,
      seedKey: "grade-test",
    });
    const perfect = gradeKnowledgeQuizRound(
      round.map((q) => ({ questionId: q.id, selectedOption: q.correctOption }))
    );
    assert.equal(perfect.correctCount, 10);
    assert.equal(perfect.bestStreak, 10);
    assert.equal(perfect.score, 1600);
  });
});
