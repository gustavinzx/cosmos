import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getAllUniverseObjects,
  getUniverseObjectBySlug,
  getUniverseStats,
} from "./index.ts";
import { validateUniverseCatalog, type UniverseObject } from "./schema.ts";

describe("Base de conhecimento do universo (lib/universe)", () => {
  it("valida todos os 46 objetos (Sistema Solar, Galáxias e Missões) sem erros", () => {
    const objects = getAllUniverseObjects();
    const result = validateUniverseCatalog(objects);
    assert.equal(result.valid, true, result.errors.join("\n"));
    assert.equal(objects.length, 46);

    const stats = getUniverseStats();
    assert.ok(
      stats.totalFacts >= 200,
      "Esperado ao menos 200 fatos verificados."
    );
  });

  it("contém Sol, 8 planetas, 10 luas, 5 planetas anões, 3 regiões, 12 galáxias e 7 missões", () => {
    const stats = getUniverseStats();
    assert.equal(stats.byType.star, 1);
    assert.equal(stats.byType.planet, 8);
    assert.equal(stats.byType.moon, 10);
    assert.equal(stats.byType["dwarf-planet"], 5);
    assert.equal(stats.byType["small-body-region"], 3);
    assert.equal(stats.byType.galaxy, 12);
    assert.equal(stats.byType.mission, 7);
  });

  it("permite localizar objetos conhecidos por slug", () => {
    assert.equal(getUniverseObjectBySlug("sol")?.namePt, "Sol");
    assert.equal(getUniverseObjectBySlug("terra")?.namePt, "Terra");
    assert.equal(getUniverseObjectBySlug("encelado")?.namePt, "Encélado");
    assert.equal(getUniverseObjectBySlug("plutao")?.namePt, "Plutão");
    assert.equal(
      getUniverseObjectBySlug("nuvem-de-oort")?.namePt,
      "Nuvem de Oort"
    );
    assert.equal(
      getUniverseObjectBySlug("andromeda")?.namePt,
      "Andrômeda (M31)"
    );
    assert.equal(
      getUniverseObjectBySlug("parker-solar-probe")?.namePt,
      "Parker Solar Probe"
    );
  });
});

describe("validateUniverseCatalog (regras de integridade)", () => {
  function cloneFirst(): UniverseObject {
    const first = getAllUniverseObjects()[0];
    return structuredClone(first);
  }

  it("rejeita fato sem URL HTTPS de fonte", () => {
    const sample = cloneFirst();
    sample.facts[0] = {
      ...sample.facts[0],
      source: { name: "Fonte insegura", url: "http://example.com/sem-https" },
    };
    sample.relatedIds = [];
    const result = validateUniverseCatalog([sample]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes("HTTPS")));
  });

  it("rejeita mídia sem crédito ou licença", () => {
    const sample = cloneFirst();
    sample.relatedIds = [];
    sample.media = [
      {
        type: "image",
        url: "https://images-assets.nasa.gov/image/PIA00001/PIA00001~medium.jpg",
        alt: "Imagem de teste válida",
        credit: "",
        license: "",
        sourceUrl: "https://images.nasa.gov/details/PIA00001",
      },
    ];
    const result = validateUniverseCatalog([sample]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes("Crédito")));
    assert.ok(result.errors.some((e) => e.includes("Licença")));
  });

  it("rejeita objeto com menos de 5 fatos ou sem os 3 níveis de dificuldade", () => {
    const sample = cloneFirst();
    sample.relatedIds = [];
    sample.facts = sample.facts
      .slice(0, 3)
      .map((f) => ({ ...f, difficulty: 1 }));
    const result = validateUniverseCatalog([sample]);
    assert.equal(result.valid, false);
  });

  it("rejeita referências quebradas em parentId ou relatedIds", () => {
    const sample = cloneFirst();
    sample.parentId = "objeto-inexistente";
    sample.relatedIds = ["outro-inexistente"];
    const result = validateUniverseCatalog([sample]);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes("parentId")));
    assert.ok(result.errors.some((e) => e.includes("relatedId")));
  });
});
