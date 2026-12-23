import { connection, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateDefaultNickname,
  normalizePartyPin,
  sanitizeNickname,
} from "@/lib/multiplayer/moderation";
import { checkPersistentRateLimit } from "@/lib/multiplayer/room-engine";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const JoinRoomSchema = z.object({
  pin: z.string().trim().min(8).max(16),
  nickname: z.string().trim().max(24).optional(),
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
      { ok: false, error: "Faça login para entrar em uma sala privada." },
      { status: 401 }
    );
  }

  const limit = await checkPersistentRateLimit(
    supabase,
    user.id,
    "room_join",
    20,
    60
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Muitas tentativas de entrada. Aguarde." },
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

  const parsed = JoinRoomSchema.safeParse(body);
  const pin = parsed.success ? normalizePartyPin(parsed.data.pin) : "";
  if (!pin) {
    return NextResponse.json(
      { ok: false, error: "Código de sala inválido (mínimo 8 caracteres)." },
      { status: 400 }
    );
  }

  // Checa existência e validade da sala no servidor (antes de inserir membro)
  const admin = createSupabaseAdminClient();
  const roomQueryClient = admin ?? supabase;
  const { data: room } = await roomQueryClient
    .from("rooms")
    .select(
      "pin, topic, kind, track_id, teacher_mode, phase, round_idx, round_started_at, expires_at, host_user_id"
    )
    .eq("pin", pin)
    .maybeSingle();

  if (!room) {
    return NextResponse.json(
      { ok: false, error: "Sala não encontrada." },
      { status: 404 }
    );
  }

  if (Date.now() > Date.parse(room.expires_at)) {
    return NextResponse.json(
      { ok: false, error: "Esta sala já expirou." },
      { status: 410 }
    );
  }

  const { data: existing } = await supabase
    .from("room_members")
    .select("role, is_kicked, nickname, score, is_muted")
    .eq("room_pin", pin)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing?.is_kicked) {
    return NextResponse.json(
      { ok: false, error: "Você foi removido desta sala pelo anfitrião." },
      { status: 403 }
    );
  }

  const nickname = sanitizeNickname(
    parsed.data?.nickname ??
      existing?.nickname ??
      generateDefaultNickname(user.id)
  );

  if (!existing) {
    const { error: insertErr } = await supabase.from("room_members").insert({
      room_pin: pin,
      user_id: user.id,
      nickname,
      role: room.host_user_id === user.id ? "host" : "player",
      score: 0,
      is_muted: false,
      is_kicked: false,
    });
    if (insertErr) {
      return NextResponse.json(
        { ok: false, error: "Não foi possível entrar na sala agora." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    room: {
      pin: room.pin,
      topic: room.topic,
      kind: room.kind,
      trackId: room.track_id,
      teacherMode: room.teacher_mode,
      phase: room.phase,
      roundIdx: room.round_idx,
      roundStartedAt: room.round_started_at,
      expiresAt: room.expires_at,
      hostUserId: room.host_user_id,
    },
    self: {
      userId: user.id,
      nickname,
      role:
        existing?.role ?? (room.host_user_id === user.id ? "host" : "player"),
      score: existing?.score ?? 0,
      isMuted: existing?.is_muted ?? false,
    },
  });
}
