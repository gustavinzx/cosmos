import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_FEATURE_FLAGS, isFeatureEnabled } from "./flags.ts";

describe("feature flags (lib/config/flags)", () => {
  it("returns default values when no env override is set", () => {
    assert.equal(isFeatureEnabled("privateTelemetryV1", {}), true);
    assert.equal(isFeatureEnabled("accessibilitySuiteV1", {}), true);
    assert.equal(
      isFeatureEnabled("rocketBuilderV1", {}),
      DEFAULT_FEATURE_FLAGS.rocketBuilderV1
    );
  });

  it("supports explicit disable via 0 or false", () => {
    assert.equal(
      isFeatureEnabled("privateTelemetryV1", {
        NEXT_PUBLIC_FLAG_PRIVATE_TELEMETRY_V1: "0",
      }),
      false
    );
    assert.equal(
      isFeatureEnabled("accessibilitySuiteV1", {
        NEXT_PUBLIC_FLAG_ACCESSIBILITY_SUITE_V1: "false",
      }),
      false
    );
  });

  it("supports explicit enable via 1 or true and ignores invalid values", () => {
    assert.equal(
      isFeatureEnabled("deepZoomV1", {
        NEXT_PUBLIC_FLAG_DEEP_ZOOM_V1: "1",
      }),
      true
    );
    assert.equal(
      isFeatureEnabled("liveSkyV1", {
        NEXT_PUBLIC_FLAG_LIVE_SKY_V1: "TRUE",
      }),
      true
    );
    assert.equal(
      isFeatureEnabled("expeditionsV1", {
        NEXT_PUBLIC_FLAG_EXPEDITIONS_V1: "maybe",
      }),
      DEFAULT_FEATURE_FLAGS.expeditionsV1
    );
  });
});
