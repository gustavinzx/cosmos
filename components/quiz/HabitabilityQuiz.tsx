"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LeaderboardEntry } from "@/app/api/quiz/leaderboard/route";
import { ExoplanetFallbackSvg } from "@/components/exoplanets/ExoplanetFallbackSvg";
import { ExoplanetViewport } from "@/components/exoplanets/ExoplanetViewport";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import {
  QuizAuthPanel,
  type QuizUserSnapshot,
} from "@/components/quiz/QuizAuthPanel";
import { QuizLeaderboard } from "@/components/quiz/QuizLeaderboard";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import {
  classifyExoplanetHabitability,
  type HabitabilityAssessment,
} from "@/lib/exoplanets/habitability";
import {
  calculateQuestionPoints,
  getChoiceLabel,
  getQuizLevel,
  QUIZ_CHOICE_OPTIONS,
  type QuizChoice,
  type QuizLevel,
  type QuizSubmissionAnswer,
} from "@/lib/quiz/scoring";
import type { Exoplanet } from "@/types/nasa";

const PENDING_STORAGE_KEY = "cosmos:pending-quiz-answers:v1";

interface AnsweredRecord {
  planet: Exoplanet;
  choice: QuizChoice;
  assessment: HabitabilityAssessment;
  isCorrect: boolean;
  pointsEarned: number;
  streakAfter: number;
}

export interface HabitabilityQuizProps {
  initialPlanets: Exoplanet[];
  initialUser: QuizUserSnapshot | null;
  initialLeaderboard: LeaderboardEntry[];
  supabaseEnabled: boolean;
  authCallbackError?: boolean;
}

