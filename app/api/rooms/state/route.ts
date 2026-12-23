import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { normalizePartyPin } from "@/lib/multiplayer/moderation";
import { checkPersistentRateLimit } from "@/lib/multiplayer/room-engine";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const RoomStateSchema = z.object({
  pin: z.string().trim().min(8).max(16),
  phase: z.enum(["lobby", "question", "reveal", "podium"]),
  roundIdx: z.number().int().min(0).max(20),
});

export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "É necessário estar autenticado." },
      { status: 401 }
    );
  }

  const limit = await checkPersistentRateLimit(
    supabase,
    user.id,
    "room_state",
    20,
    10
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Muitas mudanças de estado em sequência." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corpo inválido." },
      { status: 400 }
    );
  }

  const parsed = RoomStateSchema.safeParse(body);
  const pin = parsed.success ? normalizePartyPin(parsed.data.pin) : "";
  if (!parsed.success || !pin) {
    return NextResponse.json(
      { ok: false, error: "Estado de sala inválido." },
      { status: 400 }
    );
  }

  const serverNowIso = new Date().toISOString();
  const roundStartedAt = parsed.data.phase === "question" ? serverNowIso : null;

  const { data: updated, error } = await supabase
    .from("rooms")
    .update({
      phase: parsed.data.phase,
      round_idx: parsed.data.roundIdx,
      round_started_at: roundStartedAt,
    })
    .eq("pin", pin)
    .eq("host_user_id", user.id)
    .select(
      "pin, topic, track_id, teacher_mode, phase, round_idx, round_started_at, expires_at, host_user_id"
    )
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: "Apenas o anfitrião pode avançar a sala." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    state: {
      pin: updated.pin,
      hostId: updated.host_user_id,
      teacherMode: updated.teacher_mode,
      trackId: updated.track_id,
      phase: updated.phase,
      roundIdx: updated.round_idx,
      roundStartedAt: updated.round_started_at
        ? Date.parse(updated.round_started_at)
        : 0,
      expiresAt: Date.parse(updated.expires_at),
    },
  });
}
