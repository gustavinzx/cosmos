import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_WORLD_PROFILES,
  buildWorldCosmicDestination,
  getLandingMoonProfiles,
  getWorldProfileById,
  validateWorldProfile,
} from "./index.ts";

describe("Perfis de Mundos S4 (lib/worlds)", () => {
  it("valida todos os 17 mundos sem erros de integridade, fontes ou superfície", () => {
    assert.equal(ALL_WORLD_PROFILES.length, 17);
    const seenIds = new Set<string>();
    const seenCollectibles = new Set<string>();
    const seenEggs = new Set<string>();

    for (const world of ALL_WORLD_PROFILES) {
      assert.ok(!seenIds.has(world.id), `ID duplicado: ${world.id}`);
      seenIds.add(world.id);

      assert.ok(
        !seenCollectibles.has(world.collectible.id),
        `Colecionável duplicado: ${world.collectible.id}`
      );
      seenCollectibles.add(world.collectible.id);

      assert.ok(
        !seenEggs.has(world.easterEgg.id),
        `Easter egg duplicado: ${world.easterEgg.id}`
      );
      seenEggs.add(world.easterEgg.id);

      const errs = validateWorldProfile(world);
      assert.deepEqual(errs, [], `Erros em ${world.id}: ${errs.join("; ")}`);
    }
  });

  it("rotula gigantes gasosos e Sol sem superfície sólida e oferece luas pousáveis", () => {
    for (const id of ["sol", "jupiter", "saturno", "urano", "netuno"]) {
      const world = getWorldProfileById(id);
      assert.ok(world, `Mundo ausente: ${id}`);
      assert.ok(
        world.surfaceMode === "atmospheric-descent" ||
          world.surfaceMode === "solar-flyby",
        `${id} não deve ser superfície sólida`
      );
      assert.match(world.surfaceModeLabelPt, /Sem superfície sólida/i);
    }

    assert.deepEqual(
      getLandingMoonProfiles("jupiter").map((m) => m.id),
      ["io", "europa", "ganimedes"]
    );
    assert.deepEqual(
      getLandingMoonProfiles("saturno").map((m) => m.id),
      ["tita", "encelado"]
    );
    assert.deepEqual(
      getLandingMoonProfiles("netuno").map((m) => m.id),
      ["tritao"]
    );
    assert.deepEqual(
      getLandingMoonProfiles("terra").map((m) => m.id),
      ["lua"]
    );
  });

  it("constrói destinos 3D jogáveis para luas e Plutão", () => {
    const tita = buildWorldCosmicDestination("tita");
    assert.ok(tita);
    assert.equal(tita.canLandOnSurface, true);
    assert.equal(tita.surfaceTheme.isGasDeck, false);

    const plutao = buildWorldCosmicDestination("plutao");
    assert.ok(plutao);
    assert.equal(plutao.canLandOnSurface, true);

    const sol = buildWorldCosmicDestination("sol");
    assert.ok(sol);
    assert.equal(sol.canLandOnSurface, false);
  });
});