export function HabitabilityQuiz({
  initialPlanets,
  initialUser,
  initialLeaderboard,
  supabaseEnabled,
  authCallbackError = false,
}: HabitabilityQuizProps) {
  const { liteMode } = useObservatory();
  const [planets, setPlanets] = useState<Exoplanet[]>(initialPlanets);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnsweredRecord[]>([]);
  const [currentChoice, setCurrentChoice] = useState<QuizChoice | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const [user, setUser] = useState<QuizUserSnapshot | null>(initialUser);
  const [leaderboard, setLeaderboard] =
    useState<LeaderboardEntry[]>(initialLeaderboard);

  const [submitting, setSubmitting] = useState(false);
  const [savedToServer, setSavedToServer] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadingNewRound, setLoadingNewRound] = useState(false);
  const [hasPendingGuestResult, setHasPendingGuestResult] = useState(false);

  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const submittedPendingRef = useRef(false);

  const currentPlanet = planets[currentIndex] ?? null;
  const currentRecord =
    currentChoice !== null && currentIndex < answers.length
      ? answers[currentIndex]
      : null;

  const refreshLeaderboard = useCallback(async () => {
    try {
      const response = await fetch("/api/quiz/leaderboard");
      const payload = (await response.json()) as {
        ok: boolean;
        entries?: LeaderboardEntry[];
      };
      if (payload.ok && payload.entries) {
        setLeaderboard(payload.entries);
      }
    } catch {
      // Mantém última lista de ranking carregada
    }
  }, []);

  const submitAnswersToServer = useCallback(
    async (payloadAnswers: QuizSubmissionAnswer[], fromPending = false) => {
      setSubmitting(true);
      setSaveError(null);
      setSaveMessage(null);

      try {
        const response = await fetch("/api/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: payloadAnswers }),
        });

        const data = (await response.json()) as {
          ok: boolean;
          error?: string;
          result?: {
            score: number;
            correctCount: number;
            totalCount: number;
            bestStreak: number;
          };
          progress?: {
            nivel: QuizLevel;
            pontos_totais: number;
            melhor_sequencia: number;
            rodadas_concluidas: number;
          };
        };

        if (!data.ok || !data.progress) {
          setSaveError(
            data.error ??
              "Não foi possível salvar sua pontuação no servidor agora."
          );
          return;
        }

        if (typeof window !== "undefined") {
          window.localStorage.removeItem(PENDING_STORAGE_KEY);
        }
        setHasPendingGuestResult(false);
        setSavedToServer(true);
        setSaveMessage(
          fromPending
            ? `Rodada anterior como visitante validada no servidor: +${formatNumberPtBr(data.result?.score ?? 0)} pontos adicionados à sua conta.`
            : `Pontuação recalculada e salva no servidor (+${formatNumberPtBr(data.result?.score ?? 0)} pts).`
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
        setSaveError(
          "Falha de conexão ao enviar respostas para validação no servidor."
        );
      } finally {
        setSubmitting(false);
      }
    },
    [refreshLeaderboard]
  );

  // Se o usuário jogou como visitante e acabou de fazer login, valida e salva automaticamente
  useEffect(() => {
    if (
      !user?.isAuthenticated ||
      submittedPendingRef.current ||
      typeof window === "undefined"
    ) {
      return;
    }

    const raw = window.localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return;

    let parsed: QuizSubmissionAnswer[] | null = null;
    try {
      const candidate = JSON.parse(raw) as QuizSubmissionAnswer[];
      if (Array.isArray(candidate) && candidate.length === 10) {
        parsed = candidate;
      } else {
        window.localStorage.removeItem(PENDING_STORAGE_KEY);
      }
    } catch {
      window.localStorage.removeItem(PENDING_STORAGE_KEY);
    }

    if (!parsed) return;

    submittedPendingRef.current = true;
    const answersToSync = parsed;
    const timerId = window.setTimeout(() => {
      void submitAnswersToServer(answersToSync, true);
    }, 0);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [user?.isAuthenticated, submitAnswersToServer]);

  const handleSelectChoice = useCallback(
    (choice: QuizChoice) => {
      if (!currentPlanet || currentChoice !== null || finished) return;

      const assessment = classifyExoplanetHabitability(currentPlanet);
      const isCorrect = choice === assessment.verdict;
      const nextStreak = isCorrect ? streak + 1 : 0;
      const nextBestStreak = Math.max(bestStreak, nextStreak);
      const earned = calculateQuestionPoints(isCorrect, nextStreak);

      const record: AnsweredRecord = {
        planet: currentPlanet,
        choice,
        assessment,
        isCorrect,
        pointsEarned: earned,
        streakAfter: nextStreak,
      };

      setCurrentChoice(choice);
      setAnswers((prev) => [...prev, record]);
      setScore((prev) => prev + earned);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);

      window.requestAnimationFrame(() => {
        nextButtonRef.current?.focus();
      });
    },
    [currentPlanet, currentChoice, finished, streak, bestStreak]
  );

  const handleNext = useCallback(() => {
    if (currentChoice === null) return;

    const isLast = currentIndex + 1 >= planets.length;
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setCurrentChoice(null);
      return;
    }

    setFinished(true);
    const submissionPayload: QuizSubmissionAnswer[] = answers.map((item) => ({
      slug: item.planet.slug,
      choice: item.choice,
    }));

    if (user?.isAuthenticated) {
      void submitAnswersToServer(submissionPayload, false);
    } else if (typeof window !== "undefined") {
      window.localStorage.setItem(
        PENDING_STORAGE_KEY,
        JSON.stringify(submissionPayload)
      );
      setHasPendingGuestResult(true);
    }
  }, [
    currentChoice,
    currentIndex,
    planets.length,
    answers,
    user?.isAuthenticated,
    submitAnswersToServer,
  ]);

  // Atalhos de teclado 1/2/3 e Enter para acessibilidade ágil (desativados em inputs)
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (finished) return;

      if (currentChoice === null) {
        if (event.key === "1") handleSelectChoice("candidate");
        else if (event.key === "2") handleSelectChoice("unlikely");
        else if (event.key === "3") handleSelectChoice("indeterminate");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, currentChoice, handleSelectChoice]);

  async function handleStartNewRound() {
    setLoadingNewRound(true);
    setSaveError(null);
    setSaveMessage(null);
    setSavedToServer(false);

    try {
      const response = await fetch("/api/quiz/round");
      const payload = (await response.json()) as {
        ok: boolean;
        planets?: Exoplanet[];
        error?: string;
      };

      if (!payload.ok || !payload.planets || payload.planets.length === 0) {
        setSaveError(
          payload.error ?? "Não foi possível sortear uma nova rodada agora."
        );
        return;
      }

      setPlanets(payload.planets);
      setCurrentIndex(0);
      setAnswers([]);
      setCurrentChoice(null);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setFinished(false);
    } catch {
      setSaveError("Falha de conexão ao sortear novos exoplanetas.");
    } finally {
      setLoadingNewRound(false);
    }
  }

  const displayedTotalPoints = user?.isAuthenticated
    ? user.pontosTotais + (savedToServer ? 0 : score)
    : score;
  const displayedLevel = getQuizLevel(displayedTotalPoints);
  const correctTotal = answers.filter((a) => a.isCorrect).length;

  return (
    <div className="flex flex-col gap-5">
      {/* Aviso de erro de callback OAuth/Magic Link, se houver */}
      {authCallbackError && (
        <div
          role="alert"
          className="border-l-2 border-cosmos-danger py-1.5 pl-4 text-sm text-cosmos-text-muted"
        >
          Não foi possível concluir o login pelo link de retorno. Solicite um
          novo link mágico abaixo.
        </div>
      )}

      {/* Aviso de sincronização de rodada anterior */}
      {saveMessage && !finished && (
        <div
          role="status"
          className="border-l-2 border-cosmos-success py-1.5 pl-4 font-mono text-xs text-cosmos-success"
        >
          {saveMessage}
        </div>
      )}

      {/* Faixa de telemetria compacta em glassmorphism */}
      <div className="cosmos-glass grid grid-cols-2 divide-y divide-cosmos-border rounded-card font-mono sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-3">
          <p className="text-[10px] text-cosmos-text-subtle">PROGRESSO</p>
          <p className="mt-0.5 text-base text-cosmos-cyan">
            {finished
              ? `${planets.length}/${planets.length} concluídas`
              : `${String(currentIndex + 1).padStart(2, "0")}/${planets.length}`}
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[10px] text-cosmos-text-subtle">
            PONTOS DA RODADA
          </p>
          <p className="mt-0.5 text-base text-cosmos-accent">
            {formatNumberPtBr(score)}
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[10px] text-cosmos-text-subtle">SEQUÊNCIA ATUAL</p>
          <p className="mt-0.5 text-base text-cosmos-text">
            {streak}{" "}
            <span className="text-xs text-cosmos-text-subtle">
              (máx. {bestStreak})
            </span>
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-[10px] text-cosmos-text-subtle">NÍVEL</p>
          <p className="mt-0.5 text-base text-cosmos-text">{displayedLevel}</p>
        </div>
      </div>

      {/* Área principal do quiz (cabe inteira acima da dobra em 1440×900) */}
      {!finished && currentPlanet ? (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Coluna esquerda: planeta interativo em 3D compacto + dados medidos */}
          <div className="cosmos-glass flex flex-col gap-3 rounded-card p-4 lg:col-span-6">
            {liteMode ? (
              <div className="relative h-[220px] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-bg sm:h-[245px]">
                <ExoplanetFallbackSvg planet={currentPlanet} />
                <div className="pointer-events-none absolute top-3 left-3 font-mono text-xs text-cosmos-text">
                  {currentPlanet.name}
                </div>
                <div className="pointer-events-none absolute top-3 right-3 font-mono text-[11px] text-cosmos-text-subtle">
                  Modo leve · 2D
                </div>
                <div className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] text-cosmos-text-subtle">
                  Estrela {currentPlanet.hostStar} · Ilustração didática
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-control border border-cosmos-border-strong bg-cosmos-bg">
                <div className="flex items-center justify-between border-b border-cosmos-border bg-cosmos-surface/85 px-3.5 py-1.5 font-mono text-[11px]">
                  <span className="font-medium text-cosmos-text">
                    {currentPlanet.name}
                  </span>
                  <span className="text-cosmos-cyan">
                    3D interativo · arraste para girar
                  </span>
                </div>
                <ExoplanetViewport
                  key={currentPlanet.slug}
                  planet={currentPlanet}
                  compact
                />
              </div>
            )}

            <div className="pt-1">
              <div className="flex items-baseline justify-between font-mono text-[10px] text-cosmos-text-subtle">
                <span>DADOS MEDIDOS DO PLANETA</span>
                <span className="text-cosmos-cyan/90">
                  Terra = 1,00 R⊕ · 255 K
                </span>
              </div>
              <table className="mt-1.5 w-full border-collapse text-left text-xs">
                <caption className="sr-only">
                  Parâmetros físicos de {currentPlanet.name} para avaliação de
                  habitabilidade.
                </caption>
                <tbody className="divide-y divide-cosmos-border/75 font-mono text-xs">
                  <tr>
                    <td className="py-1.5 pr-3 font-sans text-cosmos-text-muted">
                      Raio relativo à Terra
                    </td>
                    <td className="py-1.5 text-right text-cosmos-text">
                      {formatNumberPtBr(currentPlanet.radiusEarth, 2)} R⊕
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 pr-3 font-sans text-cosmos-text-muted">
                      Temperatura de equilíbrio
                    </td>
                    <td className="py-1.5 text-right text-cosmos-cyan">
                      {formatNumberPtBr(currentPlanet.equilibriumTempC)} °C (
                      {currentPlanet.equilibriumTempK} K)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 pr-3 font-sans text-cosmos-text-muted">
                      Período orbital
                    </td>
                    <td className="py-1.5 text-right text-cosmos-text">
                      {currentPlanet.orbitalPeriodDays !== null
                        ? `${formatNumberPtBr(currentPlanet.orbitalPeriodDays, 1)} dias`
                        : "Não medido"}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 pr-3 font-sans text-cosmos-text-muted">
                      Distância da Terra
                    </td>
                    <td className="py-1.5 text-right text-cosmos-text">
                      {currentPlanet.distanceLightYears !== null
                        ? `${formatNumberPtBr(currentPlanet.distanceLightYears, 1)} anos-luz`
                        : "Não medida"}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-1.5 pr-3 font-sans text-cosmos-text-muted">
                      Estrela hospedeira
                    </td>
                    <td className="py-1.5 text-right text-cosmos-text">
                      {currentPlanet.hostStar}
                      {currentPlanet.starTempK
                        ? ` (${formatNumberPtBr(currentPlanet.starTempK)} K)`
                        : ""}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Coluna direita: pergunta, 3 opções acessíveis e feedback educativo sóbrio */}
          <div className="cosmos-glass flex flex-col gap-4 rounded-card p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] text-cosmos-cyan">
                  AVALIAÇÃO {String(currentIndex + 1).padStart(2, "0")} DE{" "}
                  {planets.length}
                </p>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-cosmos-border">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cosmos-primary to-cosmos-cyan transition-all"
                    style={{
                      width: `${Math.round(((currentIndex + 1) / Math.max(planets.length, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <h2 className="mt-2 text-xl leading-[1.18] font-semibold tracking-[-0.025em] text-cosmos-text sm:text-2xl">
                Este planeta poderia ter água líquida na superfície?
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Compare o raio e a temperatura de equilíbrio com os limites de
                planetas rochosos e de estabilidade da água líquida.
              </p>
            </div>

            <div
              role="group"
              aria-label="Opções de resposta sobre habitabilidade"
              className="flex flex-col gap-2.5"
            >
              {QUIZ_CHOICE_OPTIONS.map((option) => {
                const isSelected = currentChoice === option.value;
                const isExpected =
                  currentRecord?.assessment.verdict === option.value;

                let stateStyle =
                  "border-cosmos-border bg-cosmos-bg/55 text-cosmos-text hover:border-cosmos-sky/50 hover:bg-cosmos-surface/85";
                let statusText: string | null = null;

                if (currentRecord) {
                  if (isSelected && currentRecord.isCorrect) {
                    stateStyle =
                      "border-cosmos-success bg-cosmos-success/12 text-cosmos-text";
                    statusText = "Sua resposta · Correta";
                  } else if (isSelected && !currentRecord.isCorrect) {
                    stateStyle =
                      "border-cosmos-danger bg-cosmos-danger/12 text-cosmos-text";
                    statusText = "Sua resposta · Incorreta";
                  } else if (isExpected) {
                    stateStyle =
                      "border-cosmos-success/80 bg-cosmos-surface text-cosmos-text";
                    statusText = "Classificação esperada";
                  } else {
                    stateStyle =
                      "border-cosmos-border/60 bg-cosmos-bg/40 text-cosmos-text-subtle";
                  }
                }

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={currentChoice !== null}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectChoice(option.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 rounded-control border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-sky disabled:cursor-default",
                      stateStyle
                    )}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-cosmos-sky">
                        [{option.shortcut}]
                      </span>
                      <span className="text-sm font-medium">
                        {option.label}
                      </span>
                    </span>
                    {statusText && (
                      <span className="font-mono text-[11px] text-cosmos-text-muted">
                        {statusText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback sóbrio após a escolha (texto + justificativa + limite do critério) */}
            {currentRecord && (
              <div
                aria-live="polite"
                className={cn(
                  "flex flex-col gap-3 border-l-2 py-2 pl-4",
                  currentRecord.isCorrect
                    ? "border-cosmos-success"
                    : "border-cosmos-danger"
                )}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
                  <span
                    className={
                      currentRecord.isCorrect
                        ? "text-cosmos-success"
                        : "text-cosmos-danger"
                    }
                  >
                    {currentRecord.isCorrect
                      ? `RESPOSTA CORRETA · +${currentRecord.pointsEarned} PTS`
                      : `RESPOSTA INCORRETA · ESPERADO: ${getChoiceLabel(currentRecord.assessment.verdict).toUpperCase()}`}
                  </span>
                  <span className="text-cosmos-text-subtle">
                    {currentRecord.assessment.label}
                  </span>
                </div>

                <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-cosmos-text">
                  {currentRecord.assessment.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>

                <p className="font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
                  Limite do critério: {currentRecord.assessment.didacticNotice}
                </p>

                <div className="pt-2">
                  <Button
                    ref={nextButtonRef}
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={handleNext}
                  >
                    {currentIndex + 1 >= planets.length
                      ? "Ver resumo da rodada →"
                      : "Próximo planeta →"}
                  </Button>
                </div>
              </div>
            )}

            {!currentRecord && (
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                Dica de teclado: use as teclas 1, 2 ou 3 para escolher uma opção
                ou navegue com Tab.
              </p>
            )}
          </div>
        </div>
      ) : (
        /* Resumo final da rodada + revisão completa + links para cada planeta */
        <div className="cosmos-glass flex flex-col gap-8 rounded-card p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-l-2 border-cosmos-sky py-1 pl-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-cosmos-cyan">
              Rodada concluída
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-cosmos-text sm:text-3xl">
              {correctTotal} de {answers.length} acertos ·{" "}
              {formatNumberPtBr(score)} pontos
            </h2>
            <p className="text-sm text-cosmos-text-muted">
              Melhor sequência na rodada: {bestStreak} · Nível atual:{" "}
              <span className="font-mono text-cosmos-text">
                {displayedLevel}
              </span>
            </p>

            {submitting && (
              <p className="font-mono text-xs text-cosmos-text-subtle">
                Validando respostas e recalculando pontuação no servidor...
              </p>
            )}
            {saveMessage && (
              <p
                role="status"
                className="font-mono text-xs text-cosmos-success"
              >
                {saveMessage}
              </p>
            )}
            {saveError && (
              <p role="alert" className="font-mono text-xs text-cosmos-danger">
                {saveError}
              </p>
            )}

            {!user?.isAuthenticated && hasPendingGuestResult && (
              <p className="text-sm text-cosmos-text">
                Resultado guardado temporariamente neste navegador.{" "}
                <a
                  href="#quiz-auth-panel"
                  className="font-medium text-cosmos-accent underline underline-offset-4"
                >
                  Entrar para salvar no ranking
                </a>
                .
              </p>
            )}

            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleStartNewRound}
                disabled={loadingNewRound}
              >
                {loadingNewRound
                  ? "Sorteando exoplanetas..."
                  : "Jogar nova rodada (10 planetas)"}
              </Button>
            </div>
          </div>

          {/* Revisão detalhada de todas as respostas com link para cada planeta */}
          <div>
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              REVISÃO DAS RESPOSTAS
            </p>
            <ol className="mt-4 divide-y divide-cosmos-border/75 border-t border-cosmos-border">
              {answers.map((item, idx) => (
                <li
                  key={`${item.planet.slug}-${idx}`}
                  className="grid grid-cols-1 gap-3 py-4 lg:grid-cols-12"
                >
                  <div className="lg:col-span-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-cosmos-text-subtle">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <Link
                        href={`/exoplanetas/${item.planet.slug}`}
                        className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                      >
                        {item.planet.name}
                      </Link>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-cosmos-text-subtle">
                      {formatNumberPtBr(item.planet.radiusEarth, 2)} R⊕ ·{" "}
                      {item.planet.equilibriumTempK} K · {item.planet.hostStar}
                    </p>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="font-mono text-xs">
                      <span
                        className={
                          item.isCorrect
                            ? "text-cosmos-success"
                            : "text-cosmos-danger"
                        }
                      >
                        {item.isCorrect
                          ? `Correto (+${item.pointsEarned} pts)`
                          : "Incorreto (0 pts)"}
                      </span>
                      <span className="text-cosmos-text-subtle">
                        {" "}
                        · Sua resposta: {getChoiceLabel(item.choice)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                      {item.assessment.reasons.join(" ")}
                    </p>
                  </div>

                  <div className="flex items-start lg:col-span-3 lg:justify-end">
                    <Link
                      href={`/exoplanetas/${item.planet.slug}`}
                      className="font-mono text-xs text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
                    >
                      Abrir ficha 3D →
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Bloco inferior: Conta/Progresso + Ranking público */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <QuizAuthPanel
            supabaseEnabled={supabaseEnabled}
            user={user}
            hasPendingGuestResult={hasPendingGuestResult}
            onProfileUpdated={(nextNickname) => {
              setUser((prev) =>
                prev ? { ...prev, nickname: nextNickname } : prev
              );
              void refreshLeaderboard();
            }}
            onSignedOut={() => {
              setUser(null);
            }}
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
  );
}
