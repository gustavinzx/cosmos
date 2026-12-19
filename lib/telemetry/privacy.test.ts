import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getAggregatedTelemetrySnapshot,
  recordAggregatedEvent,
  resetAggregatedTelemetry,
  sanitizeRoutePath,
  scrubPersonalData,
} from "./privacy.ts";

describe("private telemetry & PII scrubbing (lib/telemetry/privacy)", () => {
  it("scrubs emails, phones, IPs, JWTs, query secrets and OS user paths", () => {
    const sample = [
      "User ana@example.com failed at 192.168.15.2",
      "phone +55 11 98765-4321",
      "url https://api.nasa.gov/planetary/apod?api_key=SECRET123&thumbs=true",
      "token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NSJ9.signatureHere123",
      "path C:\\Users\\gsds0\\project\\file.ts",
    ].join(" ");

    const out = scrubPersonalData(sample, 400);
    assert.ok(!out.includes("ana@example.com"));
    assert.ok(!out.includes("192.168.15.2"));
    assert.ok(!out.includes("98765-4321"));
    assert.ok(!out.includes("SECRET123"));
    assert.ok(!out.includes("signatureHere123"));
    assert.ok(!out.includes("gsds0"));
    assert.ok(out.includes("[redacted]"));
  });

  it("sanitizes route paths stripping query strings and UUIDs", () => {
    assert.equal(
      sanitizeRoutePath(
        "/exoplanetas/123e4567-e89b-12d3-a456-426614174000?tab=1"
      ),
      "/exoplanetas/:id"
    );
    assert.equal(sanitizeRoutePath("invalid"), "/");
    assert.equal(sanitizeRoutePath("/hoje#asteroides"), "/hoje");
  });

  it("bounds aggregated counters and summarizes without PII", () => {
    resetAggregatedTelemetry();
    recordAggregatedEvent("runtime_error", "/hoje?secret=1");
    recordAggregatedEvent("runtime_error", "/hoje");
    recordAggregatedEvent("api_fallback", "/api/apod");
    const snap = getAggregatedTelemetrySnapshot();
    assert.equal(snap["runtime_error:/hoje"], 2);
    assert.equal(snap["api_fallback:/api/apod"], 1);
    resetAggregatedTelemetry();
  });
});
