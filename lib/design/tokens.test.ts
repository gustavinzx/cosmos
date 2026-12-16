import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COSMOS_COLORS,
  COSMOS_LAYOUT,
  COSMOS_MOTION,
  COSMOS_RADII,
  COSMOS_TYPOGRAPHY,
  COSMOS_Z_INDEX,
  getContrastRatio,
} from "./tokens.ts";

describe("Design Tokens — Cosmos v4 'Nave' (WCAG 2.1 AA/AAA)", () => {
  it("garante contraste >= 4.5:1 (AA) para todos os pares de texto e estado sobre Noite e Superfície", () => {
    const backgrounds = [
      ["night", COSMOS_COLORS.night],
      ["surface", COSMOS_COLORS.surface],
    ] as const;

    const foregrounds = [
      ["text", COSMOS_COLORS.text],
      ["textMuted", COSMOS_COLORS.textMuted],
      ["ignition", COSMOS_COLORS.ignition],
      ["coldData", COSMOS_COLORS.coldData],
      ["success", COSMOS_COLORS.success],
      ["alert", COSMOS_COLORS.alert],
      ["warning", COSMOS_COLORS.warning],
    ] as const;

    for (const [bgName, bgHex] of backgrounds) {
      for (const [fgName, fgHex] of foregrounds) {
        const ratio = getContrastRatio(fgHex, bgHex);
        assert.ok(
          ratio >= 4.5,
          `Par ${fgName} (${fgHex}) sobre ${bgName} (${bgHex}) tem contraste ${ratio.toFixed(2)}:1 (< 4.5:1 AA)`
        );
      }
    }
  });

  it("exige texto nanquim escuro (#09071A) sobre Ignição (#FF7A4D) para atingir AAA e confirma reprovação de texto branco", () => {
    const darkOnIgnition = getContrastRatio(
      COSMOS_COLORS.ink,
      COSMOS_COLORS.ignition
    );
    const darkOnIgnitionHover = getContrastRatio(
      COSMOS_COLORS.ink,
      COSMOS_COLORS.ignitionHover
    );
    const whiteOnIgnition = getContrastRatio(
      COSMOS_COLORS.text,
      COSMOS_COLORS.ignition
    );

    assert.ok(
      darkOnIgnition >= 7.0,
      `Texto #09071A sobre #FF7A4D deveria atingir AAA (>= 7:1), obtido ${darkOnIgnition.toFixed(2)}:1`
    );
    assert.ok(
      darkOnIgnitionHover >= 7.0,
      `Texto #09071A sobre hover #FF926B deveria atingir AAA (>= 7:1), obtido ${darkOnIgnitionHover.toFixed(2)}:1`
    );
    assert.ok(
      whiteOnIgnition < 4.5,
      "Texto branco sobre Ignição deve permanecer reprovado (< 4.5:1) para reforçar regra de contraste"
    );
  });

  it("mantém hierarquia estritamente crescente de z-index sem colisões entre camadas", () => {
    const ordered = [
      COSMOS_Z_INDEX.starfield,
      COSMOS_Z_INDEX.sceneCanvas,
      COSMOS_Z_INDEX.content,
      COSMOS_Z_INDEX.sceneHtmlMax,
      COSMOS_Z_INDEX.hud,
      COSMOS_Z_INDEX.panel,
      COSMOS_Z_INDEX.navbar,
      COSMOS_Z_INDEX.drawer,
      COSMOS_Z_INDEX.skipLink,
      COSMOS_Z_INDEX.reticle,
      COSMOS_Z_INDEX.travelOverlay,
    ];

    for (let i = 1; i < ordered.length; i++) {
      assert.ok(
        ordered[i] > ordered[i - 1],
        `Conflito na escala de z-index na posição ${i}: ${ordered[i]} <= ${ordered[i - 1]}`
      );
    }
  });

  it("mantém tipografia, raios, grade e durações oficiais do Design v5 'HQ Espacial'", () => {
    assert.equal(COSMOS_TYPOGRAPHY.primary.display, "Fredoka");
    assert.equal(COSMOS_TYPOGRAPHY.primary.sans, "Nunito");
    assert.equal(COSMOS_TYPOGRAPHY.primary.mono, "Space Mono");
    assert.equal(COSMOS_RADII.tag, "8px");
    assert.equal(COSMOS_RADII.control, "14px");
    assert.equal(COSMOS_RADII.panel, "18px");
    assert.equal(COSMOS_LAYOUT.contentMaxWidth, "1200px");
    assert.equal(COSMOS_LAYOUT.textMaxWidth, "720px");
    assert.equal(
      COSMOS_MOTION.durationMs.fast,
      Math.round(COSMOS_MOTION.durationSec.fast * 1000)
    );
    assert.equal(
      COSMOS_MOTION.durationMs.travel,
      Math.round(COSMOS_MOTION.durationSec.travel * 1000)
    );
  });
});
