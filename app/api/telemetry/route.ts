import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { createSlidingWindowLimiter } from "@/lib/api/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  recordAggregatedEvent,
  sanitizeRoutePath,
  scrubPersonalData,
} from "@/lib/telemetry/privacy";

const TelemetrySchema = z.object({
  kind: z.enum(["runtime_error", "api_fallback", "feature_used"]),
  route: z.string().trim().min(1).max(120),
  message: z.string().max(400).optional(),
  digest: z.string().max(64).optional(),
});

const telemetryLimiter = createSlidingWindowLimiter({
  maxRequests: 30,
  windowMs: 60_000,
  maxBuckets: 200,
});

/**
 * Endpoint de telemetria agregada privada (Bloco 1 v1.0 + Bloqueador 5).
 * Nunca lê cookies, IP ou User-Agent; remove qualquer padrão de PII antes de
 * contabilizar em memória e persistir no Supabase via RPC restrita ao servidor.
 */
export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload inválido." },
      { status: 400 }
    );
  }

  const parsed = TelemetrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Campos de telemetria inválidos." },
      { status: 400 }
    );
  }

  const safeRoute = sanitizeRoutePath(parsed.data.route);
  const limit = telemetryLimiter.check(`${parsed.data.kind}:${safeRoute}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Limite temporário atingido." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  recordAggregatedEvent(parsed.data.kind, safeRoute);

  const cleanMsg =
    parsed.data.kind === "runtime_error" && parsed.data.message
      ? scrubPersonalData(parsed.data.message, 220)
      : undefined;
  const cleanDigest =
    parsed.data.kind === "runtime_error" && parsed.data.digest
      ? scrubPersonalData(parsed.data.digest, 48)
      : undefined;

  if (cleanMsg) {
    console.warn("[cosmos-telemetry]", {
      route: safeRoute,
      digest: cleanDigest,
      message: cleanMsg,
    });
  }

  let persisted = false;
  try {
    const admin = createSupabaseAdminClient();
    if (admin) {
      const { error } = await admin.rpc("record_telemetry_event", {
        p_kind: parsed.data.kind,
        p_route: safeRoute,
        p_message: cleanMsg ?? null,
        p_digest: cleanDigest ?? null,
      });
      persisted = !error;
    }
  } catch {
    // Falha de persistência nunca pode quebrar a resposta da telemetria.
  }

  return NextResponse.json(
    { ok: true, accepted: true, persisted },
    { status: 202 }
  );
}
