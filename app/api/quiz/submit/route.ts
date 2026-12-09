import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { getExoplanetsCatalog } from "@/lib/nasa/services";
import {
  getQuizLevel,
  gradeQuizRound,
  QUIZ_SCORING_RULES,
} from "@/lib/quiz/scoring";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SubmitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(120),
        choice: z.enum(["candidate", "unlikely", "indeterminate"]),
      })
    )
    .length(QUIZ_SCORING_RULES.roundSize),
});

const MIN_INTERVAL_MS = 15_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;

export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não está configurado neste ambiente." },
      { status: 503 }
    );
  }

  // Autenticação verificada no servidor (nunca confiar em sessão não validada)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "Faça login para salvar seu progresso no servidor." },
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

  const parsed = SubmitQuizSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Envie exatamente 10 respostas válidas para validar a rodada.",
      },
      { status: 400 }
    );
  }

  // Garante que não há slugs duplicados na mesma rodada
  const uniqueSlugs = new Set(parsed.data.answers.map((a) => a.slug));
  if (uniqueSlugs.size !== QUIZ_SCORING_RULES.roundSize) {
    return NextResponse.json(
      {
        ok: false,
        error: "A rodada deve conter 10 exoplanetas distintos.",
      },
      { status: 400 }
    );
  }

  // Limite de taxa por usuário usando o histórico persistido no banco
  const windowStartIso = new Date(Date.now() - WINDOW_MS).toISOString();
  const { data: recentAttempts, error: rateError } = await supabase
    .from("quiz_attempts")
    .select("criado_em")
    .eq("user_id", user.id)
    .gte("criado_em", windowStartIso)
    .order("criado_em", { ascending: false })
    .limit(MAX_PER_WINDOW);

  if (rateError) {
    return NextResponse.json(
      { ok: false, error: "Erro ao verificar limite de envios no servidor." },
      { status: 500 }
    );
  }

  if (recentAttempts && recentAttempts.length > 0) {
    const latestMs = Date.parse(recentAttempts[0].criado_em);
    if (Number.isFinite(latestMs) && Date.now() - latestMs < MIN_INTERVAL_MS) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Aguarde alguns segundos antes de enviar outra rodada concluída.",
        },
        { status: 429 }
      );
    }

    if (recentAttempts.length >= MAX_PER_WINDOW) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Limite temporário de envios atingido (máximo de 5 rodadas a cada 10 minutos).",
        },
        { status: 429 }
      );
    }
  }

  // Recalcula pontuação integralmente no servidor com base no catálogo da NASA
  let graded;
  try {
    const catalog = await getExoplanetsCatalog();
    const bySlug = new Map(catalog.map((planet) => [planet.slug, planet]));
    graded = gradeQuizRound(
      parsed.data.answers,
      (slug) => bySlug.get(slug) ?? null
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Não foi possível validar os exoplanetas da rodada no servidor.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  // Garante existência do perfil (caso usuário tenha sido criado antes do trigger)
  const defaultNickname = `explorador_${user.id.replace(/-/g, "").slice(0, 8)}`;
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, nickname")
    .eq("id", user.id)
    .maybeSingle();

  if (!existingProfile) {
    await supabase.from("profiles").insert({
      id: user.id,
      nickname: defaultNickname,
    });
  }

  const { data: insertedAttempt, error: insertError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: user.id,
      modo: "exoplanetas-habitabilidade",
      pontos: graded.score,
      acertos: graded.correctCount,
      total: graded.totalCount,
      melhor_sequencia_rodada: graded.bestStreak,
    })
    .select("id, pontos, acertos, total, melhor_sequencia_rodada, criado_em")
    .single();

  if (insertError) {
    return NextResponse.json(
      { ok: false, error: "Não foi possível registrar a tentativa no banco." },
      { status: 500 }
    );
  }

  // Atualiza progresso consolidado do usuário
  const { data: existingProgress } = await supabase
    .from("user_progress")
    .select("pontos_totais, melhor_sequencia, rodadas_concluidas")
    .eq("user_id", user.id)
    .maybeSingle();

  const nextTotalPoints = (existingProgress?.pontos_totais ?? 0) + graded.score;
  const nextBestStreak = Math.max(
    existingProgress?.melhor_sequencia ?? 0,
    graded.bestStreak
  );
  const nextRounds = (existingProgress?.rodadas_concluidas ?? 0) + 1;
  const nextLevel = getQuizLevel(nextTotalPoints);

  const { data: updatedProgress, error: progressError } = await supabase
    .from("user_progress")
    .upsert(
      {
        user_id: user.id,
        nivel: nextLevel,
        pontos_totais: nextTotalPoints,
        melhor_sequencia: nextBestStreak,
        rodadas_concluidas: nextRounds,
        atualizado_em: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select("nivel, pontos_totais, melhor_sequencia, rodadas_concluidas")
    .single();

  if (progressError) {
    return NextResponse.json(
      {
        ok: false,
        error: "Tentativa salva, mas falha ao atualizar progresso.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    attempt: insertedAttempt,
    result: {
      score: graded.score,
      correctCount: graded.correctCount,
      totalCount: graded.totalCount,
      bestStreak: graded.bestStreak,
    },
    progress: updatedProgress,
  });
}
