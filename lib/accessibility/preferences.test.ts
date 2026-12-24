import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  countActiveA11yModes,
  DEFAULT_A11Y_PREFERENCES,
  parseAccessibilityPreferences,
} from "./preferences.ts";

describe("accessibility preferences (lib/accessibility/preferences)", () => {
  it("falls back safely to defaults on empty or corrupted JSON", () => {
    assert.deepEqual(
      parseAccessibilityPreferences(null),
      DEFAULT_A11Y_PREFERENCES
    );
    assert.deepEqual(
      parseAccessibilityPreferences("{invalid"),
      DEFAULT_A11Y_PREFERENCES
    );
    assert.deepEqual(
      parseAccessibilityPreferences('{"colorVision":"unknown"}'),
      DEFAULT_A11Y_PREFERENCES
    );
  });

  it("parses valid preferences and counts active modes accurately", () => {
    const parsed = parseAccessibilityPreferences(
      JSON.stringify({
        dyslexiaFriendly: true,
        highContrast: true,
        reduceMotion: false,
        colorVision: "deuteranopia",
      })
    );
    assert.equal(parsed.dyslexiaFriendly, true);
    assert.equal(parsed.highContrast, true);
    assert.equal(parsed.reduceMotion, false);
    assert.equal(parsed.colorVision, "deuteranopia");
    assert.equal(countActiveA11yModes(parsed), 3);
    assert.equal(countActiveA11yModes(DEFAULT_A11Y_PREFERENCES), 0);
  });
});
