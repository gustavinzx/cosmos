import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  ASSET_MANIFEST,
  SKETCHFAB_APPROVED_CANDIDATES,
  validateAssetManifest,
} from "./manifest.ts";

describe("Manifesto de Assets 3D & Licenças (lib/assets/manifest.ts)", () => {
  it("valida 100% do ASSET_MANIFEST e SKETCHFAB_APPROVED_CANDIDATES com schema Zod e licenças permitidas", () => {
    const all = validateAssetManifest([
      ...ASSET_MANIFEST,
      ...SKETCHFAB_APPROVED_CANDIDATES,
    ]);
    assert.ok(
      all.length >= 20,
      "Manifesto deve conter todos os assets ativos e aprovados"
    );
  });

  it("confirma presença física e respeito ao orçamento de peso dos assets locais ativos em public/", () => {
    const publicDir = path.join(process.cwd(), "public");
    for (const entry of ASSET_MANIFEST) {
      if (entry.status !== "ativo") continue;
      if (!entry.arquivo.startsWith("/")) continue;

      const absPath = path.join(publicDir, entry.arquivo.replace(/^\//, ""));
      assert.ok(
        fs.existsSync(absPath),
        `Arquivo ativo ausente no disco: ${absPath} (id="${entry.id}")`
      );
      const actualKb = Math.round(fs.statSync(absPath).size / 1024);
      assert.ok(
        Math.abs(actualKb - entry.pesoKB) <= 5,
        `Peso registrado divergente em "${entry.id}": manifesto=${entry.pesoKB} KB vs disco=${actualKb} KB`
      );
    }
  });

  it("rejeita automaticamente licenças não permitidas (CC BY-NC, CC BY-ND, CC BY-SA, Standard)", () => {
    const base = { ...ASSET_MANIFEST[0], id: "teste-licenca" };

    for (const badLicense of [
      "CC BY-NC",
      "CC BY-ND",
      "CC BY-SA",
      "Standard",
      "Editorial",
      "",
    ]) {
      assert.throws(
        () => validateAssetManifest([{ ...base, licenca: badLicense }]),
        `Deveria falhar para licença proibida: "${badLicense}"`
      );
    }
  });

  it("rejeita modelo acima do limite de orçamento de tamanho", () => {
    const overPlanet = {
      ...SKETCHFAB_APPROVED_CANDIDATES[0],
      id: "planeta-pesado",
      categoria: "planeta",
      pesoKB: 2500,
    };
    const overMission = {
      ...ASSET_MANIFEST[1],
      id: "missao-pesada",
      categoria: "missao",
      pesoKB: 3500,
    };

    assert.throws(() => validateAssetManifest([overPlanet]));
    assert.throws(() => validateAssetManifest([overMission]));
  });
});
