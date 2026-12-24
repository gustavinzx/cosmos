import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  EASTER_EGGS,
  getEasterEggById,
  isKonamiMatch,
  KONAMI_SEQUENCE,
  rollRareCometAppearance,
} from "./easter-eggs.ts";

describe("easter eggs registry (M7)", () => {
  it("contains exactly 20 unique, well-formed easter eggs", () => {
    assert.equal(EASTER_EGGS.length, 20);
    const ids = new Set<string>();
    const nums = new Set<number>();
    for (const egg of EASTER_EGGS) {
      assert.ok(!ids.has(egg.id), `duplicate id: ${egg.id}`);
      assert.ok(!nums.has(egg.number), `duplicate number: ${egg.number}`);
      ids.add(egg.id);
      nums.add(egg.number);
      assert.ok(egg.title.trim().length > 0);
      assert.ok(egg.location.trim().length > 0);
      assert.ok(egg.hint.trim().length > 0);
      assert.ok(egg.revealText.trim().length > 0);
      assert.ok(egg.source.trim().length > 0);
      assert.equal(egg.xpReward, 25);
    }
    assert.ok(getEasterEggById("page-404-apollo-13"));
    assert.equal(getEasterEggById("nao-existe"), null);
  });

  it("matches Konami code sequence suffix accurately", () => {
    assert.equal(isKonamiMatch([...KONAMI_SEQUENCE]), true);
    assert.equal(isKonamiMatch(["x", "y", ...KONAMI_SEQUENCE]), true);
    assert.equal(isKonamiMatch(KONAMI_SEQUENCE.slice(0, 8)), false);
    assert.equal(isKonamiMatch([...KONAMI_SEQUENCE.slice(0, 9), "z"]), false);
  });

  it("rolls rare comet appearance at 1% chance", () => {
    assert.equal(
      rollRareCometAppearance(() => 0.005),
      true
    );
    assert.equal(
      rollRareCometAppearance(() => 0.0099),
      true
    );
    assert.equal(
      rollRareCometAppearance(() => 0.01),
      false
    );
    assert.equal(
      rollRareCometAppearance(() => 0.02),
      false
    );
  });
});
