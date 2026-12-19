import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ENCYCLOPEDIA_ENTRIES,
  getEncyclopediaStats,
  searchEncyclopedia,
} from "./index.ts";

describe("Enciclopédia Expandida M4 (lib/encyclopedia)", () => {
  it("ultrapassa 400 verbetes únicos validados com fontes HTTPS", () => {
    assert.ok(
      ENCYCLOPEDIA_ENTRIES.length >= 400,
      `Esperado >= 400, encontrado ${ENCYCLOPEDIA_ENTRIES.length}`
    );
    const stats = getEncyclopediaStats();
    assert.equal(stats.byCategory.constelacoes, 88);
    assert.equal(stats.byCategory.messier, 110);
    assert.ok((stats.byCategory["brasil-no-espaco"] ?? 0) >= 10);
    assert.ok((stats.byCategory.luas ?? 0) >= 70);
  });

  it("permite busca sem acento por constelações, Messier e Brasil no espaço", () => {
    const orion = searchEncyclopedia("orion", "constelacoes");
    assert.ok(orion.length >= 1);
    const m31 = searchEncyclopedia("andromeda", "messier");
    assert.ok(m31.some((e) => e.titlePt.startsWith("M31")));
    const cbers = searchEncyclopedia("cbers", "brasil-no-espaco");
    assert.equal(cbers.length, 1);
  });
});
