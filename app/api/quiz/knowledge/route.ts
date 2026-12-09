import { connection, NextResponse } from "next/server";
import { z } from "zod";
import {
  gradeKnowledgeQuizRound,
  selectKnowledgeQuizRound,
  type KnowledgeQuizMode,
} from "@/lib/quiz/generator";
import { getQuizLevel } from "@/lib/quiz/scoring";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FactDifficulty } from "@/lib/universe/schema";

const SubmitKnowledgeSchema = z.object({
  mode: z.enum(["sistema-solar", "galaxias", "misto"]),
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(3).max(160),
        selectedOption: z.string().trim().min(1).max(200),
      })
    )
    .min(3)
    .max(10),
});

const MIN_INTERVAL_MS = 15_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawMode = searchParams.get("mode");
  const mode: KnowledgeQuizMode =
    rawMode === "galaxias" || rawMode === "misto" ? rawMode : "sistema-solar";

  const rawDiff = searchParams.get("difficulty");
  const difficulty: FactDifficulty | "all" =
    rawDiff === "1" ? 1 : rawDiff === "2" ? 2 : rawDiff === "3" ? 3 : "all";

  const questions = selectKnowledgeQuizRound({
    mode,
    difficulty,
    count: 10,
    seedKey: `${Date.now()}-${Math.random()}`,
  });

  return NextResponse.json({
    ok: true,
    mode,
    difficulty,
    questions,
  });
}

export async function POST(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não está configurado neste ambiente." },
      { status: 503 }
    );
  }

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

  const parsed = SubmitKnowledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Respostas inválidas para validação." },
      { status: 400 }
    );
  }

  const uniqueIds = new Set(parsed.data.answers.map((a) => a.questionId));
  if (uniqueIds.size !== parsed.data.answers.length) {
    return NextResponse.json(
      { ok: false, error: "Perguntas duplicadas na mesma rodada." },
      { status: 400 }
    );
  }

  // Rate limit por usuário no banco
  const windowStartIso = new Date(Date.now() - WINDOW_MS).toISOString();
  const { data: recentAttempts } = await supabase
    .from("quiz_attempts")
    .select("criado_em")
    .eq("user_id", user.id)
    .gte("criado_em", windowStartIso)
    .order("criado_em", { ascending: false })
    .limit(MAX_PER_WINDOW);

  if (recentAttempts && recentAttempts.length > 0) {
    const latestMs = Date.parse(recentAttempts[0].criado_em);
    if (Number.isFinite(latestMs) && Date.now() - latestMs < MIN_INTERVAL_MS) {
      return NextResponse.json(
        {
          ok: false,
          error: "Aguarde alguns segundos antes de enviar outra rodada.",
        },
        { status: 429 }
      );
    }
    if (recentAttempts.length >= MAX_PER_WINDOW) {
      return NextResponse.json(
        {
          ok: false,
          error: "Limite temporário de envios atingido (5 rodadas em 10 min).",
        },
        { status: 429 }
      );
    }
  }

  let graded;
  try {
    graded = gradeKnowledgeQuizRound(parsed.data.answers);
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Erro ao corrigir rodada.",
      },
      { status: 400 }
    );
  }

  // Garante perfil
  const defaultNickname = `explorador_${user.id.replace(/-/g, "").slice(0, 8)}`;
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (!existingProfile) {
    await supabase
      .from("profiles")
      .insert({ id: user.id, nickname: defaultNickname });
  }

  const { error: insertError } = await supabase.from("quiz_attempts").insert({
    user_id: user.id,
    modo: parsed.data.mode,
    pontos: graded.score,
    acertos: graded.correctCount,
    total: graded.totalCount,
    melhor_sequencia_rodada: graded.bestStreak,
  });

  if (insertError) {
    return NextResponse.json(
      { ok: false, error: "Não foi possível registrar a tentativa no banco." },
      { status: 500 }
    );
  }

  const { data: existingProgress } = await supabase
    .from("user_progress")
    .select("pontos_totais, melhor_sequencia, rodadas_concluidas")
    .eq("user_id", user.id)
    .maybeSingle();

  const nextTotal = (existingProgress?.pontos_totais ?? 0) + graded.score;
  const nextBestStreak = Math.max(
    existingProgress?.melhor_sequencia ?? 0,
    graded.bestStreak
  );
  const nextRounds = (existingProgress?.rodadas_concluidas ?? 0) + 1;
  const nextLevel = getQuizLevel(nextTotal);

  const { data: updatedProgress, error: progError } = await supabase
    .from("user_progress")
    .upsert(
      {
        user_id: user.id,
        nivel: nextLevel,
        pontos_totais: nextTotal,
        melhor_sequencia: nextBestStreak,
        rodadas_concluidas: nextRounds,
        atualizado_em: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    )
    .select("nivel, pontos_totais, melhor_sequencia, rodadas_concluidas")
    .single();

  if (progError) {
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
    result: {
      score: graded.score,
      correctCount: graded.correctCount,
      totalCount: graded.totalCount,
      bestStreak: graded.bestStreak,
    },
    progress: updatedProgress,
  });
}
