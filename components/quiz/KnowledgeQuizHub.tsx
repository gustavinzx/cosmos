"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { LeaderboardEntry } from "@/app/api/quiz/leaderboard/route";
import { HabitabilityQuiz } from "@/components/quiz/HabitabilityQuiz";
import {
  QuizAuthPanel,
  type QuizUserSnapshot,
} from "@/components/quiz/QuizAuthPanel";
import { QuizLeaderboard } from "@/components/quiz/QuizLeaderboard";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import type {
  GeneratedQuizAnswer,
  GeneratedQuizQuestion,
  KnowledgeQuizMode,
} from "@/lib/quiz/generator";
import {
  calculateQuestionPoints,
  getQuizLevel,
  type QuizLevel,
} from "@/lib/quiz/scoring";
import type { FactDifficulty } from "@/lib/universe/schema";
import type { Exoplanet } from "@/types/nasa";

type QuizHubMode = "exoplanetas" | KnowledgeQuizMode;

interface KnowledgeAnswerItem {
  question: GeneratedQuizQuestion;
  selectedOption: string;
  isCorrect: boolean;
  pointsEarned: number;
}

const MODE_TABS: Array<{ id: QuizHubMode; label: string; subtitle: string }> = [
  {
    id: "exoplanetas",
    label: "Exoplanetas",
    subtitle: "Habitabilidade (10 planetas)",
  },
  {
    id: "sistema-solar",
    label: "Sistema Solar",
    subtitle: "Sol, planetas, luas e anões",
  },
  {
    id: "galaxias",
    label: "Galáxias",
    subtitle: "Via Láctea, Grupo Local e além",
  },
  {
    id: "misto",
    label: "Misto",
    subtitle: "Toda a base de conhecimento",
  },
];

const DIFFICULTY_TABS: Array<{
  value: FactDifficulty | "all";
  label: string;
}> = [
  { value: "all", label: "Todos os níveis" },
  { value: 1, label: "Iniciante" },
  { value: 2, label: "Explorador" },
  { value: 3, label: "Astrônomo" },
];

export interface KnowledgeQuizHubProps {
  initialExoplanets: Exoplanet[];
  initialUser: QuizUserSnapshot | null;
  initialLeaderboard: LeaderboardEntry[];
  supabaseEnabled: boolean;
  authCallbackError?: boolean;
}

