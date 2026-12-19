import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clampThrottleTier,
  formatRocketTelemetry,
  ROCKET_THROTTLE_TIERS,
} from "./rocket-telemetry.ts";

describe("Telemetria e manete do foguete (lib/game/rocket-telemetry)", () => {
  it("possui 5 níveis crescentes de velocidade da manete", () => {
    assert.equal(ROCKET_THROTTLE_TIERS.length, 5);
    for (let i = 1; i < ROCKET_THROTTLE_TIERS.length; i++) {
      assert.ok(
        ROCKET_THROTTLE_TIERS[i].speedMult >
          ROCKET_THROTTLE_TIERS[i - 1].speedMult
      );
    }
  });

  it("limita o índice da manete dentro do intervalo válido", () => {
    assert.equal(clampThrottleTier(-3), 0);
    assert.equal(clampThrottleTier(99), 4);
    assert.equal(clampThrottleTier(Number.NaN), 1);
    assert.equal(clampThrottleTier(2.4), 2);
  });

  it("rotula como simulada quando em nível Warp / superluminal", () => {
    const orb = formatRocketTelemetry(24, 0, "1,00 UA");
    assert.equal(orb.isSimulated, false);
    assert.equal(orb.isSuperluminal, false);
    assert.equal(orb.targetDistanceLabel, "1,00 UA");

    const warp = formatRocketTelemetry(24, 4, "2,54 milhões al");
    assert.equal(warp.isSimulated, true);
    assert.equal(warp.isSuperluminal, true);
    assert.match(warp.lightSpeedPctLabel, /% c$/);
  });
});
