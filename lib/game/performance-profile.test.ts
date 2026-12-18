import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computePerformanceProfile } from "./performance-profile.ts";

describe("Adaptive Performance Profile (PC & Mobile)", () => {
  it("seleciona modo leve automaticamente em dispositivos modestos ou liteMode", () => {
    const low = computePerformanceProfile({
      isMobileViewport: true,
      hardwareConcurrency: 4,
      deviceMemoryGb: 4,
    });
    assert.equal(low.tier, "low");
    assert.equal(low.antialias, false);
    assert.deepEqual(low.dpr, [0.75, 0.85]);
    assert.equal(low.useEnvironment, false);

    const forced = computePerformanceProfile({
      isMobileViewport: false,
      hardwareConcurrency: 16,
      deviceMemoryGb: 32,
      forceLiteMode: true,
    });
    assert.equal(forced.tier, "low");
  });

  it("seleciona perfil equilibrado em celulares modernos e ultra em desktops potentes", () => {
    const med = computePerformanceProfile({
      isMobileViewport: true,
      hardwareConcurrency: 8,
      deviceMemoryGb: 8,
    });
    assert.equal(med.tier, "medium");
    assert.equal(med.powerPreference, "default");

    const high = computePerformanceProfile({
      isMobileViewport: false,
      hardwareConcurrency: 12,
      deviceMemoryGb: 16,
    });
    assert.equal(high.tier, "high");
    assert.equal(high.useAtmoShaders, true);
  });
});
