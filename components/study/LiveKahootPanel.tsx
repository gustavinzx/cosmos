"use client";

import {
  Ban,
  CheckCircle2,
  Copy,
  Flag,
  GraduationCap,
  LogOut,
  Play,
  Radio,
  ShieldCheck,
  Timer,
  Trophy,
  Users,
  UserX,
  Volume2,
  VolumeX,
  Wifi,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  connectKahootRoom,
  PARTY_ROOM_TTL_MS,
  type KahootRoomSession,
  type PartyParticipant,
  type PartyPhase,
  type PartySyncState,
  type PartyTrackFilter,
} from "@/lib/multiplayer/kahoot-room";
import {
  normalizePartyPin,
  sanitizeNickname,
} from "@/lib/multiplayer/moderation";
import { buildKahootDeck } from "@/lib/study/cosmos-academy";

const ROUND_DURATION_S = 15;
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;
const OPTION_TILE_STYLES = [
  "bg-cosmos-ignition/20 border-cosmos-ignition text-cosmos-text hover:bg-cosmos-ignition/35",
  "bg-cosmos-cold/20 border-cosmos-cold text-cosmos-text hover:bg-cosmos-cold/35",
  "bg-cosmos-success/20 border-cosmos-success text-cosmos-text hover:bg-cosmos-success/35",
  "bg-cosmos-gold/20 border-cosmos-gold text-cosmos-text hover:bg-cosmos-gold/35",
] as const;

interface ServerScoreResult {
  correct: boolean;
  correctIndex: number;
  pointsEarned: number;
  explanation: string;
  source: string;
}

interface ServerRoomMember {
  user_id: string;
  nickname: string;
  role: "host" | "player";
  score: number;
  is_muted: boolean;
  is_kicked: boolean;
  joined_at: string;
}

const TRACK_OPTIONS: ReadonlyArray<{ id: PartyTrackFilter; label: string }> = [
  { id: "misto", label: "Misto (Completo)" },
  { id: "sistema-solar", label: "Sistema Solar" },
  { id: "cosmologia", label: "Cosmologia" },
  { id: "mitos-fakes", label: "Fato ou Fake" },
  { id: "astrobiologia", label: "Astrobiologia" },
];

