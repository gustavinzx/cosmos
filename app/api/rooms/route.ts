import { connection, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateDefaultNickname,
  generatePartyPin,
  normalizePartyPin,
  sanitizeNickname,
} from "@/lib/multiplayer/moderation";
import { checkPersistentRateLimit } from "@/lib/multiplayer/room-engine";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const CreateRoomSchema = z.object({
  kind: z.enum(["kahoot", "squad"]).default("kahoot"),
  trackId: z
    .enum([
      "misto",
      "sistema-solar",
      "cosmologia",
      "mitos-fakes",
      "astrobiologia",
    ])
    .default("misto"),
  teacherMode: z.boolean().default(false),
  nickname: z.string().trim().max(24).optional(),
});

export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado neste ambiente." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "Faça login para criar uma sala privada." },
      { status: 401 }
    );
  }

  const limit = await checkPersistentRateLimit(
    supabase,
    user.id,
    "room_create",
    10,
    300
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Muitas salas criadas recentemente. Aguarde." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = CreateRoomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Parâmetros de sala inválidos." },
      { status: 400 }
    );
  }

  const pin = generatePartyPin(8);
  const topic = `cosmos-room:${pin}`;
  const nickname = sanitizeNickname(
    parsed.data.nickname ?? generateDefaultNickname(user.id)
  );
  const expiresAt = new Date(Date.now() + 30 * 60_000).toISOString();

  const { error: roomError } = await supabase.from("rooms").insert({
    pin,
    kind: parsed.data.kind,
    host_user_id: user.id,
    topic,
    track_id: parsed.data.trackId,
    teacher_mode: parsed.data.teacherMode,
    phase: "lobby",
    round_idx: 0,
    expires_at: expiresAt,
  });

  if (roomError) {
    return NextResponse.json(
      { ok: false, error: "Não foi possível criar a sala agora." },
      { status: 500 }
    );
  }

  const { error: memberError } = await supabase.from("room_members").insert({
    room_pin: pin,
    user_id: user.id,
    nickname,
    role: "host",
    score: 0,
    is_muted: false,
    is_kicked: false,
  });

  if (memberError) {
    return NextResponse.json(
      { ok: false, error: "Sala criada, mas falha ao registrar anfitrião." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    room: {
      pin,
      topic,
      kind: parsed.data.kind,
      trackId: parsed.data.trackId,
      teacherMode: parsed.data.teacherMode,
      phase: "lobby",
      roundIdx: 0,
      roundStartedAt: null,
      expiresAt,
      hostUserId: user.id,
    },
    self: {
      userId: user.id,
      nickname,
      role: "host",
    },
  });
}

export async function GET(request: Request) {
  await connection();

  const pinParam = new URL(request.url).searchParams.get("pin") ?? "";
  const pin = normalizePartyPin(pinParam);
  if (!pin) {
    return NextResponse.json(
      { ok: false, error: "Código da sala inválido (mínimo 8 caracteres)." },
      { status: 400 }
    );
  }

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

  const { data: room } = await supabase
    .from("rooms")
    .select(
      "pin, topic, kind, track_id, teacher_mode, phase, round_idx, round_started_at, expires_at, host_user_id"
    )
    .eq("pin", pin)
    .maybeSingle();

  if (!room) {
    return NextResponse.json(
      { ok: false, error: "Sala não encontrada ou acesso negado." },
      { status: 404 }
    );
  }

  const [{ data: members }, { data: blocks }] = await Promise.all([
    supabase
      .from("room_members")
      .select("user_id, nickname, role, score, is_muted, is_kicked, joined_at")
      .eq("room_pin", pin)
      .order("joined_at", { ascending: true }),
    supabase
      .from("room_blocks")
      .select("blocked_user_id")
      .eq("room_pin", pin)
      .eq("blocker_user_id", user.id),
  ]);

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
    members: (members ?? []).filter((m) => !m.is_kicked),
    blockedUserIds: (blocks ?? []).map((b) => b.blocked_user_id),
  });
}
