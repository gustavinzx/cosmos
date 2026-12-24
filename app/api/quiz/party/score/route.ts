import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { normalizePartyPin } from "@/lib/multiplayer/moderation";
import {
  checkPersistentRateLimit,
  evaluateAuthoritativeAnswer,
} from "@/lib/multiplayer/room-engine";
import { buildKahootDeck } from "@/lib/study/cosmos-academy";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Nota de segurança (Bloqueador 2): `elapsedMs` NÃO é aceito nem confiado do cliente.
const PartyScoreRequestSchema = z.object({
  roomCode: z.string().trim().min(8).max(16),
  roundIdx: z.number().int().min(0).max(20),
  chosenIndex: z.number().int().min(-1).max(3),
});

/**
 * Pontuação 100% autoritativa no servidor (Bloqueador 2):
 * - Exige sessão autenticada e participação ativa na sala (`room_members`).
 * - Calcula o tempo decorrido exclusivamente pelo relógio do servidor
 *   (`now - rooms.round_started_at`).
 * - Impede reenvio via chave primária `(room_pin, user_id, round_idx)`.
 * - Atualiza e retorna o placar acumulado vindo do banco (não do cliente).
 */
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
      { ok: false, error: "É necessário estar autenticado para pontuar." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const parsed = PartyScoreRequestSchema.safeParse(body);
  const pin = parsed.success ? normalizePartyPin(parsed.data.roomCode) : "";
  if (!parsed.success || !pin) {
    return NextResponse.json(
      { ok: false, error: "Parâmetros de resposta inválidos." },
      { status: 400 }
    );
  }

  const limit = await checkPersistentRateLimit(
    supabase,
    user.id,
    `answer:${pin}`,
    20,
    30
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Muitas tentativas de resposta. Aguarde." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const [{ data: room }, { data: member }, { data: existingAnswer }] =
    await Promise.all([
      supabase
        .from("rooms")
        .select("pin, track_id, phase, round_idx, round_started_at, expires_at")
        .eq("pin", pin)
        .maybeSingle(),
      supabase
        .from("room_members")
        .select("user_id, score, is_kicked")
        .eq("room_pin", pin)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("room_answers")
        .select("round_idx")
        .eq("room_pin", pin)
        .eq("user_id", user.id)
        .eq("round_idx", parsed.data.roundIdx)
        .maybeSingle(),
    ]);

  if (!room || !member) {
    return NextResponse.json(
      { ok: false, error: "Acesso negado: você não é membro desta sala." },
      { status: 403 }
    );
  }

  if (parsed.data.roundIdx !== room.round_idx) {
    return NextResponse.json(
      { ok: false, error: "Esta rodada não é a rodada ativa da sala." },
      { status: 409 }
    );
  }

  const deck = buildKahootDeck(room.pin, room.track_id as "misto");
  const question = deck[room.round_idx];
  if (!question) {
    return NextResponse.json(
      { ok: false, error: "Rodada fora do baralho desta sala." },
      { status: 404 }
    );
  }

  const evalRes = evaluateAuthoritativeAnswer({
    roomPhase: room.phase,
    roomRoundIdx: room.round_idx,
    roomExpiresAtMs: Date.parse(room.expires_at),
    roundStartedAtMs: room.round_started_at
      ? Date.parse(room.round_started_at)
      : null,
    nowMs: Date.now(),
    isMember: true,
    isKicked: Boolean(member.is_kicked),
    alreadyAnswered: Boolean(existingAnswer),
    chosenIndex: parsed.data.chosenIndex,
    correctIndex: question.correctIndex,
  });

  if (!evalRes.ok) {
    return NextResponse.json(
      { ok: false, error: evalRes.error },
      { status: evalRes.status }
    );
  }

  const { error: insertErr } = await supabase.from("room_answers").insert({
    room_pin: room.pin,
    user_id: user.id,
    round_idx: room.round_idx,
    chosen_index: parsed.data.chosenIndex,
    is_correct: evalRes.isCorrect,
    points_earned: evalRes.pointsEarned,
  });

  if (insertErr) {
    return NextResponse.json(
      { ok: false, error: "Resposta já registrada para esta rodada." },
      { status: 409 }
    );
  }

  const totalScore = (member.score ?? 0) + evalRes.pointsEarned;
  const admin = createSupabaseAdminClient();
  const writer = admin ?? supabase;
  await writer
    .from("room_members")
    .update({ score: totalScore })
    .eq("room_pin", room.pin)
    .eq("user_id", user.id);

  return NextResponse.json({
    ok: true,
    correct: evalRes.isCorrect,
    correctIndex: question.correctIndex,
    pointsEarned: evalRes.pointsEarned,
    totalScore,
    elapsedMsServer: evalRes.elapsedMsServer,
    explanation: question.explanation,
    source: question.source,
    roundCount: deck.length,
  });
}