export function LiveKahootPanel(props: { onGainXp: (amount: number) => void }) {
  const [nicknameInput, setNicknameInput] = useState("Explorador");
  const [joinPinInput, setJoinPinInput] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<PartyTrackFilter>("misto");
  const [teacherMode, setTeacherMode] = useState(false);

  const [inRoom, setInRoom] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [roomPin, setRoomPin] = useState("");
  const [connStatus, setConnStatus] = useState<
    "connecting" | "connected" | "local-only"
  >("local-only");
  const [participants, setParticipants] = useState<PartyParticipant[]>([]);
  const [serverMembers, setServerMembers] = useState<ServerRoomMember[]>([]);
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [selfUserId, setSelfUserId] = useState<string | null>(null);
  const [moderationNotice, setModerationNotice] = useState<string | null>(null);
  const [phase, setPhase] = useState<PartyPhase>("lobby");
  const [activeTrack, setActiveTrack] = useState<PartyTrackFilter>("misto");
  const [roundIdx, setRoundIdx] = useState(0);
  const [expiresAt, setExpiresAt] = useState(0);
  const [expired, setExpired] = useState(false);

  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_S);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ServerScoreResult | null>(null);
  const [myScore, setMyScore] = useState(0);
  const [copiedPin, setCopiedPin] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);

  const sessionRef = useRef<KahootRoomSession | null>(null);
  const latestStateRef = useRef<PartySyncState | null>(null);
  const myScoreRef = useRef(0);
  const roundStartedAtRef = useRef(0);

  const deck = useMemo(
    () => buildKahootDeck(roomPin, activeTrack),
    [roomPin, activeTrack]
  );
  const currentQuestion = deck[roundIdx] ?? null;

  const leaveRoom = useCallback(() => {
    sessionRef.current?.disconnect();
    sessionRef.current = null;
    latestStateRef.current = null;
    setInRoom(false);
    setIsHost(false);
    setParticipants([]);
    setServerMembers([]);
    setBlockedUserIds([]);
    setSelfUserId(null);
    setModerationNotice(null);
    setPhase("lobby");
    setRoundIdx(0);
    setPickedOption(null);
    setLastResult(null);
    setScoreError(null);
    setMyScore(0);
    myScoreRef.current = 0;
    setExpired(false);
    setXpAwarded(false);
  }, []);

  const refreshServerMembers = useCallback(async (pin: string) => {
    try {
      const res = await fetch(`/api/rooms?pin=${encodeURIComponent(pin)}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        members?: ServerRoomMember[];
        blockedUserIds?: string[];
      };
      if (data.ok && Array.isArray(data.members)) {
        setServerMembers(data.members);
        setBlockedUserIds(data.blockedUserIds ?? []);
      }
    } catch {
      // mantém estado local atual em falha transitória
    }
  }, []);

  const handleModerate = useCallback(
    async (
      action: "mute" | "unmute" | "kick" | "block" | "report",
      targetUserId: string
    ) => {
      if (!roomPin) return;
      setModerationNotice(null);
      try {
        const payload =
          action === "report"
            ? {
                action,
                pin: roomPin,
                targetUserId,
                reasonCode: "comportamento",
              }
            : { action, pin: roomPin, targetUserId };
        const res = await fetch("/api/rooms/moderate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setModerationNotice(
            data.error ?? "Não foi possível aplicar a ação de moderação."
          );
          return;
        }
        const labels: Record<typeof action, string> = {
          mute: "Participante silenciado.",
          unmute: "Participante reativado.",
          kick: "Participante expulso da sala.",
          block: "Participante bloqueado para você nesta sala.",
          report: "Denúncia registrada sem expor dados pessoais.",
        };
        setModerationNotice(labels[action]);
        await refreshServerMembers(roomPin);
      } catch {
        setModerationNotice("Falha de rede ao enviar ação de moderação.");
      }
    },
    [refreshServerMembers, roomPin]
  );

  const applyRemoteState = useCallback((state: PartySyncState) => {
    if (Date.now() > state.expiresAt) {
      setExpired(true);
      return;
    }
    latestStateRef.current = state;
    setActiveTrack(state.trackId);
    setTeacherMode(state.teacherMode);
    setExpiresAt(state.expiresAt);
    setPhase((prevPhase) => {
      if (prevPhase !== state.phase || state.phase === "question") {
        if (state.phase === "question") {
          setPickedOption(null);
          setLastResult(null);
          setScoreError(null);
          roundStartedAtRef.current = state.roundStartedAt || Date.now();
          setTimeLeft(ROUND_DURATION_S);
        }
      }
      return state.phase;
    });
    setRoundIdx(state.roundIdx);
  }, []);

  const connectToRoom = useCallback(
    (targetPin: string, hostRole: boolean, userId?: string) => {
      sessionRef.current?.disconnect();
      const safePin = normalizePartyPin(targetPin);
      if (!safePin) {
        setScoreError("Código de sala inválido (mínimo 8 caracteres).");
        return;
      }
      const safeName = sanitizeNickname(nicknameInput);
      setNicknameInput(safeName);
      setRoomPin(safePin);
      setIsHost(hostRole);
      setSelfUserId(userId ?? null);
      setInRoom(true);
      setPhase("lobby");
      setActiveTrack(selectedTrack);
      setRoundIdx(0);
      setPickedOption(null);
      setLastResult(null);
      setScoreError(null);
      setModerationNotice(null);
      setMyScore(0);
      myScoreRef.current = 0;
      setExpired(false);
      setXpAwarded(false);
      setConnStatus("connecting");

      const exp = Date.now() + PARTY_ROOM_TTL_MS;
      setExpiresAt(exp);

      const session = connectKahootRoom({
        rawPin: safePin,
        rawName: safeName,
        isHost: hostRole,
        callbacks: {
          onStatus: (s) => setConnStatus(s),
          onPeersChange: (list) => {
            setParticipants(list);
            void refreshServerMembers(safePin);
          },
          onState: (state) => applyRemoteState(state),
          onScore: () => {
            // já atualizado em participants dentro de connectKahootRoom
          },
          onSyncRequest: () => {
            if (hostRole && latestStateRef.current) {
              sessionRef.current?.sendState(latestStateRef.current);
            }
          },
        },
      });
      sessionRef.current = session;
      void refreshServerMembers(safePin);

      if (hostRole) {
        const initial: PartySyncState = {
          pin: safePin,
          hostId: session.clientId,
          teacherMode,
          trackId: selectedTrack,
          phase: "lobby",
          roundIdx: 0,
          roundStartedAt: 0,
          expiresAt: exp,
        };
        latestStateRef.current = initial;
        session.sendState(initial);
      }
    },
    [
      applyRemoteState,
      nicknameInput,
      refreshServerMembers,
      selectedTrack,
      teacherMode,
    ]
  );

  const handleCreateRoom = async () => {
    setScoreError(null);
    cosmosSound.playStarCollect();
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "kahoot",
          trackId: selectedTrack,
          teacherMode,
          nickname: sanitizeNickname(nicknameInput),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        room?: { pin: string };
        self?: { userId: string };
      };
      if (res.ok && data.ok && data.room?.pin) {
        connectToRoom(data.room.pin, true, data.self?.userId);
        return;
      }
      setScoreError(
        data.error ?? "Faça login em /quiz para criar uma sala online privada."
      );
    } catch {
      setScoreError("Não foi possível criar a sala no servidor.");
    }
  };

  const handleJoinRoom = async () => {
    const clean = normalizePartyPin(joinPinInput);
    if (clean.length < 8) {
      setScoreError("Informe o código completo da sala (mínimo 8 caracteres).");
      return;
    }
    setScoreError(null);
    cosmosSound.playUiClick();
    try {
      const res = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: clean,
          nickname: sanitizeNickname(nicknameInput),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        room?: { pin: string };
        self?: { userId: string };
      };
      if (res.ok && data.ok && data.room?.pin) {
        connectToRoom(data.room.pin, false, data.self?.userId);
        return;
      }
      setScoreError(data.error ?? "Não foi possível entrar na sala.");
    } catch {
      setScoreError("Falha de conexão ao entrar na sala.");
    }
  };

  const broadcastHostState = useCallback(
    (next: {
      phase: PartyPhase;
      roundIdx: number;
      trackId?: PartyTrackFilter;
      teacherMode?: boolean;
    }) => {
      const session = sessionRef.current;
      if (!session || !isHost) return;
      void fetch("/api/rooms/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: session.pin,
          phase: next.phase,
          roundIdx: next.roundIdx,
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: { ok?: boolean; state?: PartySyncState } | null) => {
          if (payload?.ok && payload.state) {
            latestStateRef.current = payload.state;
            session.sendState(payload.state);
            applyRemoteState(payload.state);
          }
        })
        .catch(() => {
          setScoreError("Falha ao sincronizar estado da rodada no servidor.");
        });
    },
    [applyRemoteState, isHost]
  );

  const submitAnswerToServer = useCallback(
    async (chosenIndex: number) => {
      const session = sessionRef.current;
      if (!session || submitting || pickedOption !== null) return;
      setPickedOption(chosenIndex);
      setSubmitting(true);
      setScoreError(null);

      try {
        // Sem envio de `elapsedMs`: o servidor calcula o tempo pelo próprio relógio.
        const res = await fetch("/api/quiz/party/score", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomCode: session.pin,
            roundIdx,
            chosenIndex,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          correct?: boolean;
          correctIndex?: number;
          pointsEarned?: number;
          totalScore?: number;
          explanation?: string;
          source?: string;
        };

        if (!res.ok || !data.ok) {
          setScoreError(data.error ?? "Não foi possível validar sua resposta.");
          return;
        }

        const result: ServerScoreResult = {
          correct: Boolean(data.correct),
          correctIndex: data.correctIndex ?? 0,
          pointsEarned: data.pointsEarned ?? 0,
          explanation: data.explanation ?? "",
          source: data.source ?? "Cosmos",
        };
        setLastResult(result);

        if (result.correct) {
          cosmosSound.playScannerBeep();
        } else {
          cosmosSound.playSolarAlert();
        }

        // Placar acumulado vem diretamente do servidor
        const nextScore =
          typeof data.totalScore === "number"
            ? data.totalScore
            : myScoreRef.current + result.pointsEarned;
        myScoreRef.current = nextScore;
        setMyScore(nextScore);

        session.sendScore({
          clientId: session.clientId,
          name: session.playerName,
          roundIdx,
          score: nextScore,
          lastGain: result.pointsEarned,
          lastCorrect: result.correct,
        });
      } catch {
        setScoreError("Falha de rede ao pontuar no servidor.");
      } finally {
        setSubmitting(false);
      }
    },
    [pickedOption, roundIdx, submitting]
  );

  // Timer da rodada sincronizado
  useEffect(() => {
    if (!inRoom || phase !== "question" || expired) return;
    if (timeLeft <= 0) {
      const raf = window.requestAnimationFrame(() => {
        if (!teacherMode && pickedOption === null) {
          void submitAnswerToServer(-1);
        }
        if (isHost) {
          broadcastHostState({ phase: "reveal", roundIdx });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [
    broadcastHostState,
    expired,
    inRoom,
    isHost,
    phase,
    pickedOption,
    roundIdx,
    submitAnswerToServer,
    teacherMode,
    timeLeft,
  ]);

  // Expiração automática de 30 minutos
  useEffect(() => {
    if (!inRoom || !expiresAt) return;
    const msLeft = expiresAt - Date.now();
    if (msLeft <= 0) {
      const raf = window.requestAnimationFrame(() => setExpired(true));
      return () => window.cancelAnimationFrame(raf);
    }
    const t = window.setTimeout(() => setExpired(true), msLeft);
    return () => window.clearTimeout(t);
  }, [expiresAt, inRoom]);

  // Concede XP único ao chegar no pódio
  useEffect(() => {
    if (phase === "podium" && inRoom && !xpAwarded) {
      const raf = window.requestAnimationFrame(() => {
        setXpAwarded(true);
        if (!teacherMode) {
          props.onGainXp(80);
        }
        cosmosSound.playStarCollect();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [inRoom, phase, props, teacherMode, xpAwarded]);

  // Limpeza ao desmontar
  useEffect(() => {
    return () => {
      sessionRef.current?.disconnect();
    };
  }, []);

  const handleCopyPin = () => {
    try {
      void navigator.clipboard.writeText(roomPin);
      setCopiedPin(true);
      window.setTimeout(() => setCopiedPin(false), 1800);
    } catch {
      // clipboard indisponível
    }
  };

  const sortedRanking = useMemo(
    () => [...participants].sort((a, b) => b.score - a.score),
    [participants]
  );

  const answeredCount = useMemo(
    () =>
      participants
        .filter((p) => !p.isHost || !teacherMode)
        .filter((p) => p.answeredRound === roundIdx).length,
    [participants, roundIdx, teacherMode]
  );

  const totalPlaying = useMemo(
    () => participants.filter((p) => !p.isHost || !teacherMode).length,
    [participants, teacherMode]
  );

  if (!inRoom) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {/* Criar sala */}
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-cosmos-gold">
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              Sala ao vivo · Tempo real
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-success">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Score no servidor
            </span>
          </div>
          <h3 className="mt-2 font-display text-lg font-black text-cosmos-text">
            Criar sala com PIN
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
            Cada jogador usa o próprio celular ou computador. O servidor valida
            cada resposta e calcula os pontos para evitar trapaça.
          </p>

          <div className="mt-3 space-y-2.5">
            <label className="block">
              <span className="font-mono text-[10px] font-extrabold uppercase text-cosmos-text-muted">
                Seu apelido (máx. 16 caracteres)
              </span>
              <input
                type="text"
                value={nicknameInput}
                maxLength={16}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder="Ex: Estela"
                className="mt-1 w-full rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2 text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-gold focus:outline-none"
              />
            </label>

            <div>
              <p className="font-mono text-[10px] font-extrabold uppercase text-cosmos-text-muted">
                Tema das rodadas (15 s cada)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {TRACK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedTrack(opt.id)}
                    className={`rounded-full border-2 border-cosmos-ink px-2.5 py-1 font-mono text-[10px] font-extrabold transition ${
                      selectedTrack === opt.id
                        ? "bg-cosmos-gold text-cosmos-ink"
                        : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2">
              <input
                type="checkbox"
                checked={teacherMode}
                onChange={(e) => setTeacherMode(e.target.checked)}
                className="h-4 w-4 accent-cosmos-gold"
              />
              <span className="flex items-center gap-1.5 text-xs font-bold text-cosmos-text">
                <GraduationCap
                  className="h-4 w-4 text-cosmos-cold"
                  aria-hidden="true"
                />
                Modo Professor / Turma
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleCreateRoom}
            className="cosmos-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 text-xs font-black"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Criar Sala ao Vivo
          </button>
        </div>

        {/* Entrar em sala */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-cosmos-cold">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Entrar em sala existente
            </span>
            <h3 className="mt-2 font-display text-lg font-black text-cosmos-text">
              Digite o PIN da turma
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
              Peça o código de 8 caracteres ao anfitrião ou professor. As salas
              usam canal privado autorizado por RLS no Supabase Realtime (requer
              login em{" "}
              <Link href="/quiz" className="underline text-cosmos-cold">
                /quiz
              </Link>
              ).
            </p>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={joinPinInput}
                maxLength={12}
                onChange={(e) => setJoinPinInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleJoinRoom();
                }}
                placeholder="Ex: K7M4QX9P"
                aria-label="Código PIN da sala"
                className="flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2 font-mono text-sm font-black tracking-widest text-cosmos-gold placeholder:text-cosmos-text-muted focus:border-cosmos-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={handleJoinRoom}
                className="cosmos-btn-secondary px-4 py-2 font-mono text-xs font-extrabold"
              >
                Entrar
              </button>
            </div>
            {scoreError && (
              <p
                role="alert"
                className="mt-3 rounded-xl border-2 border-cosmos-ignition bg-cosmos-surface px-3 py-2 text-xs font-bold text-cosmos-ignition"
              >
                {scoreError}
              </p>
            )}
          </div>

          <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3 text-[11px] leading-relaxed text-cosmos-text-muted">
            <p className="font-mono text-[10px] font-extrabold uppercase text-cosmos-text">
              Privacidade & limites (LGPD)
            </p>
            <p className="mt-1">
              Sem chat de texto livre. Apelido filtrado, pontuação e respostas
              ficam vinculados à sala temporária no servidor (expira em 30 min e
              é removida pela política de retenção).
            </p>
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px]">
              <Link href="/privacidade" className="underline text-cosmos-cold">
                Privacidade
              </Link>
              <Link href="/termos" className="underline text-cosmos-cold">
                Termos
              </Link>
              <Link href="/responsaveis" className="underline text-cosmos-cold">
                Responsáveis
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de status da sala */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg px-4 py-2.5 shadow-ink-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-black tracking-widest text-cosmos-gold">
            PIN: {roomPin}
          </span>
          <button
            type="button"
            onClick={handleCopyPin}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-cosmos-ink bg-cosmos-surface px-2 py-0.5 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
          >
            <Copy className="h-3 w-3" aria-hidden="true" />
            {copiedPin ? "Copiado!" : "Copiar"}
          </button>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-cold">
            <Wifi className="h-3 w-3" aria-hidden="true" />
            {connStatus === "connected"
              ? "Online · Supabase Realtime"
              : connStatus === "connecting"
                ? "Conectando..."
                : "Modo Local · Abas do navegador"}
          </span>
          {teacherMode && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-extrabold text-cosmos-gold">
              <GraduationCap className="h-3 w-3" aria-hidden="true" />
              Modo Professor
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold text-cosmos-text-muted">
            Expira em 30 min · {participants.length} conectado
            {participants.length === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={leaveRoom}
            className="inline-flex items-center gap-1 rounded-lg border-2 border-cosmos-ink bg-cosmos-surface px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>

      {expired && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-5 text-center">
          <p className="font-display text-lg font-black text-cosmos-text">
            Esta sala expirou após 30 minutos
          </p>
          <p className="mt-1 text-xs text-cosmos-text-muted">
            Crie um novo PIN para continuar jogando com a turma.
          </p>
          <button
            type="button"
            onClick={leaveRoom}
            className="cosmos-btn-primary mt-3 px-4 py-2 text-xs font-extrabold"
          >
            Voltar ao lobby
          </button>
        </div>
      )}

      {/* LOBBY */}
      {!expired && phase === "lobby" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <p className="font-mono text-[10px] font-extrabold uppercase text-cosmos-success">
              Tripulação conectada (
              {serverMembers.length > 0
                ? serverMembers.length
                : participants.length}
              )
            </p>
            <div className="mt-2.5 space-y-1.5">
              {serverMembers.length > 0
                ? serverMembers.map((m, idx) => {
                    const isSelf = selfUserId === m.user_id;
                    const isBlocked = blockedUserIds.includes(m.user_id);
                    return (
                      <div
                        key={m.user_id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-bold text-cosmos-text">
                            #{idx + 1} · {m.nickname}
                            {isSelf ? " (você)" : ""}
                          </span>
                          <span className="ml-2 font-mono text-[10px] font-extrabold uppercase text-cosmos-cold">
                            {m.role === "host"
                              ? teacherMode
                                ? "Professor"
                                : "Anfitrião"
                              : m.is_muted
                                ? "Silenciado"
                                : "Jogador"}
                          </span>
                          {isBlocked && (
                            <span className="ml-2 font-mono text-[10px] font-bold text-cosmos-ignition">
                              Bloqueado
                            </span>
                          )}
                        </div>
                        {!isSelf && (
                          <div className="flex flex-wrap items-center gap-1">
                            {isHost && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleModerate(
                                      m.is_muted ? "unmute" : "mute",
                                      m.user_id
                                    )
                                  }
                                  title={
                                    m.is_muted
                                      ? "Reativar participante"
                                      : "Silenciar participante"
                                  }
                                  aria-label={
                                    m.is_muted
                                      ? `Reativar ${m.nickname}`
                                      : `Silenciar ${m.nickname}`
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-cosmos-ink bg-cosmos-bg px-2 py-1 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
                                >
                                  {m.is_muted ? (
                                    <Volume2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <VolumeX
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {m.is_muted ? "Reativar" : "Silenciar"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleModerate("kick", m.user_id)
                                  }
                                  aria-label={`Expulsar ${m.nickname}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-cosmos-ignition bg-cosmos-bg px-2 py-1 font-mono text-[10px] font-bold text-cosmos-ignition hover:bg-cosmos-elevated"
                                >
                                  <UserX
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  Expulsar
                                </button>
                              </>
                            )}
                            {!isBlocked && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleModerate("block", m.user_id)
                                }
                                aria-label={`Bloquear ${m.nickname}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-cosmos-ink bg-cosmos-bg px-2 py-1 font-mono text-[10px] font-bold text-cosmos-text-muted hover:text-cosmos-text"
                              >
                                <Ban className="h-3 w-3" aria-hidden="true" />
                                Bloquear
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                void handleModerate("report", m.user_id)
                              }
                              aria-label={`Denunciar ${m.nickname}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-cosmos-ink bg-cosmos-bg px-2 py-1 font-mono text-[10px] font-bold text-cosmos-text-muted hover:text-cosmos-ignition"
                            >
                              <Flag className="h-3 w-3" aria-hidden="true" />
                              Denunciar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                : participants.map((p, idx) => (
                    <div
                      key={p.clientId}
                      className="flex items-center justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2"
                    >
                      <span className="font-mono text-xs font-bold text-cosmos-text">
                        #{idx + 1} · {p.name}
                      </span>
                      <span className="font-mono text-[10px] font-extrabold uppercase text-cosmos-cold">
                        {p.isHost
                          ? teacherMode
                            ? "Professor"
                            : "Anfitrião"
                          : "Jogador"}
                      </span>
                    </div>
                  ))}
            </div>
            {moderationNotice && (
              <p
                role="status"
                className="mt-2.5 rounded-lg border border-cosmos-cold bg-cosmos-surface px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-cold"
              >
                {moderationNotice}
              </p>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 shadow-ink-sm">
            <div>
              <p className="font-mono text-[10px] font-extrabold uppercase text-cosmos-text-muted">
                Configuração da partida
              </p>
              <p className="mt-2 font-display text-xl font-black text-cosmos-text">
                {TRACK_OPTIONS.find((t) => t.id === activeTrack)?.label} ·{" "}
                {deck.length} rodadas
              </p>
              <p className="mt-1 text-xs text-cosmos-text-muted">
                {isHost
                  ? "Quando todos entrarem com o PIN acima, clique em iniciar para sincronizar a pergunta 1."
                  : "Aguardando o anfitrião iniciar a primeira rodada..."}
              </p>
            </div>
            {isHost ? (
              <button
                type="button"
                onClick={() => {
                  cosmosSound.playStarCollect();
                  broadcastHostState({ phase: "question", roundIdx: 0 });
                }}
                className="cosmos-btn-primary mt-4 inline-flex w-full items-center justify-center gap-2 px-5 py-2.5 text-sm font-black"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Iniciar Partida ({deck.length} perguntas)
              </button>
            ) : (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface px-3 py-2.5 text-center font-mono text-xs font-bold text-cosmos-gold">
                Sincronizado · Pronto para começar
              </div>
            )}
          </div>
        </div>
      )}

      {/* PERGUNTA E REVELAÇÃO */}
      {!expired &&
        (phase === "question" || phase === "reveal") &&
        currentQuestion && (
          <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-5 shadow-ink-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-cosmos-gold">
                  Rodada {roundIdx + 1}/{deck.length}
                </span>
                <span className="font-mono text-xs font-bold text-cosmos-cold">
                  Respostas: {answeredCount}/{Math.max(1, totalPlaying)}
                </span>
                {!teacherMode && (
                  <span className="font-mono text-xs font-bold text-cosmos-success">
                    Seus pts: {myScore}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-black text-cosmos-gold">
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>{timeLeft}s</span>
              </div>
            </div>

            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-surface">
              <div
                className={`h-full transition-all duration-500 ${
                  timeLeft <= 4 ? "bg-cosmos-ignition" : "bg-cosmos-cold"
                }`}
                style={{ width: `${(timeLeft / ROUND_DURATION_S) * 100}%` }}
              />
            </div>

            <h3 className="mt-4 font-display text-xl font-black leading-snug text-cosmos-text">
              {currentQuestion.prompt}
            </h3>

            {isHost && teacherMode ? (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3.5 text-xs text-cosmos-text-muted">
                <p className="font-mono font-extrabold uppercase text-cosmos-cold">
                  Visão do Professor
                </p>
                <p className="mt-1">
                  Acompanhe as respostas da turma ao vivo ({answeredCount}/
                  {Math.max(1, totalPlaying)} responderam). Clique em revelar
                  quando desejar explicar o conceito.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((opt, idx) => {
                  const locked =
                    phase === "reveal" || pickedOption !== null || submitting;
                  let style: string = OPTION_TILE_STYLES[idx];
                  if (lastResult && phase === "reveal") {
                    if (idx === lastResult.correctIndex) {
                      style =
                        "border-cosmos-ink bg-cosmos-success text-cosmos-ink";
                    } else if (idx === pickedOption) {
                      style =
                        "border-cosmos-ink bg-cosmos-ignition text-cosmos-ink";
                    } else {
                      style =
                        "border-cosmos-ink bg-cosmos-surface/50 text-cosmos-text-muted opacity-60";
                    }
                  } else if (pickedOption === idx) {
                    style = "border-cosmos-ink bg-cosmos-gold text-cosmos-ink";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={locked}
                      onClick={() => void submitAnswerToServer(idx)}
                      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-xs font-extrabold shadow-ink-xs transition active:translate-y-0.5 ${style}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-cosmos-ink bg-cosmos-bg font-mono text-xs font-black text-cosmos-text">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {scoreError && (
              <p className="mt-3 rounded-xl border-2 border-cosmos-ignition bg-cosmos-surface px-3 py-2 text-xs font-bold text-cosmos-ignition">
                {scoreError}
              </p>
            )}

            {lastResult && (
              <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-3.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold uppercase text-cosmos-gold">
                  {lastResult.correct ? (
                    <>
                      <CheckCircle2
                        className="h-4 w-4 text-cosmos-success"
                        aria-hidden="true"
                      />
                      Validado pelo servidor · +{lastResult.pointsEarned} pts
                    </>
                  ) : (
                    <>
                      <XCircle
                        className="h-4 w-4 text-cosmos-ignition"
                        aria-hidden="true"
                      />
                      0 pts nesta rodada
                    </>
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  {lastResult.explanation}
                </p>
                <p className="mt-1 font-mono text-[10px] text-cosmos-cold">
                  Fonte: {lastResult.source}
                </p>
              </div>
            )}

            {isHost && (
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                {phase === "question" ? (
                  <button
                    type="button"
                    onClick={() =>
                      broadcastHostState({ phase: "reveal", roundIdx })
                    }
                    className="cosmos-btn-secondary px-4 py-2 font-mono text-xs font-extrabold"
                  >
                    Revelar resposta para a sala
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (roundIdx + 1 < deck.length) {
                        broadcastHostState({
                          phase: "question",
                          roundIdx: roundIdx + 1,
                        });
                      } else {
                        broadcastHostState({ phase: "podium", roundIdx });
                      }
                    }}
                    className="cosmos-btn-primary px-5 py-2 font-mono text-xs font-extrabold"
                  >
                    {roundIdx + 1 < deck.length
                      ? "Próxima Rodada →"
                      : "Ver Pódio Final →"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

      {/* PÓDIO */}
      {!expired && phase === "podium" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-6 text-center shadow-ink-sm">
          <Trophy
            className="mx-auto h-10 w-10 text-cosmos-gold"
            aria-hidden="true"
          />
          <h3 className="mt-2 font-display text-2xl font-black text-cosmos-text">
            Pódio da Sala {roomPin}
          </h3>
          {!teacherMode && (
            <p className="mt-1 font-mono text-xs font-bold text-cosmos-success">
              +80 XP adicionados ao seu perfil da Academia!
            </p>
          )}
          <div className="mx-auto mt-4 max-w-md space-y-2 text-left">
            {sortedRanking.map((p, idx) => (
              <div
                key={p.clientId}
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
          {isHost && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  myScoreRef.current = 0;
                  setMyScore(0);
                  setXpAwarded(false);
                  broadcastHostState({ phase: "question", roundIdx: 0 });
                }}
                className="cosmos-btn-primary px-5 py-2 text-xs font-extrabold"
              >
                Jogar Novamente
              </button>
              <button
                type="button"
                onClick={() =>
                  broadcastHostState({ phase: "lobby", roundIdx: 0 })
                }
                className="cosmos-btn-secondary px-4 py-2 text-xs font-extrabold"
              >
                Voltar ao Lobby
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
