import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { createSlidingWindowLimiter } from "@/lib/api/rate-limit";
import { buildKahootDeck } from "@/lib/study/cosmos-academy";

const ROUND_DURATION_MS = 15_000;
const MIN_CORRECT_POINTS = 400;
const MAX_SPEED_BONUS = 600;

const partyScoreLimiter = createSlidingWindowLimiter({
  maxRequests: 120,
  windowMs: 60_000,
  maxBuckets: 400,
});

const PartyScoreRequestSchema = z.object({
  roomCode: z.string().trim().min(3).max(16),
  trackId: z.enum([
    "misto",
    "sistema-solar",
    "cosmologia",
    "mitos-fakes",
    "astrobiologia",
  ]),
  roundIdx: z.number().int().min(0).max(20),
  chosenIndex: z.number().int().min(-1).max(3),
  elapsedMs: z.number().finite().min(0).max(60_000),
});

/**
 * Pontuação autoritativa do Quiz ao Vivo (M6).
 * O cliente envia apenas a resposta e o tempo; o servidor reconstrói o baralho determinístico
 * e calcula acerto e pontos para impedir adulteração pelo navegador.
 */
export async function POST(request: Request) {
  await connection();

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
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Parâmetros de resposta inválidos." },
      { status: 400 }
    );
  }

  const { roomCode, trackId, roundIdx, chosenIndex, elapsedMs } = parsed.data;
  const normalizedCode = roomCode.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (normalizedCode.length < 3) {
    return NextResponse.json(
      { ok: false, error: "Código da sala inválido." },
      { status: 400 }
    );
  }

  const limit = partyScoreLimiter.check(normalizedCode);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Muitas requisições nesta sala. Aguarde um instante.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  const deck = buildKahootDeck(normalizedCode, trackId);
  const question = deck[roundIdx];
  if (!question) {
    return NextResponse.json(
      { ok: false, error: "Rodada fora do baralho desta sala." },
      { status: 404 }
    );
  }

  const clampedElapsedMs = Math.min(ROUND_DURATION_MS, Math.max(0, elapsedMs));
  const timedOut = chosenIndex === -1 || clampedElapsedMs >= ROUND_DURATION_MS;
  const correct = !timedOut && chosenIndex === question.correctIndex;
  const remainingRatio = Math.max(0, 1 - clampedElapsedMs / ROUND_DURATION_MS);
  const pointsEarned = correct
    ? Math.round(MIN_CORRECT_POINTS + remainingRatio * MAX_SPEED_BONUS)
    : 0;

  return NextResponse.json({
    ok: true,
    correct,
    correctIndex: question.correctIndex,
    pointsEarned,
    explanation: question.explanation,
    source: question.source,
    roundCount: deck.length,
  });
}
