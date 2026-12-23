import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import type { LeaderboardEntry } from "@/app/api/quiz/leaderboard/route";
import { KnowledgeQuizHub } from "@/components/quiz/KnowledgeQuizHub";
import type { QuizUserSnapshot } from "@/components/quiz/QuizAuthPanel";
import { Container, Skeleton } from "@/components/ui";
import { getExoplanetsCatalog } from "@/lib/nasa/services";
import { selectBalancedQuizRound } from "@/lib/quiz/round-builder";
import { QUIZ_SCORING_RULES, type QuizLevel } from "@/lib/quiz/scoring";
import { generateDefaultNickname } from "@/lib/multiplayer/moderation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Quiz Espacial 3D — Teste seus conhecimentos sobre o universo",
  description:
    "Responda perguntas incríveis sobre astronomia, exoplanetas habitáveis, Sistema Solar e galáxias com correção educativa e ranking global.",
};

interface QuizPageProps {
  searchParams: Promise<{ authError?: string }>;
}

async function QuizContent({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  await connection();

  const resolvedParams = await searchParams;
  const supabaseEnabled = isSupabaseConfigured();

  let planets = null;
  let loadError: string | null = null;
  try {
    const catalog = await getExoplanetsCatalog();
    planets = selectBalancedQuizRound(catalog, QUIZ_SCORING_RULES.roundSize);
  } catch {
    loadError =
      "Não foi possível carregar exoplanetas do NASA Exoplanet Archive agora. Recarregue a página em instantes.";
  }

  let initialUser: QuizUserSnapshot | null = null;
  let initialLeaderboard: LeaderboardEntry[] = [];

  if (supabaseEnabled) {
    const admin = createSupabaseAdminClient();
    const supabase = await createSupabaseServerClient();
    const leaderboardPromise = admin
      ? admin.rpc("get_quiz_leaderboard", { limit_count: 20 })
      : Promise.resolve({ data: null });

    if (supabase) {
      const [{ data: userData }, { data: leaderboardData }] = await Promise.all(
        [supabase.auth.getUser(), leaderboardPromise]
      );

      if (Array.isArray(leaderboardData)) {
        initialLeaderboard = leaderboardData as LeaderboardEntry[];
      }

      if (userData.user) {
        const [{ data: profile }, { data: progress }] = await Promise.all([
          supabase
            .from("profiles")
            .select("nickname, ranking_opt_in")
            .eq("id", userData.user.id)
            .maybeSingle(),
          supabase
            .from("user_progress")
            .select(
              "nivel, pontos_totais, melhor_sequencia, rodadas_concluidas"
            )
            .eq("user_id", userData.user.id)
            .maybeSingle(),
        ]);

        const fallbackNick = generateDefaultNickname(userData.user.id);
        initialUser = {
          isAuthenticated: true,
          nickname: profile?.nickname ?? fallbackNick,
          rankingOptIn: Boolean(profile?.ranking_opt_in),
          nivel: (progress?.nivel as QuizLevel | undefined) ?? "Iniciante",
          pontosTotais: progress?.pontos_totais ?? 0,
          melhorSequencia: progress?.melhor_sequencia ?? 0,
          rodadasConcluidas: progress?.rodadas_concluidas ?? 0,
        };
      }
    }
  }

  if (loadError || !planets || planets.length === 0) {
    return (
      <div
        role="alert"
        className="border-l-2 border-cosmos-danger py-2 pl-4 text-sm text-cosmos-text-muted"
      >
        <p className="font-mono text-xs text-cosmos-danger">
          CATÁLOGO DE EXOPLANETAS INDISPONÍVEL
        </p>
        <p className="mt-2">
          {loadError ??
            "Não encontramos planetas suficientes para iniciar o quiz."}
        </p>
      </div>
    );
  }

  return (
    <KnowledgeQuizHub
      initialExoplanets={planets}
      initialUser={initialUser}
      initialLeaderboard={initialLeaderboard}
      supabaseEnabled={supabaseEnabled}
      authCallbackError={Boolean(resolvedParams.authError)}
    />
  );
}

function QuizSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton
        variant="block"
        className="h-16 w-full"
        label="Carregando quiz..."
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Skeleton variant="block" className="h-80 w-full lg:col-span-6" />
        <Skeleton variant="block" className="h-80 w-full lg:col-span-6" />
      </div>
    </div>
  );
}

export default function QuizPage({ searchParams }: QuizPageProps) {
  return (
    <Container as="section" className="py-8 sm:py-10">
      <header className="max-w-reading space-y-2">
        <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
          Quiz Espacial 3D
        </h1>
        <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
          Teste seus conhecimentos sobre o universo
        </p>
      </header>

      <div className="mt-6">
        <Suspense fallback={<QuizSkeleton />}>
          <QuizContent searchParams={searchParams} />
        </Suspense>
      </div>
    </Container>
  );
}