export function KnowledgeQuizHub({
  initialExoplanets,
  initialUser,
  initialLeaderboard,
  supabaseEnabled,
  authCallbackError = false,
}: KnowledgeQuizHubProps) {
  const [activeMode, setActiveMode] = useState<QuizHubMode>("exoplanetas");
  const [difficulty, setDifficulty] = useState<FactDifficulty | "all">("all");

  // Estado dos modos gerados da base de conhecimento (Sistema Solar, Galáxias, Misto)
  const [questions, setQuestions] = useState<GeneratedQuizQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [answers, setAnswers] = useState<KnowledgeAnswerItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const [user, setUser] = useState<QuizUserSnapshot | null>(initialUser);
  const [leaderboard, setLeaderboard] =
    useState<LeaderboardEntry[]>(initialLeaderboard);
  const [submitting, setSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const refreshLeaderboard = useCallback(async () => {
    try {
      const res = await fetch("/api/quiz/leaderboard");
      const json = (await res.json()) as {
        ok: boolean;
        entries?: LeaderboardEntry[];
      };
      if (json.ok && json.entries) setLeaderboard(json.entries);
    } catch {
      // mantém lista anterior
    }
  }, []);

  const loadKnowledgeRound = useCallback(
    async (mode: KnowledgeQuizMode, diff: FactDifficulty | "all") => {
      setLoadingQuestions(true);
      setSaveError(null);
      setSaveMessage(null);
      try {
        const res = await fetch(
          `/api/quiz/knowledge?mode=${encodeURIComponent(mode)}&difficulty=${encodeURIComponent(String(diff))}`
        );
        const json = (await res.json()) as {
          ok: boolean;
          questions?: GeneratedQuizQuestion[];
        };
        if (json.ok && json.questions) {
          setQuestions(json.questions);
          setQIndex(0);
          setSelectedOpt(null);
          setAnswers([]);
          setScore(0);
          setStreak(0);
          setBestStreak(0);
          setFinished(false);
        }
      } catch {
        setSaveError("Não foi possível gerar a rodada agora.");
      } finally {
        setLoadingQuestions(false);
      }
    },
    []
  );

  function handleSelectMode(nextMode: QuizHubMode) {
    setActiveMode(nextMode);
    if (nextMode !== "exoplanetas") {
      void loadKnowledgeRound(nextMode, difficulty);
    }
  }

  function handleSelectDifficulty(nextDiff: FactDifficulty | "all") {
    setDifficulty(nextDiff);
    if (activeMode !== "exoplanetas") {
      void loadKnowledgeRound(activeMode, nextDiff);
    }
  }

  function handleAnswer(option: string) {
    const q = questions[qIndex];
    if (!q || selectedOpt !== null || finished) return;

    const isCorrect = option === q.correctOption;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const pts = calculateQuestionPoints(isCorrect, nextStreak);

    setSelectedOpt(option);
    setAnswers((prev) => [
      ...prev,
      { question: q, selectedOption: option, isCorrect, pointsEarned: pts },
    ]);
    setScore((prev) => prev + pts);
    setStreak(nextStreak);
    setBestStreak(nextBest);
  }

  async function handleNextKnowledge() {
    if (selectedOpt === null) return;
    if (qIndex + 1 < questions.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOpt(null);
      return;
    }

    setFinished(true);
    if (!user?.isAuthenticated || activeMode === "exoplanetas") return;

    setSubmitting(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const payloadAnswers: GeneratedQuizAnswer[] = answers.map((a) => ({
        questionId: a.question.id,
        selectedOption: a.selectedOption,
      }));

      const res = await fetch("/api/quiz/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: activeMode, answers: payloadAnswers }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        result?: { score: number };
        progress?: {
          nivel: QuizLevel;
          pontos_totais: number;
          melhor_sequencia: number;
          rodadas_concluidas: number;
        };
      };
      if (!data.ok || !data.progress) {
        setSaveError(data.error ?? "Não foi possível salvar no servidor.");
        return;
      }
      setSaveMessage(
        `Pontuação recalculada e salva no servidor (+${formatNumberPtBr(data.result?.score ?? 0)} pts).`
      );
      setUser((prev) =>
        prev
          ? {
              ...prev,
              nivel: data.progress!.nivel,
              pontosTotais: data.progress!.pontos_totais,
              melhorSequencia: data.progress!.melhor_sequencia,
              rodadasConcluidas: data.progress!.rodadas_concluidas,
            }
          : prev
      );
      await refreshLeaderboard();
    } catch {
      setSaveError("Falha de conexão ao salvar no servidor.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentQuestion = questions[qIndex] ?? null;
  const currentAnswer =
    selectedOpt !== null && qIndex < answers.length ? answers[qIndex] : null;
  const correctTotal = answers.filter((a) => a.isCorrect).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Seletor de modo compacto (4 modos: Exoplanetas, Sistema Solar, Galáxias, Misto) */}
      <div className="flex flex-col gap-3 border-b border-cosmos-border pb-3.5">
        <div
          role="tablist"
          aria-label="Modos do quiz"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {MODE_TABS.map((tab) => {
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectMode(tab.id)}
                className={cn(
                  "rounded-control border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                <span className="block font-mono text-xs font-medium">
                  {tab.label}
                </span>
                <span className="mt-0.5 block text-xs text-cosmos-text-subtle">
                  {tab.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filtro de dificuldade para os modos gerados da base de conhecimento */}
        {activeMode !== "exoplanetas" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-cosmos-text-subtle">
              DIFICULDADE:
            </span>
            {DIFFICULTY_TABS.map((d) => {
              const active = difficulty === d.value;
              return (
                <button
                  key={String(d.value)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDifficulty(d.value)}
                  className={cn(
                    "rounded-control border px-2.5 py-1 font-mono text-[11px] transition-colors",
                    active
                      ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                      : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong"
                  )}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Modo 1: Habitabilidade de Exoplanetas (Etapa 7) */}
      {activeMode === "exoplanetas" ? (
        <HabitabilityQuiz
          initialPlanets={initialExoplanets}
          initialUser={user}
          initialLeaderboard={leaderboard}
          supabaseEnabled={supabaseEnabled}
          authCallbackError={authCallbackError}
        />
      ) : (
        /* Modos 2–4: Quizzes gerados a partir da base verificada (Sistema Solar / Galáxias / Misto) */
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-2 divide-y divide-cosmos-border border-y border-cosmos-border font-mono sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="py-3.5 pr-4">
              <p className="text-[11px] text-cosmos-text-subtle">PROGRESSO</p>
              <p className="mt-1 text-lg text-cosmos-text">
                {finished
                  ? `${questions.length}/${questions.length}`
                  : `${String(qIndex + 1).padStart(2, "0")}/${questions.length || 10}`}
              </p>
            </div>
            <div className="py-3.5 sm:px-4">
              <p className="text-[11px] text-cosmos-text-subtle">PONTOS</p>
              <p className="mt-1 text-lg text-cosmos-accent">
                {formatNumberPtBr(score)}
              </p>
            </div>
            <div className="py-3.5 pr-4 sm:px-4">
              <p className="text-[11px] text-cosmos-text-subtle">SEQUÊNCIA</p>
              <p className="mt-1 text-lg text-cosmos-text">
                {streak}{" "}
                <span className="text-xs text-cosmos-text-subtle">
                  (máx. {bestStreak})
                </span>
              </p>
            </div>
            <div className="py-3.5 sm:pl-4">
              <p className="text-[11px] text-cosmos-text-subtle">NÍVEL</p>
              <p className="mt-1 text-lg text-cosmos-text">
                {getQuizLevel((user?.pontosTotais ?? 0) + score)}
              </p>
            </div>
          </div>

          {loadingQuestions ? (
            <p className="font-mono text-xs text-cosmos-text-subtle">
              Gerando 10 perguntas verificadas a partir da base de
              conhecimento...
            </p>
          ) : !finished && currentQuestion ? (
            <div className="max-w-3xl">
              <p className="font-mono text-xs text-cosmos-text-subtle">
                PERGUNTA {String(qIndex + 1).padStart(2, "0")} DE{" "}
                {questions.length} · NÍVEL {currentQuestion.difficulty}
              </p>
              <h2 className="mt-2 text-xl leading-snug font-semibold tracking-[-0.02em] text-cosmos-text sm:text-2xl">
                {currentQuestion.prompt}
              </h2>

              <div className="mt-6 flex flex-col gap-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOpt === opt;
                  const isCorrect = opt === currentQuestion.correctOption;
                  let style =
                    "border-cosmos-border bg-cosmos-surface text-cosmos-text hover:border-cosmos-border-strong";
                  if (selectedOpt !== null) {
                    if (isSelected && isCorrect) {
                      style =
                        "border-cosmos-success bg-cosmos-success/10 text-cosmos-text";
                    } else if (isSelected && !isCorrect) {
                      style =
                        "border-cosmos-danger bg-cosmos-danger/10 text-cosmos-text";
                    } else if (isCorrect) {
                      style =
                        "border-cosmos-success/80 bg-cosmos-surface text-cosmos-text";
                    } else {
                      style =
                        "border-cosmos-border/60 bg-cosmos-bg text-cosmos-text-subtle";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedOpt !== null}
                      aria-pressed={isSelected}
                      onClick={() => handleAnswer(opt)}
                      className={cn(
                        "flex w-full items-center justify-between gap-4 rounded-control border px-4 py-3.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
                        style
                      )}
                    >
                      <span>
                        <span className="mr-3 font-mono text-xs text-cosmos-text-subtle">
                          [{idx + 1}]
                        </span>
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {currentAnswer && (
                <div
                  aria-live="polite"
                  className={cn(
                    "mt-6 flex flex-col gap-2.5 border-l-2 py-2 pl-4",
                    currentAnswer.isCorrect
                      ? "border-cosmos-success"
                      : "border-cosmos-danger"
                  )}
                >
                  <p
                    className={
                      currentAnswer.isCorrect
                        ? "font-mono text-xs text-cosmos-success"
                        : "font-mono text-xs text-cosmos-danger"
                    }
                  >
                    {currentAnswer.isCorrect
                      ? `RESPOSTA CORRETA · +${currentAnswer.pointsEarned} PTS`
                      : `RESPOSTA INCORRETA · ESPERADO: ${currentQuestion.correctOption}`}
                  </p>
                  <p className="text-sm leading-relaxed text-cosmos-text">
                    {currentQuestion.explanation}
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px] text-cosmos-text-subtle">
                    <span>
                      Fonte:{" "}
                      <a
                        href={currentQuestion.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                      >
                        {currentQuestion.source.name}
                      </a>
                    </span>
                    <Link
                      href={currentQuestion.objectHref}
                      className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                    >
                      Ver ficha de {currentQuestion.objectName} →
                    </Link>
                  </div>
                  <div className="pt-2">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => void handleNextKnowledge()}
                    >
                      {qIndex + 1 >= questions.length
                        ? "Ver revisão final →"
                        : "Próxima pergunta →"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : finished ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3 border-l-2 border-cosmos-accent py-1 pl-4">
                <p className="font-mono text-xs text-cosmos-accent">
                  RODADA CONCLUÍDA · {activeMode.toUpperCase()}
                </p>
                <h2 className="text-2xl font-semibold text-cosmos-text">
                  {correctTotal} de {answers.length} acertos ·{" "}
                  {formatNumberPtBr(score)} pontos
                </h2>
                {submitting && (
                  <p className="font-mono text-xs text-cosmos-text-subtle">
                    Recalculando e salvando no servidor...
                  </p>
                )}
                {saveMessage && (
                  <p className="font-mono text-xs text-cosmos-success">
                    {saveMessage}
                  </p>
                )}
                {saveError && (
                  <p className="font-mono text-xs text-cosmos-danger">
                    {saveError}
                  </p>
                )}
                <div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      void loadKnowledgeRound(activeMode, difficulty)
                    }
                  >
                    Nova rodada de 10 perguntas
                  </Button>
                </div>
              </div>

              <ol className="divide-y divide-cosmos-border/75 border-t border-cosmos-border">
                {answers.map((item, idx) => (
                  <li key={item.question.id} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
                      <span
                        className={
                          item.isCorrect
                            ? "text-cosmos-success"
                            : "text-cosmos-danger"
                        }
                      >
                        {String(idx + 1).padStart(2, "0")} ·{" "}
                        {item.isCorrect
                          ? `Correto (+${item.pointsEarned} pts)`
                          : `Incorreto (esperado: ${item.question.correctOption})`}
                      </span>
                      <Link
                        href={item.question.objectHref}
                        className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                      >
                        Ficha: {item.question.objectName} →
                      </Link>
                    </div>
                    <p className="mt-1.5 text-sm text-cosmos-text">
                      {item.question.explanation}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-cosmos-text-subtle">
                      Fonte:{" "}
                      <a
                        href={item.question.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                      >
                        {item.question.source.name}
                      </a>
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <QuizAuthPanel
                supabaseEnabled={supabaseEnabled}
                user={user}
                hasPendingGuestResult={false}
                onProfileUpdated={(nick) => {
                  setUser((prev) =>
                    prev ? { ...prev, nickname: nick } : prev
                  );
                  void refreshLeaderboard();
                }}
                onSignedOut={() => setUser(null)}
              />
            </div>
            <div className="lg:col-span-6">
              <QuizLeaderboard
                entries={leaderboard}
                currentNickname={user?.nickname}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
