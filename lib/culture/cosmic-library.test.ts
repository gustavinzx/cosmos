import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALIEN_ENIGMAS,
  COSMIC_BOOKS,
  COSMIC_FILMS,
  COSMIC_THEORIES,
} from "./cosmic-library.ts";

describe("Cultura Cósmica, Teorias e Enigmas (lib/culture/cosmic-library.ts)", () => {
  it("contém acervo completo de livros, filmes, teorias verificadas e 5 enigmas", () => {
    assert.ok(COSMIC_BOOKS.length >= 8);
    assert.ok(COSMIC_FILMS.length >= 7);
    assert.ok(COSMIC_THEORIES.length >= 8);
    assert.equal(ALIEN_ENIGMAS.length, 5);
  });

  it("garante fontes HTTPS em todas as teorias e índices válidos nos enigmas", () => {
    for (const theory of COSMIC_THEORIES) {
      assert.ok(
        theory.sourceUrl.startsWith("https://"),
        `URL inválida na teoria ${theory.id}`
      );
      assert.ok(theory.summary.length > 30);
    }

    for (const enigma of ALIEN_ENIGMAS) {
      assert.equal(enigma.options.length, 3);
      assert.ok(enigma.correctIndex >= 0 && enigma.correctIndex <= 2);
      assert.ok(enigma.hint.length > 10);
      assert.ok(enigma.explanation.length > 20);
    }
  });
});
