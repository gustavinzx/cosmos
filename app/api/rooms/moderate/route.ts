import { connection, NextResponse } from "next/server";
import { z } from "zod";
import {
  getSquadEmoteById,
  normalizePartyPin,
} from "@/lib/multiplayer/moderation";
import { checkPersistentRateLimit } from "@/lib/multiplayer/room-engine";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ModerateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.enum(["mute", "unmute", "kick"]),
    pin: z.string().trim().min(8).max(16),
    targetUserId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("block"),
    pin: z.string().trim().min(8).max(16),
    targetUserId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("report"),
    pin: z.string().trim().min(8).max(16),
    targetUserId: z.string().uuid(),
    reasonCode: z.enum([
      "apelido-inadequado",
      "spam-emotes",
      "comportamento",
      "outro",
    ]),
  }),
  z.object({
    action: z.literal("emote"),
    pin: z.string().trim().min(8).max(16),
    emoteId: z.string().trim().min(1).max(24),
  }),
]);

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corpo inválido." },
      { status: 400 }
    );
  }

  const parsed = ModerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Ação de moderação inválida." },
      { status: 400 }
    );
  }

  const pin = normalizePartyPin(parsed.data.pin);
  if (!pin) {
    return NextResponse.json(
      { ok: false, error: "Código de sala inválido." },
      { status: 400 }
    );
  }

  if (parsed.data.action === "emote") {
    const emote = getSquadEmoteById(parsed.data.emoteId);
    if (!emote) {
      return NextResponse.json(
        { ok: false, error: "Emote não permitido." },
        { status: 400 }
      );
    }
    const limit = await checkPersistentRateLimit(
      supabase,
      user.id,
      `emote:${pin}`,
      4,
      5
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Muitos sinais enviados. Aguarde." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }
    const { data: me } = await supabase
      .from("room_members")
      .select("is_muted, is_kicked")
      .eq("room_pin", pin)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!me || me.is_kicked || me.is_muted) {
      return NextResponse.json(
        { ok: false, error: "Você não pode enviar sinais nesta sala." },
        { status: 403 }
      );
    }
    return NextResponse.json({ ok: true, emote });
  }

  if (parsed.data.action === "block") {
    if (parsed.data.targetUserId === user.id) {
      return NextResponse.json(
        { ok: false, error: "Você não pode bloquear a si mesmo." },
        { status: 400 }
      );
    }
    const { error } = await supabase.from("room_blocks").upsert(
      {
        room_pin: pin,
        blocker_user_id: user.id,
        blocked_user_id: parsed.data.targetUserId,
      },
      { onConflict: "room_pin,blocker_user_id,blocked_user_id" }
    );
    if (error) {
      return NextResponse.json(
        { ok: false, error: "Não foi possível bloquear este participante." },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, blocked: parsed.data.targetUserId });
  }

  if (parsed.data.action === "report") {
    const limit = await checkPersistentRateLimit(
      supabase,
      user.id,
      "report",
      10,
      300
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Limite de denúncias atingido. Aguarde." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }
    const { error } = await supabase.from("reports").insert({
      room_pin: pin,
      reporter_user_id: user.id,
      target_user_id: parsed.data.targetUserId,
      reason_code: parsed.data.reasonCode,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: "Não foi possível registrar a denúncia." },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, reported: true });
  }

  // mute / unmute / kick — somente anfitrião (protegido também por RLS)
  const patch =
    parsed.data.action === "kick"
      ? { is_kicked: true }
      : { is_muted: parsed.data.action === "mute" };

  const { data: updated, error } = await supabase
    .from("room_members")
    .update(patch)
    .eq("room_pin", pin)
    .eq("user_id", parsed.data.targetUserId)
    .select("user_id, is_muted, is_kicked")
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: "Apenas o anfitrião pode moderar participantes." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, member: updated });
}
