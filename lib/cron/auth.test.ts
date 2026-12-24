import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { verifyCronBearerToken } from "./auth.ts";

describe("Autenticação de cron keep-alive e telemetria persistida (Bloqueador 5)", () => {
  it("aceita Bearer token válido e rejeita segredo ausente, token errado ou header malformado", () => {
    assert.deepEqual(
      verifyCronBearerToken("Bearer super-secret-123", "super-secret-123"),
      { ok: true }
    );

    const missingSecret = verifyCronBearerToken("Bearer abc", undefined);
    assert.equal(missingSecret.ok, false);
    if (!missingSecret.ok) assert.equal(missingSecret.status, 503);

    const wrongToken = verifyCronBearerToken(
      "Bearer wrong-token",
      "super-secret-123"
    );
    assert.equal(wrongToken.ok, false);
    if (!wrongToken.ok) assert.equal(wrongToken.status, 401);

    const malformed = verifyCronBearerToken("Basic abc", "super-secret-123");
    assert.equal(malformed.ok, false);
    if (!malformed.ok) assert.equal(malformed.status, 401);

    const absent = verifyCronBearerToken(null, "super-secret-123");
    assert.equal(absent.ok, false);
    if (!absent.ok) assert.equal(absent.status, 401);
  });

  it("valida invariantes de segurança e retenção em 006_persistent_telemetry.sql", () => {
    const sql = fs.readFileSync(
      path.join(
        process.cwd(),
        "supabase/migrations/006_persistent_telemetry.sql"
      ),
      "utf8"
    );
    assert.match(
      sql,
      /ALTER TABLE public\.telemetry_daily_counts ENABLE ROW LEVEL SECURITY/i
    );
    assert.match(
      sql,
      /ALTER TABLE public\.telemetry_error_events ENABLE ROW LEVEL SECURITY/i
    );
    assert.match(
      sql,
      /REVOKE ALL ON FUNCTION public\.record_telemetry_event[\s\S]*?FROM PUBLIC, anon, authenticated/i
    );
    assert.match(
      sql,
      /GRANT EXECUTE ON FUNCTION public\.record_telemetry_event[\s\S]*?TO service_role/i
    );
    assert.match(sql, /SET search_path = ''/i);
    assert.match(sql, /interval '30 days'/i);
    assert.match(sql, /-\s*90\)/i);
  });
});
