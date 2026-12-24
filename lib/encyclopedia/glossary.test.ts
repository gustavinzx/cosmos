import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GLOSSARY_TERMS,
  findGlossaryTermsForEntry,
  segmentTextWithGlossary,
} from "./glossary.ts";

describe("Glossário Contextual (lib/encyclopedia/glossary)", () => {
  it("todos os termos possuem definição e fonte HTTPS válida", () => {
    assert.ok(GLOSSARY_TERMS.length >= 25);
    const ids = new Set<string>();
    for (const term of GLOSSARY_TERMS) {
      assert.ok(!ids.has(term.id), `ID duplicado: ${term.id}`);
      ids.add(term.id);
      assert.ok(term.shortDefinitionPt.length >= 20);
      assert.ok(term.source.url.startsWith("https://"));
    }
  });

  it("preserva integralmente o texto original ao reconstruir os segmentos", () => {
    const sample =
      "A órbita de um exoplaneta na zona habitável a 1 unidade astronômica tem outra órbita medida em anos-luz.";
    const segments = segmentTextWithGlossary(sample, 5);
    assert.equal(segments.map((s) => s.text).join(""), sample);

    const highlighted = segments.filter((s) => s.type === "term");
    assert.equal(highlighted.length, 5);
    assert.deepEqual(
      highlighted.map((s) => s.term.id),
      [
        "orbita",
        "exoplaneta",
        "zona-habitavel",
        "unidade-astronomica",
        "ano-luz",
      ]
    );
  });

  it("respeita fronteiras de palavra e prioriza termos compostos", () => {
    const noPartial = "Suborbital e extraordinário não devem casar órbita.";
    const segments = segmentTextWithGlossary(noPartial, 5);
    const highlighted = segments.filter((s) => s.type === "term");
    assert.equal(highlighted.length, 1);
    assert.equal(highlighted[0]?.text, "órbita");

    const compound = "A luz síncrotron analisa cada siderito.";
    const compoundSegs = segmentTextWithGlossary(compound, 5).filter(
      (s) => s.type === "term"
    );
    assert.deepEqual(
      compoundSegs.map((s) => s.term.id),
      ["luz-sincrotron", "siderito"]
    );
  });

  it("respeita o limite maxHighlights e fornece termos de fallback", () => {
    const text =
      "Um buraco negro com horizonte de eventos produz supernova, nebulosa e raios cósmicos em órbita.";
    const limited = segmentTextWithGlossary(text, 2).filter(
      (s) => s.type === "term"
    );
    assert.equal(limited.length, 2);

    const fallback = findGlossaryTermsForEntry("Texto breve sem termos.", 3);
    assert.equal(fallback.length, 3);
  });
});
