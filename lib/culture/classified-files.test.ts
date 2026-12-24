import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_CLASSIFIED_CLASSES,
  CLASSIFIED_FILES,
} from "./classified-files.ts";

describe("Arquivos Classificados M4 (lib/culture/classified-files)", () => {
  it("contém 30 dossiês cobrindo todas as 8 classes oficiais", () => {
    assert.ok(CLASSIFIED_FILES.length >= 30);
    const seen = new Set(CLASSIFIED_FILES.map((f) => f.verdictClass));
    for (const cls of ALL_CLASSIFIED_CLASSES) {
      assert.ok(seen.has(cls), `Classe ausente: ${cls}`);
    }
  });

  it("exige palpite válido (4 opções únicas contendo a resposta) e >= 2 fontes HTTPS de domínios distintos com 1 primária", () => {
    for (const file of CLASSIFIED_FILES) {
      assert.equal(
        new Set(file.choices).size,
        4,
        `Opções duplicadas em ${file.code}`
      );
      assert.ok(
        file.choices.includes(file.verdictClass),
        `Resposta correta fora das opções em ${file.code}`
      );
      assert.ok(file.sources.length >= 2, `Menos de 2 fontes em ${file.code}`);
      assert.ok(
        file.sources.some((s) => s.isPrimary),
        `Sem fonte primária em ${file.code}`
      );
      const hosts = new Set<string>();
      for (const s of file.sources) {
        assert.ok(
          s.url.startsWith("https://"),
          `Fonte sem HTTPS em ${file.code}`
        );
        hosts.add(new URL(s.url).hostname);
      }
      assert.ok(
        hosts.size >= 2,
        `Fontes não são de domínios independentes em ${file.code}: ${Array.from(hosts).join(", ")}`
      );
    }
  });
});
