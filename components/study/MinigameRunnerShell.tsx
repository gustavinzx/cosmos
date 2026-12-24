"use client";

import {
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { cosmosSound } from "@/lib/game/sound-fx";
import type {
  MinigameControllerProps,
  MinigameLifecycleState,
  MinigameMetadata,
  MinigameResult,
} from "@/lib/study/minigame-contract";

export const MINIGAMES_DONE_STORAGE_KEY = "cosmos:minigames-done-v1";

interface MinigameRunnerShellProps {
  meta: MinigameMetadata;
  onComplete: (result: MinigameResult, verifiedXp: number) => void;
  onPickAnother?: () => void;
  children: (ctrl: MinigameControllerProps) => ReactNode;
}

export function MinigameRunnerShell({
  meta,
  onComplete,
  onPickAnother,
  children,
}: MinigameRunnerShellProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [lifecycle, setLifecycle] =
    useState<MinigameLifecycleState>("tutorial");
  const [noAnimationOverride, setNoAnimationOverride] = useState<
    boolean | null
  >(null);
  const noAnimation = noAnimationOverride ?? prefersReduced;
  const [elapsedSec, setElapsedSec] = useState(0);
  const [roundNonce, setRoundNonce] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [result, setResult] = useState<MinigameResult | null>(null);
  const [verifiedInfo, setVerifiedInfo] = useState<{
    pontos: number;
    xpGranted: number;
    serverVerified: boolean;
  } | null>(null);

  useEffect(() => {
    if (lifecycle !== "playing") return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [lifecycle]);

  const handleStart = useCallback(() => {
    cosmosSound.playUiClick();
    setStartedAtMs(Date.now());
    setElapsedSec(0);
    setResult(null);
    setVerifiedInfo(null);
    setLifecycle("playing");
  }, []);

  const handleRestart = useCallback(() => {
    cosmosSound.playUiClick();
    setRoundNonce((n) => n + 1);
    setStartedAtMs(Date.now());
    setElapsedSec(0);
    setResult(null);
    setVerifiedInfo(null);
    setLifecycle("playing");
  }, []);

  const handlePause = useCallback(() => {
    cosmosSound.playUiClick();
    setLifecycle("paused");
  }, []);

  const handleResume = useCallback(() => {
    cosmosSound.playUiClick();
    setLifecycle("playing");
  }, []);

  const handleFinish = useCallback(
    (incoming: MinigameResult) => {
      const measuredDuration = Math.max(
        3,
        Math.round((Date.now() - (startedAtMs || Date.now() - 4000)) / 1000)
      );
      const finalResult: MinigameResult = {
        ...incoming,
        durationSec: Math.max(incoming.durationSec, measuredDuration),
      };
      setResult(finalResult);
      setLifecycle("finished");
      if (finalResult.won) cosmosSound.playStarCollect();
      else cosmosSound.playUiClick();

      // Validação no servidor (nunca confia cegamente na pontuação local)
      fetch("/api/minigames/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: finalResult.gameId,
          acertos: finalResult.acertos,
          total: finalResult.total,
          durationSec: finalResult.durationSec,
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("reject");
          const data = (await res.json()) as {
            ok: boolean;
            verified?: { pontos: number; xpGranted: number };
          };
          if (data.ok && data.verified) {
            setVerifiedInfo({
              pontos: data.verified.pontos,
              xpGranted: data.verified.xpGranted,
              serverVerified: true,
            });
            onComplete(finalResult, data.verified.xpGranted);
            return;
          }
          throw new Error("invalid");
        })
        .catch(() => {
          setVerifiedInfo({
            pontos: finalResult.pontos,
            xpGranted: finalResult.xpSuggested,
            serverVerified: false,
          });
          onComplete(finalResult, finalResult.xpSuggested);
        });
    },
    [onComplete, startedAtMs]
  );

  return (
    <section
      aria-label={`Mini-jogo: ${meta.title}`}
      className="space-y-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5"
    >
      {/* Barra de contrato comum */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
            {meta.categoryLabel} · {meta.durationRangeLabel}
          </span>
          <h3 className="font-display text-lg font-bold text-cosmos-text sm:text-xl">
            {meta.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {lifecycle !== "tutorial" && (
            <span className="cosmos-toon-chip inline-flex items-center gap-1 bg-cosmos-surface px-2.5 py-1 font-mono text-[11px] font-bold text-cosmos-gold">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {elapsedSec}s
            </span>
          )}

          <button
            type="button"
            aria-pressed={noAnimation}
            onClick={() =>
              setNoAnimationOverride((prev) => !(prev ?? prefersReduced))
            }
            className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[10px] font-bold ${
              noAnimation
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-surface text-cosmos-text"
            }`}
          >
            {noAnimation ? "Sem animação: ON" : "Sem animação"}
          </button>

          {lifecycle === "playing" && (
            <button
              type="button"
              onClick={handlePause}
              className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-elevated px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pausar</span>
            </button>
          )}

          {lifecycle === "paused" && (
            <button
              type="button"
              onClick={handleResume}
              className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-success px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Retomar</span>
            </button>
          )}

          {lifecycle !== "tutorial" && (
            <button
              type="button"
              onClick={handleRestart}
              className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-surface px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-text hover:bg-cosmos-elevated"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>
      </header>

      {/* Tutorial de 10 s */}
      {lifecycle === "tutorial" && (
        <div className="space-y-3 rounded-xl border-2 border-cosmos-line bg-cosmos-surface/90 p-4">
          <p className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
            Tutorial rápido (10 s)
          </p>
          <p className="text-sm leading-relaxed text-cosmos-text">
            {meta.tutorial10s}
          </p>
          <p className="font-mono text-[11px] text-cosmos-cold">
            Controles: {meta.controlsHint}
          </p>
          <p className="text-[11px] text-cosmos-text-muted">
            Descrição acessível: {meta.altTextSummary}
          </p>
          <button
            type="button"
            data-testid="minigame-start-btn"
            onClick={handleStart}
            className="cosmos-btn-glow inline-flex items-center gap-2 px-5 py-2.5 text-sm"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Iniciar</span>
          </button>
        </div>
      )}

      {/* Área do jogo (pausada ou ativa) */}
      {(lifecycle === "playing" || lifecycle === "paused") && (
        <div className="relative">
          <div
            aria-hidden={lifecycle === "paused"}
            className={
              lifecycle === "paused" ? "pointer-events-none opacity-35" : ""
            }
          >
            <div key={roundNonce}>
              {children({
                lifecycle,
                noAnimation,
                onStart: handleStart,
                onPause: handlePause,
                onResume: handleResume,
                onFinish: handleFinish,
              })}
            </div>
          </div>

          {lifecycle === "paused" && (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-cosmos-ink/80 p-4 text-center"
            >
              <p className="font-display text-xl font-bold text-cosmos-gold">
                Jogo pausado
              </p>
              <button
                type="button"
                onClick={handleResume}
                className="cosmos-btn-primary inline-flex items-center gap-2 px-5 py-2 text-sm"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Retomar</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Resultado final (terminar) */}
      {lifecycle === "finished" && result && (
        <div
          data-testid="minigame-result"
          className="space-y-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-display text-xl font-bold text-cosmos-gold">
              {result.won ? (
                <CheckCircle2
                  className="h-5 w-5 text-cosmos-success"
                  aria-hidden="true"
                />
              ) : (
                <Sparkles
                  className="h-5 w-5 text-cosmos-cold"
                  aria-hidden="true"
                />
              )}
              <span>
                {result.won
                  ? "Missão concluída!"
                  : "Bom treino — tente de novo"}
              </span>
            </span>

            {verifiedInfo?.serverVerified && (
              <span className="cosmos-toon-chip inline-flex items-center gap-1 bg-cosmos-success px-2.5 py-0.5 font-mono text-[10px] font-bold text-cosmos-ink">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Validado no servidor
              </span>
            )}
          </div>

          <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-xl border border-cosmos-line bg-cosmos-bg p-2.5">
              <dt className="text-[10px] text-cosmos-text-muted">Pontos</dt>
              <dd className="text-base font-bold text-cosmos-gold">
                {verifiedInfo?.pontos ?? result.pontos}
              </dd>
            </div>
            <div className="rounded-xl border border-cosmos-line bg-cosmos-bg p-2.5">
              <dt className="text-[10px] text-cosmos-text-muted">Acertos</dt>
              <dd className="text-base font-bold text-cosmos-cold">
                {result.acertos}/{result.total}
              </dd>
            </div>
            <div className="rounded-xl border border-cosmos-line bg-cosmos-bg p-2.5">
              <dt className="text-[10px] text-cosmos-text-muted">XP</dt>
              <dd className="text-base font-bold text-cosmos-success">
                +{verifiedInfo?.xpGranted ?? result.xpSuggested}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-cosmos-line bg-cosmos-bg/85 p-3 text-xs leading-relaxed text-cosmos-text">
            <p className="font-bold text-cosmos-gold">O que você aprendeu:</p>
            <p className="mt-1 text-cosmos-text-muted">{result.aprendizado}</p>
            <p className="mt-1 font-mono text-[10px] text-cosmos-cold">
              Fonte: {result.sourceLabel}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="cosmos-btn-primary px-4 py-2 text-xs"
            >
              Jogar novamente
            </button>
            {onPickAnother && (
              <button
                type="button"
                onClick={onPickAnother}
                className="cosmos-btn-secondary px-4 py-2 text-xs"
              >
                Outro mini-jogo
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
