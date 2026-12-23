import type { SupabaseClient } from "@supabase/supabase-js";

export const ROUND_DURATION_MS = 15_000;
export const MIN_CORRECT_POINTS = 400;
export const MAX_SPEED_BONUS = 600;

export interface AuthoritativeAnswerInput {
  roomPhase: string;
  roomRoundIdx: number;
  roomExpiresAtMs: number;
  roundStartedAtMs: number | null;
  nowMs: number;
  isMember: boolean;
  isKicked: boolean;
  alreadyAnswered: boolean;
  chosenIndex: number;
  correctIndex: number;
}

export type AuthoritativeAnswerResult =
  | {
      ok: true;
      isCorrect: boolean;
      timedOut: boolean;
      pointsEarned: number;
      elapsedMsServer: number;
    }
  | {
      ok: false;
      status: 403 | 409 | 410;
      error: string;
    };

/**
 * Avaliação 100% autoritativa no servidor:
 * - Rejeita não-membros, expulsos, salas expiradas, rodadas inativas e reenvios.
 * - Calcula o tempo decorrido EXCLUSIVAMENTE pelo relógio do servidor
 *   (`nowMs - roundStartedAtMs`), impedindo adulteração de `elapsedMs` pelo cliente.
 */
export function evaluateAuthoritativeAnswer(
  input: AuthoritativeAnswerInput
): AuthoritativeAnswerResult {
  if (!input.isMember) {
    return {
      ok: false,
      status: 403,
      error: "Acesso negado: você não é membro desta sala.",
    };
  }
  if (input.isKicked) {
    return {
      ok: false,
      status: 403,
      error: "Você foi removido desta sala pelo anfitrião.",
    };
  }
  if (input.nowMs > input.roomExpiresAtMs) {
    return {
      ok: false,
      status: 410,
      error: "Esta sala expirou.",
    };
  }
  if (input.roomPhase !== "question" || input.roundStartedAtMs === null) {
    return {
      ok: false,
      status: 409,
      error: "Esta rodada não está aberta para respostas.",
    };
  }
  if (input.alreadyAnswered) {
    return {
      ok: false,
      status: 409,
      error: "Você já respondeu a esta rodada.",
    };
  }

  const rawElapsed = Math.max(0, input.nowMs - input.roundStartedAtMs);
  const clampedElapsed = Math.min(ROUND_DURATION_MS, rawElapsed);
  const timedOut = input.chosenIndex === -1 || rawElapsed >= ROUND_DURATION_MS;
  const isCorrect = !timedOut && input.chosenIndex === input.correctIndex;
  const remainingRatio = Math.max(0, 1 - clampedElapsed / ROUND_DURATION_MS);
  const pointsEarned = isCorrect
    ? Math.round(MIN_CORRECT_POINTS + remainingRatio * MAX_SPEED_BONUS)
    : 0;

  return {
    ok: true,
    isCorrect,
    timedOut,
    pointsEarned,
    elapsedMsServer: rawElapsed,
  };
}

/**
 * Rate-limit persistente no Postgres (`public.api_rate_limits`),
 * resistente a cold starts serverless.
 */
export async function checkPersistentRateLimit(
  supabase: SupabaseClient,
  bucketKey: string,
  action: string,
  maxHits: number,
  windowSec: number,
  nowMs = Date.now()
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const windowMs = windowSec * 1000;
  const startMs = Math.floor(nowMs / windowMs) * windowMs;
  const windowStartIso = new Date(startMs).toISOString();
  const retryAfterSec = Math.max(
    1,
    Math.ceil((startMs + windowMs - nowMs) / 1000)
  );

  const { data: existing } = await supabase
    .from("api_rate_limits")
    .select("hit_count")
    .eq("bucket_key", bucketKey)
    .eq("action", action)
    .eq("window_start", windowStartIso)
    .maybeSingle();

  const currentCount = existing?.hit_count ?? 0;
  if (currentCount >= maxHits) {
    return { allowed: false, retryAfterSec };
  }

  if (existing) {
    await supabase
      .from("api_rate_limits")
      .update({ hit_count: currentCount + 1 })
      .eq("bucket_key", bucketKey)
      .eq("action", action)
      .eq("window_start", windowStartIso);
  } else {
    await supabase.from("api_rate_limits").insert({
      bucket_key: bucketKey,
      action,
      window_start: windowStartIso,
      hit_count: 1,
    });
  }

  return { allowed: true, retryAfterSec: 0 };
}
