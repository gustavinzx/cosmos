import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isExpiredForRetention,
  LOCAL_STORAGE_ITEMS,
  RETENTION_RULES,
} from "./retention.ts";

describe("Política de retenção e privacidade (Bloqueador 3)", () => {
  it("define prazos finitos para salas, rate limits, denúncias e tentativas de quiz", () => {
    const rooms = RETENTION_RULES.find((r) => r.id === "rooms");
    const rateLimits = RETENTION_RULES.find((r) => r.id === "api_rate_limits");
    const reports = RETENTION_RULES.find((r) => r.id === "reports");
    const attempts = RETENTION_RULES.find((r) => r.id === "quiz_attempts");

    assert.ok(rooms && Number.isFinite(rooms.maxAgeMs));
    assert.ok(rateLimits && Number.isFinite(rateLimits.maxAgeMs));
    assert.ok(reports && reports.maxAgeMs === 90 * 24 * 60 * 60 * 1000);
    assert.ok(attempts && attempts.maxAgeMs === 180 * 24 * 60 * 60 * 1000);
  });

  it("identifica corretamente registros vencidos para expurgo", () => {
    const now = Date.parse("2026-12-23T12:00:00.000Z");
    const dayMs = 24 * 60 * 60 * 1000;

    assert.equal(
      isExpiredForRetention("2026-09-01T12:00:00.000Z", 90 * dayMs, now),
      true
    );
    assert.equal(
      isExpiredForRetention("2026-12-20T12:00:00.000Z", 90 * dayMs, now),
      false
    );
    assert.equal(
      isExpiredForRetention(
        "2020-01-01T00:00:00.000Z",
        Number.POSITIVE_INFINITY,
        now
      ),
      false
    );
  });

  it("documenta armazenamento local no navegador sem chaves de segredo", () => {
    assert.ok(LOCAL_STORAGE_ITEMS.length >= 4);
    for (const item of LOCAL_STORAGE_ITEMS) {
      assert.ok(!/token|secret|password|key/i.test(item.key));
    }
  });
});
