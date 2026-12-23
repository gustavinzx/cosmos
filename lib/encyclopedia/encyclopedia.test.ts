import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ENCYCLOPEDIA_ENTRIES,
  getEncyclopediaEntriesByCategory,
  getEncyclopediaEntryBySlug,
  getEncyclopediaStats,
  getRelatedEncyclopediaEntries,
  searchEncyclopedia,
} from "./index.ts";

describe("Enciclopédia Expandida M4 / Bloco 2 (lib/encyclopedia)", () => {
  it("ultrapassa 400 verbetes únicos validados com fontes HTTPS", () => {
    assert.ok(
      ENCYCLOPEDIA_ENTRIES.length >= 437,
      `Esperado >= 437, encontrado ${ENCYCLOPEDIA_ENTRIES.length}`
    );
    const stats = getEncyclopediaStats();
    assert.equal(stats.byCategory.constelacoes, 88);
    assert.equal(stats.byCategory.messier, 110);
    assert.equal(stats.byCategory["brasil-no-espaco"], 16);
    assert.ok((stats.byCategory.luas ?? 0) >= 70);

    const uniqueSlugs = new Set(ENCYCLOPEDIA_ENTRIES.map((e) => e.slug));
    assert.equal(uniqueSlugs.size, ENCYCLOPEDIA_ENTRIES.length);
  });

  it("permite busca sem acento por constelações, Messier e Brasil no espaço", () => {
    const orion = searchEncyclopedia("orion", "constelacoes");
    assert.ok(orion.length >= 1);
    const m31 = searchEncyclopedia("andromeda", "messier");
    assert.ok(m31.some((e) => e.titlePt.startsWith("M31")));
    const cbers = searchEncyclopedia("cbers", "brasil-no-espaco");
    assert.equal(cbers.length, 1);

    assert.ok(searchEncyclopedia("bendego", "brasil-no-espaco").length >= 1);
    assert.ok(searchEncyclopedia("sirius", "brasil-no-espaco").length >= 1);
    assert.ok(searchEncyclopedia("duilia", "brasil-no-espaco").length >= 1);
    assert.ok(
      searchEncyclopedia("cesar lattes", "brasil-no-espaco").length >= 1
    );
  });

  it("recupera verbete por slug e gera relacionados determinísticos sem autoinclusão", () => {
    const bendego = getEncyclopediaEntryBySlug("brasil-meteorito-do-bendego");
    assert.ok(bendego);
    assert.equal(bendego.category, "brasil-no-espaco");
    assert.equal(
      getEncyclopediaEntryBySlug("slug-inexistente-cosmos-teste"),
      null
    );

    const brList = getEncyclopediaEntriesByCategory("brasil-no-espaco");
    assert.equal(brList.length, 16);

    const relatedA = getRelatedEncyclopediaEntries(bendego, 6);
    const relatedB = getRelatedEncyclopediaEntries(bendego, 6);
    assert.equal(relatedA.length, 6);
    assert.deepEqual(
      relatedA.map((e) => e.slug),
      relatedB.map((e) => e.slug)
    );
    assert.ok(relatedA.every((e) => e.id !== bendego.id));
    assert.ok(relatedA.every((e) => e.category === "brasil-no-espaco"));
  });
});
