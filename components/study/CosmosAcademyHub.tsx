"use client";

import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Play,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BirthdaySkyPanel } from "@/components/study/BirthdaySkyPanel";
import { CodexAndBadgesPanel } from "@/components/study/CodexAndBadgesPanel";
import { SpaceMinigamesPanel } from "@/components/study/SpaceMinigamesPanel";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  ALIEN_EASTER_EGG_MISSIONS,
  buildKahootDeck,
  generateRoomCode,
  getAcademyRank,
  getTodayDateKey,
  STUDY_TRACKS,
  type CosmosAcademyProgress,
  type StudyQuestion,
  type StudyTrackId,
  type StudyTrackSpec,
} from "@/lib/study/cosmos-academy";

type AcademyTabId =
  | "diario"
  | "codice"
  | "minijogos"
  | "meuceu"
  | "trilhas"
  | "kahoot"
  | "conquistas";
const DAILY_STORAGE_KEY = "cosmos:daily-challenge-v1";
type KahootPhase = "lobby" | "question" | "reveal" | "podium";

interface KahootPlayer {
  id: string;
  name: string;
  score: number;
  lastGain: number;
  lastCorrect: boolean | null;
}

export interface CosmosAcademyHubProps {
  progress: CosmosAcademyProgress;
  onGainXp: (amount: number, completedTrackId?: StudyTrackId) => void;
  onClose?: () => void;
  onJumpToSpace?: () => void;
  onSummonAlien?: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const KAHOOT_TILE_STYLES = [
  "bg-cosmos-ignition/25 border-cosmos-ignition text-cosmos-text hover:bg-cosmos-ignition/40",
  "bg-cosmos-cold/25 border-cosmos-cold text-cosmos-text hover:bg-cosmos-cold/40",
  "bg-cosmos-success/25 border-cosmos-success text-cosmos-text hover:bg-cosmos-success/40",
  "bg-cosmos-gold/25 border-cosmos-gold text-cosmos-text hover:bg-cosmos-gold/40",
] as const;

export function CosmosAcademyHub({
  progress,
  onGainXp,
  onClose,
  onJumpToSpace,
  onSummonAlien,
}: CosmosAcademyHubProps) {
  const [activeTab, setActiveTab] = useState<AcademyTabId>("diario");
  const todayKey = getTodayDateKey();
  const dailyDeck = useMemo(
    () => buildKahootDeck(`DIA-${todayKey}`, "misto").slice(0, 3),
    [todayKey]
  );
  const [dailyDoneDate, setDailyDoneDate] = useState<string | null>(null);
  const [dailyIdx, setDailyIdx] = useState(0);
  const [dailyPicked, setDailyPicked] = useState<number | null>(null);
  const [dailyHits, setDailyHits] = useState(0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        setDailyDoneDate(window.localStorage.getItem(DAILY_STORAGE_KEY));
      } catch {
        // storage bloqueado
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleDailyPick = (opt: number) => {
    if (dailyPicked !== null) return;
    setDailyPicked(opt);
    if (opt === dailyDeck[dailyIdx].correctIndex) {
      setDailyHits((h) => h + 1);
      cosmosSound.playScannerBeep();
      onGainXp(20);
    } else {
      cosmosSound.playSolarAlert();
    }
  };

  const handleDailyNext = () => {
    if (dailyIdx + 1 < dailyDeck.length) {
      setDailyIdx((i) => i + 1);
      setDailyPicked(null);
      return;
    }
    onGainXp(dailyHits >= 2 ? 60 : 30);
    cosmosSound.playStarCollect();
    try {
      window.localStorage.setItem(DAILY_STORAGE_KEY, todayKey);
    } catch {
      // storage bloqueado
    }
    setDailyDoneDate(todayKey);
  };

  // ---------- ESTADO TRILHA ESTILO DUOLINGO ----------
  const [activeTrack, setActiveTrack] = useState<StudyTrackSpec | null>(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [lessonCorrectCount, setLessonCorrectCount] = useState(0);
  const [lessonDone, setLessonDone] = useState(false);

  // ---------- ESTADO SALA COM AMIGOS ESTILO KAHOOT ----------
  const [roomCode, setRoomCode] = useState(() => generateRoomCode());
  const [joinInput, setJoinInput] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [kahootTrack, setKahootTrack] = useState<StudyTrackId | "misto">(
    "misto"
  );
  const [players, setPlayers] = useState<KahootPlayer[]>([
    {
      id: "p-1",
      name: "Astronauta 1",
      score: 0,
      lastGain: 0,
      lastCorrect: null,
    },
  ]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [kahootPhase, setKahootPhase] = useState<KahootPhase>("lobby");
  const [kahootDeck, setKahootDeck] = useState<StudyQuestion[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [turnPlayerIdx, setTurnPlayerIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [kahootPicked, setKahootPicked] = useState<number | null>(null);

  const rank = getAcademyRank(progress.xp);
  const dailyGoalPct = Math.min(
    100,
    Math.round((progress.dailyXp / 100) * 100)
  );

  // Timer de 15s da rodada estilo Kahoot
  useEffect(() => {
    if (kahootPhase !== "question") return;
    if (timeLeft <= 0) {
      const raf = requestAnimationFrame(() => {
        setKahootPicked(-1);
        setPlayers((prev) =>
          prev.map((pl, idx) =>
            idx === turnPlayerIdx
              ? { ...pl, lastGain: 0, lastCorrect: false }
              : pl
          )
        );
        setKahootPhase("reveal");
      });
      return () => cancelAnimationFrame(raf);
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [kahootPhase, timeLeft, turnPlayerIdx]);

  // ---------- AÇÕES DUOLINGO ----------
  const startTrack = (track: StudyTrackSpec) => {
    cosmosSound.playUiClick();
    setActiveTrack(track);
    setLessonIndex(0);
    setHearts(3);
    setPickedOption(null);
    setLessonCorrectCount(0);
    setLessonDone(false);
  };

  const handleLessonPick = (optIdx: number) => {
    if (!activeTrack || pickedOption !== null) return;
    const q = activeTrack.questions[lessonIndex];
    setPickedOption(optIdx);
    const correct = optIdx === q.correctIndex;
    if (correct) {
      cosmosSound.playScannerBeep();
      setLessonCorrectCount((c) => c + 1);
      onGainXp(25);
    } else {
      cosmosSound.playSolarAlert();
      setHearts((h) => Math.max(0, h - 1));
    }
  };

  const handleLessonNext = () => {
    if (!activeTrack) return;
    if (hearts <= 0 || lessonIndex + 1 >= activeTrack.questions.length) {
      if (hearts > 0) {
        cosmosSound.playStarCollect();
        onGainXp(activeTrack.xpReward, activeTrack.id);
      }
      setLessonDone(true);
    } else {
      setLessonIndex((i) => i + 1);
      setPickedOption(null);
    }
  };

  // ---------- AÇÕES KAHOOT ----------
  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 6) return;
    cosmosSound.playUiClick();
    setPlayers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}`,
        name: trimmed.slice(0, 18),
        score: 0,
        lastGain: 0,
        lastCorrect: null,
      },
    ]);
    setNewPlayerName("");
  };

  const handleRemovePlayer = (id: string) => {
    if (players.length <= 1) return;
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCopyRoomCode = () => {
    try {
      void navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignora clipboard indisponível
    }
  };

  const handleApplyJoinCode = () => {
    const clean = joinInput.trim().toUpperCase();
    if (clean.length < 3) return;
    cosmosSound.playUiClick();
    setRoomCode(clean);
    setJoinInput("");
  };

  const handleStartKahoot = () => {
    cosmosSound.playStarCollect();
    const deck = buildKahootDeck(roomCode, kahootTrack);
    setKahootDeck(deck);
    setRoundIdx(0);
    setTurnPlayerIdx(0);
    setTimeLeft(15);
    setKahootPicked(null);
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, score: 0, lastGain: 0, lastCorrect: null }))
    );
    setKahootPhase("question");
  };

  const handleKahootAnswer = (optIdx: number) => {
    if (kahootPhase !== "question") return;
    const q = kahootDeck[roundIdx];
    if (!q) return;
    setKahootPicked(optIdx);
    const isCorrect = optIdx === q.correctIndex;
    const gain = isCorrect ? Math.round(400 + (timeLeft / 15) * 600) : 0;
    if (isCorrect) {
      cosmosSound.playScannerBeep();
    } else {
      cosmosSound.playSolarAlert();
    }
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === turnPlayerIdx
          ? {
              ...p,
              score: p.score + gain,
              lastGain: gain,
              lastCorrect: isCorrect,
            }
          : p
      )
    );
    setKahootPhase("reveal");
  };

  const handleKahootAdvance = () => {
    cosmosSound.playUiClick();
    if (turnPlayerIdx + 1 < players.length) {
      setTurnPlayerIdx((i) => i + 1);
      setTimeLeft(15);
      setKahootPicked(null);
      setKahootPhase("question");
      return;
    }
    if (roundIdx + 1 < kahootDeck.length) {
      setRoundIdx((r) => r + 1);
      setTurnPlayerIdx(0);
      setTimeLeft(15);
      setKahootPicked(null);
      setKahootPhase("question");
      return;
    }
    cosmosSound.playStarCollect();
    onGainXp(80);
    setKahootPhase("podium");
  };

  const sortedPodium = [...players].sort((a, b) => b.score - a.score);
  const currentKahootQ = kahootDeck[roundIdx] ?? null;
  const activePlayer = players[turnPlayerIdx] ?? players[0];

  return (
    <div className="space-y-4">
      {/* Cabeçalho da Academia com Sequência (Streak), XP Diário e Patente */}
      <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-cosmos-ink">
              <Sparkles className="h-3 w-3" />
              Academia Cosmos · Estudo & Party
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-black text-cosmos-text">
              {rank.title}
            </h2>
            <p className="text-xs font-medium text-cosmos-text-muted">
              {rank.nextTitle
                ? `Faltam ${rank.xpToNext} XP para alcançar ${rank.nextTitle}`
                : "Patente máxima da frota alcançada!"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 shadow-ink-xs">
              <Flame className="h-4 w-4 text-cosmos-accent" />
              <div>
                <p className="font-mono text-xs font-extrabold text-cosmos-text">
                  {progress.streakDays}{" "}
                  {progress.streakDays === 1 ? "dia" : "dias"}
                </p>
                <p className="font-mono text-[9px] uppercase text-cosmos-text-muted">
                  Sequência
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 shadow-ink-xs">
              <Trophy className="h-4 w-4 text-cosmos-gold" />
              <div>
                <p className="font-mono text-xs font-extrabold text-cosmos-text">
                  {progress.xp} XP
                </p>
                <p className="font-mono text-[9px] uppercase text-cosmos-text-muted">
                  Hoje: {progress.dailyXp}/100
                </p>
              </div>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-cosmos-ink bg-cosmos-surface text-cosmos-text hover:bg-cosmos-accent hover:text-cosmos-ink"
                aria-label="Fechar Academia Cosmos"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Barra de Meta Diária */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
            <span>Meta diária de estudo</span>
            <span>{dailyGoalPct}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-surface">
            <div
              className="h-full bg-cosmos-success transition-all duration-300"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Abas Principais */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "diario",
              label: "Desafio do Dia",
              icon: Flame,
            },
            {
              id: "codice",
              label: "Códice & Emblemas",
              icon: ShieldCheck,
            },
            {
              id: "minijogos",
              label: "Mini-Jogos",
              icon: Gamepad2,
            },
            {
              id: "meuceu",
              label: "Meu Céu",
              icon: Calendar,
            },
            {
              id: "trilhas",
              label: "Trilhas de Estudo",
              icon: BookOpen,
            },
            {
              id: "kahoot",
              label: "Sala com Amigos (Kahoot)",
              icon: Users,
            },
            {
              id: "conquistas",
              label: `Conquistas (${progress.conqueredPlanets.length + progress.alienMissionsDone.length})`,
              icon: Award,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                cosmosSound.playUiClick();
                setActiveTab(tab.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink px-3.5 py-2 font-mono text-xs font-extrabold transition ${
                isActive
                  ? "bg-cosmos-gold text-cosmos-ink shadow-ink-xs"
                  : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ============================================================
          ABA 1: TRILHAS INTERDISCIPLINARES ESTILO DUOLINGO
         ============================================================ */}
      {activeTab === "diario" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-5 shadow-ink-sm">
          {dailyDoneDate === todayKey ? (
            <div className="text-center">
              <Trophy className="mx-auto h-9 w-9 text-cosmos-gold" />
              <h3 className="mt-2 font-display text-xl font-black text-cosmos-text">
                Desafio de hoje concluído
              </h3>
              <p className="mt-1 text-sm text-cosmos-text-muted">
                Sequência atual: {progress.streakDays}{" "}
                {progress.streakDays === 1 ? "dia" : "dias"} — apenas um bônus
                leve, sem punição se você faltar. Um novo trio de perguntas
                aparece amanhã.
              </p>
            </div>
          ) : (
            <>
              <p className="font-mono text-xs font-extrabold uppercase text-cosmos-cold">
                Pergunta {dailyIdx + 1}/{dailyDeck.length} · mesma para todo
                mundo hoje
              </p>
              <h3 className="mt-2 font-display text-lg font-black text-cosmos-text">
                {dailyDeck[dailyIdx].prompt}
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {dailyDeck[dailyIdx].options.map((opt, idx) => {
                  const q = dailyDeck[dailyIdx];
                  let cls =
                    "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
                  if (dailyPicked !== null) {
                    cls =
                      idx === q.correctIndex
                        ? "bg-cosmos-success text-cosmos-ink"
                        : idx === dailyPicked
                          ? "bg-cosmos-ignition text-cosmos-ink"
                          : "bg-cosmos-surface/50 text-cosmos-text-muted";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={dailyPicked !== null}
                      onClick={() => handleDailyPick(idx)}
                      className={`rounded-xl border-2 border-cosmos-ink px-3.5 py-3 text-left text-xs font-bold ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {dailyPicked !== null && (
                <div className="mt-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3">
                  <p className="text-xs text-cosmos-text">
                    {dailyDeck[dailyIdx].explanation}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-cosmos-text-muted">
                    Fonte: {dailyDeck[dailyIdx].source}
                  </p>
                  <button
                    type="button"
                    onClick={handleDailyNext}
                    className="mt-2 rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink"
                  >
                    {dailyIdx + 1 < dailyDeck.length
                      ? "Próxima"
                      : "Concluir desafio do dia"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === "trilhas" && !activeTrack && (
        <div className="grid gap-3 md:grid-cols-2">
          {STUDY_TRACKS.map((track) => {
            const done = progress.completedTracks.includes(track.id);
            return (
              <div
                key={track.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border-2 border-cosmos-ink bg-cosmos-cold px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink">
                      {track.badge}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-cosmos-gold">
                      +{track.xpReward} XP
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-black text-cosmos-text">
                    {track.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                    {track.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-cosmos-text-muted">
                    {track.questions.length} lições rápidas
                  </span>
                  <button
                    type="button"
                    onClick={() => startTrack(track)}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink px-4 py-1.5 font-mono text-xs font-extrabold shadow-ink-xs transition active:translate-y-0.5 ${
                      done
                        ? "bg-cosmos-success text-cosmos-ink"
                        : "bg-cosmos-accent text-cosmos-ink hover:brightness-110"
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Revisar Trilha
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Iniciar Lição
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Executor de Lição Ativa (com Corações, Explicação e XP) */}
      {activeTab === "trilhas" && activeTrack && !lessonDone && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-5 shadow-ink-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-extrabold uppercase text-cosmos-cold">
              {activeTrack.title} · Pergunta {lessonIndex + 1}/
              {activeTrack.questions.length}
            </span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((h) => (
                <Heart
                  key={h}
                  className={`h-4 w-4 ${
                    h < hearts
                      ? "fill-cosmos-accent text-cosmos-accent"
                      : "text-cosmos-text-muted opacity-35"
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() => setActiveTrack(null)}
                className="ml-2 rounded-full border-2 border-cosmos-ink bg-cosmos-surface px-2.5 py-0.5 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
              >
                Sair
              </button>
            </div>
          </div>

          {/* Barra de progresso da lição */}
          <div className="mt-3 h-2 overflow-hidden rounded-full border border-cosmos-ink bg-cosmos-surface">
            <div
              className="h-full bg-cosmos-gold transition-all duration-300"
              style={{
                width: `${((lessonIndex + (pickedOption !== null ? 1 : 0)) / activeTrack.questions.length) * 100}%`,
              }}
            />
          </div>

          {(() => {
            const q = activeTrack.questions[lessonIndex];
            const isAnswered = pickedOption !== null;
            return (
              <div className="mt-4 space-y-3">
                <h3 className="font-display text-lg font-black leading-snug text-cosmos-text">
                  {q.prompt}
                </h3>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, idx) => {
                    let cls =
                      "border-cosmos-ink bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
                    if (isAnswered) {
                      if (idx === q.correctIndex) {
                        cls =
                          "border-cosmos-ink bg-cosmos-success text-cosmos-ink";
                      } else if (idx === pickedOption) {
                        cls =
                          "border-cosmos-ink bg-cosmos-accent text-cosmos-ink";
                      } else {
                        cls =
                          "border-cosmos-ink bg-cosmos-surface/50 text-cosmos-text-muted opacity-65";
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleLessonPick(idx)}
                        className={`flex items-start gap-2.5 rounded-xl border-2 px-3.5 py-3 text-left text-xs font-bold shadow-ink-xs transition ${cls}`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-cosmos-ink bg-cosmos-bg font-mono text-[10px] font-extrabold text-cosmos-text">
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3.5">
                    <p className="font-mono text-xs font-extrabold uppercase text-cosmos-gold">
                      {pickedOption === q.correctIndex
                        ? "Resposta correta (+25 XP!)"
                        : "Quase lá — veja a explicação:"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-cosmos-text">
                      {q.explanation}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-cosmos-text-muted">
                      Fonte: {q.source}
                    </p>
                    <button
                      type="button"
                      onClick={handleLessonNext}
                      className="mt-3 rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs hover:brightness-110"
                    >
                      {hearts <= 0
                        ? "Ver resumo da lição"
                        : lessonIndex + 1 >= activeTrack.questions.length
                          ? "Concluir Trilha & Resgatar XP"
                          : "Próxima pergunta"}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Tela de Conclusão da Lição Duolingo */}
      {activeTab === "trilhas" && activeTrack && lessonDone && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-6 text-center shadow-ink-sm">
          <Trophy className="mx-auto h-10 w-10 text-cosmos-gold" />
          <h3 className="mt-2 font-display text-2xl font-black text-cosmos-text">
            {hearts > 0
              ? `Trilha ${activeTrack.badge} Concluída!`
              : "Corações esgotados — tente novamente!"}
          </h3>
          <p className="mt-1 text-sm text-cosmos-text-muted">
            Você acertou {lessonCorrectCount} de {activeTrack.questions.length}{" "}
            perguntas.
            {hearts > 0
              ? ` Bônus de +${activeTrack.xpReward} XP somado à sua sequência!`
              : " Revisar os erros fixa muito mais rápido!"}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTrack(null)}
              className="rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-5 py-2 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs"
            >
              Voltar às Trilhas
            </button>
            <button
              type="button"
              onClick={() => startTrack(activeTrack)}
              className="rounded-full border-2 border-cosmos-ink bg-cosmos-surface px-4 py-2 font-mono text-xs font-extrabold text-cosmos-text shadow-ink-xs"
            >
              Refazer Lição
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          ABA 2: SALA COM AMIGOS ESTILO KAHOOT (COSMOS PARTY!)
         ============================================================ */}
      {activeTab === "kahoot" && kahootPhase === "lobby" && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Card Código da Sala & Tema */}
          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <span className="font-mono text-[10px] font-extrabold uppercase text-cosmos-cold">
              Código determinístico da sala
            </span>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3.5 py-2.5">
              <span className="font-mono text-2xl font-black tracking-widest text-cosmos-gold">
                {roomCode}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyRoomCode}
                  className="inline-flex items-center gap-1 rounded-lg border-2 border-cosmos-ink bg-cosmos-bg px-2.5 py-1 font-mono text-[10px] font-extrabold text-cosmos-text hover:bg-cosmos-elevated"
                >
                  <Copy className="h-3 w-3" />
                  {copiedCode ? "Copiado!" : "Copiar"}
                </button>
                <button
                  type="button"
                  onClick={() => setRoomCode(generateRoomCode())}
                  className="rounded-lg border-2 border-cosmos-ink bg-cosmos-bg px-2.5 py-1 font-mono text-[10px] font-extrabold text-cosmos-text hover:bg-cosmos-elevated"
                >
                  Novo
                </button>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-cosmos-text-muted">
              Envie o código para seus amigos: quem digitar o mesmo código joga
              exatamente o mesmo baralho de perguntas na mesma ordem!
            </p>

            {/* Entrar em sala de um amigo */}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="Digitar código de amigo (ex: MARS-74)"
                className="flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyJoinCode}
                className="rounded-xl border-2 border-cosmos-ink bg-cosmos-cold px-3 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs"
              >
                Entrar
              </button>
            </div>

            {/* Seleção de tema */}
            <div className="mt-4">
              <p className="font-mono text-[10px] font-extrabold uppercase text-cosmos-text-muted">
                Tema das rodadas (15s por pergunta)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "misto", label: "Misto (Espaço Completo)" },
                    { id: "sistema-solar", label: "Sistema Solar" },
                    { id: "cosmologia", label: "Cosmologia" },
                    { id: "mitos-fakes", label: "Fato ou Fake" },
                    { id: "astrobiologia", label: "Exploração & Aliens" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKahootTrack(item.id)}
                    className={`rounded-full border-2 border-cosmos-ink px-2.5 py-1 font-mono text-[10px] font-extrabold transition ${
                      kahootTrack === item.id
                        ? "bg-cosmos-gold text-cosmos-ink"
                        : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card Jogadores na Sala */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <div>
              <span className="font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
                Jogadores na sala ({players.length}/6)
              </span>
              <div className="mt-2 space-y-1.5">
                {players.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5"
                  >
                    <span className="font-mono text-xs font-bold text-cosmos-text">
                      #{idx + 1} · {p.name}
                    </span>
                    {players.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePlayer(p.id)}
                        className="text-cosmos-text-muted hover:text-cosmos-accent"
                        aria-label={`Remover ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {players.length < 6 && (
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddPlayer();
                    }}
                    placeholder="Adicionar amigo (nome)"
                    className="flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddPlayer}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-xs font-extrabold text-cosmos-text hover:bg-cosmos-elevated"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleStartKahoot}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-cosmos-ink bg-cosmos-accent px-5 py-2.5 font-display text-sm font-black text-cosmos-ink shadow-ink-sm transition hover:brightness-110 active:translate-y-0.5"
            >
              <Play className="h-4 w-4" />
              Iniciar Partida ({roomCode})
            </button>
          </div>
        </div>
      )}

      {/* Rodada Ativa estilo Kahoot */}
      {activeTab === "kahoot" &&
        (kahootPhase === "question" || kahootPhase === "reveal") &&
        currentKahootQ && (
          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-5 shadow-ink-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink">
                  Sala {roomCode} · Rodada {roundIdx + 1}/{kahootDeck.length}
                </span>
                <span className="rounded-full border-2 border-cosmos-ink bg-cosmos-cold px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-cosmos-ink">
                  Vez de: {activePlayer?.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-black text-cosmos-gold">
                <Timer className="h-4 w-4" />
                <span>{timeLeft}s</span>
              </div>
            </div>

            {/* Barra de contagem regressiva */}
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-surface">
              <div
                className={`h-full transition-all duration-500 ${
                  timeLeft <= 4 ? "bg-cosmos-accent" : "bg-cosmos-cold"
                }`}
                style={{ width: `${(timeLeft / 15) * 100}%` }}
              />
            </div>

            <h3 className="mt-4 font-display text-xl font-black leading-snug text-cosmos-text">
              {currentKahootQ.prompt}
            </h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {currentKahootQ.options.map((opt, idx) => {
                const isReveal = kahootPhase === "reveal";
                let tileStyle: string = KAHOOT_TILE_STYLES[idx];
                if (isReveal) {
                  if (idx === currentKahootQ.correctIndex) {
                    tileStyle =
                      "border-cosmos-ink bg-cosmos-success text-cosmos-ink";
                  } else if (idx === kahootPicked) {
                    tileStyle =
                      "border-cosmos-ink bg-cosmos-accent text-cosmos-ink";
                  } else {
                    tileStyle =
                      "border-cosmos-ink bg-cosmos-surface/50 text-cosmos-text-muted opacity-60";
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isReveal}
                    onClick={() => handleKahootAnswer(idx)}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-xs font-extrabold shadow-ink-xs transition active:translate-y-0.5 ${tileStyle}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-cosmos-ink bg-cosmos-bg font-mono text-xs font-black text-cosmos-text">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {kahootPhase === "reveal" && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3.5">
                <div className="max-w-xl">
                  <p className="font-mono text-xs font-extrabold uppercase text-cosmos-gold">
                    {activePlayer?.lastCorrect
                      ? `${activePlayer.name} acertou! +${activePlayer.lastGain} pts`
                      : kahootPicked === -1
                        ? "Tempo esgotado! (0 pts)"
                        : `${activePlayer?.name} errou! (0 pts)`}
                  </p>
                  <p className="mt-1 text-xs text-cosmos-text-muted">
                    {currentKahootQ.explanation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleKahootAdvance}
                  className="rounded-full border-2 border-cosmos-ink bg-cosmos-gold px-4 py-2 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs hover:brightness-110"
                >
                  {turnPlayerIdx + 1 < players.length
                    ? `Próximo jogador (${players[turnPlayerIdx + 1]?.name})`
                    : roundIdx + 1 < kahootDeck.length
                      ? "Próxima Rodada"
                      : "Ver Pódio Final"}
                </button>
              </div>
            )}
          </div>
        )}

      {/* Pódio Final estilo Kahoot */}
      {activeTab === "kahoot" && kahootPhase === "podium" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-6 text-center shadow-ink-sm">
          <Trophy className="mx-auto h-10 w-10 text-cosmos-gold" />
          <h3 className="mt-2 font-display text-2xl font-black text-cosmos-text">
            Pódio da Sala {roomCode}
          </h3>
          <p className="mt-1 font-mono text-xs font-bold text-cosmos-success">
            +80 XP adicionados ao seu perfil da Academia!
          </p>

          <div className="mx-auto mt-4 max-w-md space-y-2 text-left">
            {sortedPodium.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center justify-between rounded-xl border-2 border-cosmos-ink px-4 py-2.5 shadow-ink-xs ${
                  idx === 0
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text"
                }`}
              >
                <span className="font-display text-sm font-black">
                  {idx + 1}º · {p.name}
                </span>
                <span className="font-mono text-sm font-black">
                  {p.score} pts
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={handleStartKahoot}
              className="rounded-full border-2 border-cosmos-ink bg-cosmos-accent px-5 py-2 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs"
            >
              Jogar Novamente
            </button>
            <button
              type="button"
              onClick={() => setKahootPhase("lobby")}
              className="rounded-full border-2 border-cosmos-ink bg-cosmos-surface px-4 py-2 font-mono text-xs font-extrabold text-cosmos-text shadow-ink-xs"
            >
              Voltar ao Lobby
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          ABA 3: CONQUISTAS, PLANETAS & EASTER EGGS ALIENÍGENAS
         ============================================================ */}
      {activeTab === "conquistas" && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-cosmos-cold" />
              <h3 className="font-display text-base font-black text-cosmos-text">
                Planetas Conquistados ({progress.conqueredPlanets.length})
              </h3>
            </div>
            <p className="mt-1 text-xs text-cosmos-text-muted">
              Pouse em qualquer planeta no Universo 3D, colete as 3 amostras
              científicas brilhantes na superfície e resolva o desafio local!
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {progress.conqueredPlanets.length === 0 ? (
                <span className="font-mono text-[11px] text-cosmos-text-muted">
                  Nenhum planeta conquistado ainda — decole para o espaço!
                </span>
              ) : (
                progress.conqueredPlanets.map((pid) => (
                  <span
                    key={pid}
                    className="rounded-full border-2 border-cosmos-ink bg-cosmos-success px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink"
                  >
                    {pid}
                  </span>
                ))
              )}
            </div>
            {onJumpToSpace && (
              <button
                type="button"
                onClick={onJumpToSpace}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink bg-cosmos-accent px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs"
              >
                <Rocket className="h-3.5 w-3.5" />
                Voar para Pousar em Planetas
              </button>
            )}
          </div>

          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-cosmos-success" />
              <h3 className="font-display text-base font-black text-cosmos-text">
                Easter Eggs Alienígenas ({progress.alienMissionsDone.length}/
                {ALIEN_EASTER_EGG_MISSIONS.length})
              </h3>
            </div>
            <p className="mt-1 text-xs text-cosmos-text-muted">
              De vez em quando, o Visitante Zorg pousa com seu mini disco voador
              na Praça Central da Nave com uma missão secreta (+150 XP)!
            </p>
            <div className="mt-3 space-y-1.5">
              {ALIEN_EASTER_EGG_MISSIONS.map((m) => {
                const done = progress.alienMissionsDone.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-cosmos-ink bg-cosmos-surface px-3 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-cosmos-text">{m.alienName}</span>
                    <span
                      className={
                        done
                          ? "font-extrabold text-cosmos-success"
                          : "text-cosmos-text-muted"
                      }
                    >
                      {done ? "Concluída (+150 XP)" : "Pendente"}
                    </span>
                  </div>
                );
              })}
            </div>
            {onSummonAlien && (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playStarCollect();
                  onSummonAlien();
                  onClose?.();
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-cosmos-ink bg-cosmos-success px-4 py-1.5 font-mono text-xs font-extrabold text-cosmos-ink shadow-ink-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Rastrear Sinal do Visitante Zorg na Nave
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === "codice" && <CodexAndBadgesPanel progress={progress} />}

      {activeTab === "minijogos" && (
        <SpaceMinigamesPanel onGainXp={(xp) => onGainXp(xp)} />
      )}

      {activeTab === "meuceu" && <BirthdaySkyPanel />}
    </div>
  );
}
