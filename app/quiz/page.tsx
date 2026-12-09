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
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Quiz — Esse planeta é habitável?",
  description:
    "Avalie dados reais de exoplanetas da NASA para investigar quais mundos poderiam manter água líquida na superfície, com correção educativa e ranking.",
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
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [{ data: userData }, { data: leaderboardData }] = await Promise.all(
        [
          supabase.auth.getUser(),
          supabase.rpc("get_quiz_leaderboard", { limit_count: 20 }),
        ]
      );

      if (Array.isArray(leaderboardData)) {
        initialLeaderboard = leaderboardData as LeaderboardEntry[];
      }

      if (userData.user) {
        const [{ data: profile }, { data: progress }] = await Promise.all([
          supabase
            .from("profiles")
            .select("nickname")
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

        const fallbackNick = `explorador_${userData.user.id.replace(/-/g, "").slice(0, 8)}`;
        initialUser = {
          isAuthenticated: true,
          nickname: profile?.nickname ?? fallbackNick,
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
      <header className="max-w-3xl space-y-2.5">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
          Desafio interativo · Dados reais da NASA
        </p>
        <h1 className="font-display text-4xl leading-[1.08] font-normal tracking-[0.02em] text-white sm:text-5xl">
          Quiz Espacial 3D
        </h1>
        <div aria-hidden="true" className="h-[2px] w-11 bg-cosmos-cyan" />
        <p className="pt-1 text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
          Teste seus conhecimentos sobre exoplanetas habitáveis, Sistema Solar e
          galáxias com visualização 3D e pontuação validada no servidor.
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
