import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OBSERVATORY_STATIONS } from "../game/world-layout.ts";
import { buildPanelBreadcrumbs } from "./panel-routes.ts";
import { STATION_PREVIEWS } from "./station-previews.ts";

describe("Rotas interceptadas e prévias das estações (Estágio S1)", () => {
  it("fornece prévia completa (título, fato, fonte e atividade) para todas as 10 estações", () => {
    for (const station of OBSERVATORY_STATIONS) {
      const preview = STATION_PREVIEWS[station.id];
      assert.ok(preview, `prévia ausente para ${station.id}`);
      assert.ok(preview.title.length > 3);
      assert.ok(preview.fact.length > 20);
      assert.ok(preview.sourceLabel.length > 2);
      assert.ok(preview.activity.length > 10);
      assert.ok(preview.actionLabel.length > 3);
    }
  });

  it("gera títulos e migalhas corretas para rotas estáticas e dinâmicas", () => {
    const hoje = buildPanelBreadcrumbs("/hoje");
    assert.equal(hoje.title, "Hoje no Espaço");
    assert.deepEqual(
      hoje.breadcrumbs.map((b) => b.href),
      ["/", "/hoje"]
    );

    const verbete = buildPanelBreadcrumbs(
      "/universo/enciclopedia/brasil-meteorito-do-bendego"
    );
    assert.equal(verbete.title, "Meteorito do Bendegó");
    assert.equal(verbete.breadcrumbs.length, 3);
    assert.equal(verbete.breadcrumbs[1].href, "/universo");

    const exo = buildPanelBreadcrumbs("/exoplanetas/trappist-1-e");
    assert.equal(exo.breadcrumbs.length, 3);
    assert.equal(exo.breadcrumbs[1].href, "/exoplanetas");

    const zoom = buildPanelBreadcrumbs("/universo/zoom");
    assert.equal(zoom.title, "Zoom Profundo Hubble & Webb");
    assert.equal(zoom.breadcrumbs.length, 3);

    for (const route of [
      "/academia",
      "/cultura",
      "/foguete",
      "/expedicoes",
      "/meu-ceu",
    ]) {
      const meta = buildPanelBreadcrumbs(route);
      assert.ok(meta.title.length > 2);
      assert.equal(meta.breadcrumbs[0].href, "/");
      assert.equal(meta.breadcrumbs.at(-1)?.href, route);
    }
  });
});
