import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { generateDefaultNickname } from "../multiplayer/moderation.ts";

describe("Segurança Supabase e RLS (Bloqueador 1)", () => {
  it("gera apelido padrão amigável sem expor e-mail nem UUID bruto", () => {
    const nick = generateDefaultNickname(
      "123e4567-e89b-12d3-a456-426614174000"
    );
    assert.match(
      nick,
      /^Astronauta (Azul|Dourado|Coral|Verde|Celeste|Prata) \d{2}$/
    );
    assert.ok(!nick.includes("@"));
  });

  it("valida invariantes da migration 003_security_hardening.sql", () => {
    const sql = fs.readFileSync(
      path.join(
        process.cwd(),
        "supabase/migrations/003_security_hardening.sql"
      ),
      "utf8"
    );
    assert.match(sql, /ranking_opt_in boolean NOT NULL DEFAULT false/i);
    assert.match(
      sql,
      /REVOKE ALL ON FUNCTION public\.upsert_apod_cache\([\s\S]*?FROM PUBLIC, anon, authenticated/i
    );
    assert.match(
      sql,
      /REVOKE ALL ON FUNCTION public\.get_quiz_leaderboard\(integer\) FROM PUBLIC, anon, authenticated/i
    );
    assert.match(
      sql,
      /GRANT EXECUTE ON FUNCTION public\.upsert_apod_cache[\s\S]*?TO service_role/i
    );
    assert.match(
      sql,
      /GRANT EXECUTE ON FUNCTION public\.get_quiz_leaderboard[\s\S]*?TO service_role/i
    );
    assert.match(sql, /SET search_path = ''/i);
    assert.match(sql, /p\.ranking_opt_in = true/i);
  });

  it("confirma que `anon` NÃO consegue executar RPCs privilegiadas quando env está presente", async () => {
    const envPath = path.join(process.cwd(), ".env.local");
    let url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    let anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if ((!url || !anonKey) && fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
      for (const line of lines) {
        if (line.startsWith("NEXT_PUBLIC_SUPABASE_URL=")) {
          url = line.slice("NEXT_PUBLIC_SUPABASE_URL=".length).trim();
        }
        if (line.startsWith("NEXT_PUBLIC_SUPABASE_ANON_KEY=")) {
          anonKey = line.slice("NEXT_PUBLIC_SUPABASE_ANON_KEY=".length).trim();
        }
      }
    }

    if (!url || !anonKey) {
      return;
    }

    const resApod = await fetch(`${url}/rest/v1/rpc/upsert_apod_cache`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_apod_date: "2026-12-23",
        p_title: "Tentativa anon",
        p_explanation: "Teste de bloqueio",
        p_media_type: "image",
        p_url: "https://apod.nasa.gov/apod/image/test.jpg",
      }),
    });
    assert.ok(
      resApod.status === 401 ||
        resApod.status === 403 ||
        resApod.status === 404,
      `upsert_apod_cache deveria bloquear anon, retornou HTTP ${resApod.status}`
    );

    const resLb = await fetch(`${url}/rest/v1/rpc/get_quiz_leaderboard`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ limit_count: 5 }),
    });
    assert.ok(
      resLb.status === 401 || resLb.status === 403 || resLb.status === 404,
      `get_quiz_leaderboard deveria bloquear anon, retornou HTTP ${resLb.status}`
    );
  });
});
