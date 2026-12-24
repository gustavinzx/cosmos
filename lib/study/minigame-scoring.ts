import { isS3MinigameId, type S3MinigameId } from "./minigame-contract.ts";

export interface MinigameScoreSubmission {
  gameId: unknown;
  acertos: unknown;
  total: unknown;
  durationSec: unknown;
}

export interface VerifiedMinigameScore {
  gameId: S3MinigameId;
  acertos: number;
  total: number;
  durationSec: number;
  pontos: number;
  xpGranted: number;
  won: boolean;
  recordedAt: string;
}

export type MinigameValidationResult =
  { ok: true; value: VerifiedMinigameScore } | { ok: false; error: string };

/**
 * Valida e recalcula pontuação e XP de mini-jogos exclusivamente no servidor.
 * Nunca confia no campo `pontos` enviado pelo navegador.
 */
export function validateMinigameSubmission(
  raw: unknown,
  nowIso = new Date().toISOString()
): MinigameValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Corpo inválido." };
  }
  const input = raw as MinigameScoreSubmission;
  if (typeof input.gameId !== "string" || !isS3MinigameId(input.gameId)) {
    return { ok: false, error: "Identificador de mini-jogo inválido." };
  }

  const total = Number(input.total);
  const acertos = Number(input.acertos);
  const durationSec = Number(input.durationSec);

  if (!Number.isInteger(total) || total < 1 || total > 20) {
    return { ok: false, error: "Total de rodadas fora da faixa permitida." };
  }
  if (!Number.isInteger(acertos) || acertos < 0 || acertos > total) {
    return {
      ok: false,
      error: "Número de acertos inconsistente com o total.",
    };
  }
  if (!Number.isFinite(durationSec) || durationSec < 3 || durationSec > 600) {
    return { ok: false, error: "Duração fora do intervalo válido (3–600 s)." };
  }

  const accuracy = acertos / total;
  const speedBonus = Math.round(Math.max(0, 1 - durationSec / 120) * 200);
  const pontos = Math.max(
    0,
    Math.min(
      1000,
      Math.round(accuracy * 800 + (accuracy >= 0.5 ? speedBonus : 0))
    )
  );
  const won = accuracy >= 0.6;
  const xpGranted = won
    ? Math.min(50, 25 + Math.round(accuracy * 25))
    : Math.max(10, Math.round(accuracy * 20));

  return {
    ok: true,
    value: {
      gameId: input.gameId,
      acertos,
      total,
      durationSec: Math.round(durationSec),
      pontos,
      xpGranted,
      won,
      recordedAt: nowIso,
    },
  };
}
