"use client";

import { CheckCircle2, Flame, Radio, Rocket, Target } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  createInitialLanderState,
  evaluateMarsLaunchWindow,
  evaluateRadioTuning,
  simulateGolfShot,
  SPACE_RADIO_SIGNALS,
  stepLunarLander,
  type LunarLanderState,
} from "@/lib/study/minigames-physics";

type MinigameId = "pouso" | "golfe" | "marte" | "radio";
const STORAGE_KEY = "cosmos:minigames-done-v1";

export function SpaceMinigamesPanel({
  onGainXp,
}: {
  onGainXp: (amount: number) => void;
}) {
  const [game, setGame] = useState<MinigameId>("golfe");
  const [doneIds, setDoneIds] = useState<Set<MinigameId>>(() => new Set());

  // Pouso lunar
  const [lander, setLander] = useState<LunarLanderState>(() =>
    createInitialLanderState()
  );
  const [landerRunning, setLanderRunning] = useState(false);
  const [thrustOn, setThrustOn] = useState(false);

  // Golfe lunar
  const [golfAngle, setGolfAngle] = useState(45);
  const [golfPower, setGolfPower] = useState(65);
  const [golfShot, setGolfShot] = useState<ReturnType<
    typeof simulateGolfShot
  > | null>(null);

  // Hohmann até Marte
  const [phaseAngle, setPhaseAngle] = useState(18);
  const [marsResult, setMarsResult] = useState<ReturnType<
    typeof evaluateMarsLaunchWindow
  > | null>(null);

  // Rádio espacial
  const [signalIdx, setSignalIdx] = useState(0);
  const [tunedFreq, setTunedFreq] = useState(60);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) setDoneIds(new Set(arr as MinigameId[]));
        }
      } catch {
        // ignora
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const markComplete = useCallback(
    (id: MinigameId) => {
      setDoneIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        try {
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(Array.from(next))
          );
        } catch {
          // ignora
        }
        onGainXp(50);
        cosmosSound.playStarCollect();
        return next;
      });
    },
    [onGainXp]
  );

  // Loop leve do pouso lunar
  useEffect(() => {
    if (!landerRunning || game !== "pouso" || lander.status !== "flying")
      return;
    const id = window.setInterval(() => {
      setLander((prev) => {
        const next = stepLunarLander(prev, thrustOn, 0.06);
        if (next.status === "landed") {
          setLanderRunning(false);
          markComplete("pouso");
        } else if (next.status === "crashed") {
          setLanderRunning(false);
          cosmosSound.playSolarAlert();
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [landerRunning, game, thrustOn, lander.status, markComplete]);

  // Suporte ao teclado (Espaço = empuxo) no pouso lunar
  useEffect(() => {
    if (game !== "pouso") return;
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setThrustOn(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") setThrustOn(false);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [game]);

  const activeSignal = SPACE_RADIO_SIGNALS[signalIdx];
  const radioEval = evaluateRadioTuning(tunedFreq, activeSignal.freqMhz);

  const tabs: ReadonlyArray<{
    id: MinigameId;
    label: string;
    icon: typeof Flame;
  }> = [
    { id: "golfe", label: "Golfe Lunar", icon: Target },
    { id: "pouso", label: "Pouso Lunar", icon: Flame },
    { id: "marte", label: "Janela Marte", icon: Rocket },
    { id: "radio", label: "Rádio Espacial", icon: Radio },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = game === t.id;
          const done = doneIds.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setGame(t.id)}
              className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.label}</span>
              {done && (
                <CheckCircle2
                  className="h-3.5 w-3.5 text-cosmos-success"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 1. GOLFE LUNAR (1/6 g) */}
      {game === "golfe" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold text-cosmos-cold">
            Tutorial (10 s): ajuste ângulo e força para acertar a bandeira a 120
            m na gravidade lunar (1,62 m/s² — 1/6 da Terra).
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-bold text-cosmos-text">
              <span>Ângulo: {golfAngle}°</span>
              <input
                type="range"
                min={15}
                max={75}
                value={golfAngle}
                onChange={(e) => setGolfAngle(Number(e.target.value))}
                className="w-full accent-cosmos-gold"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-cosmos-text">
              <span>Força: {golfPower}%</span>
              <input
                type="range"
                min={20}
                max={100}
                value={golfPower}
                onChange={(e) => setGolfPower(Number(e.target.value))}
                className="w-full accent-cosmos-ignition"
              />
            </label>
          </div>

          <svg
            viewBox="0 0 260 100"
            className="mt-4 h-36 w-full rounded-xl border border-cosmos-line bg-cosmos-night"
            aria-label="Trajetória da tacada lunar"
          >
            <line
              x1="10"
              y1="88"
              x2="250"
              y2="88"
              stroke={COSMOS_COLORS.lineStrong}
              strokeWidth="2"
            />
            {/* Bandeira alvo a 120 m */}
            <line
              x1="130"
              y1="88"
              x2="130"
              y2="56"
              stroke={COSMOS_COLORS.sunGold}
              strokeWidth="2.5"
            />
            <polygon
              points="130,56 146,62 130,68"
              fill={COSMOS_COLORS.ignition}
            />
            {golfShot && (
              <polyline
                fill="none"
                stroke={COSMOS_COLORS.coldData}
                strokeWidth="2.5"
                points={golfShot.points
                  .map(
                    (pt) =>
                      `${(10 + pt.x).toFixed(1)},${Math.max(8, 88 - pt.y * 1.1).toFixed(1)}`
                  )
                  .join(" ")}
              />
            )}
          </svg>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const res = simulateGolfShot(golfAngle, golfPower, 120);
                setGolfShot(res);
                if (res.hitTarget) markComplete("golfe");
                else cosmosSound.playUiClick();
              }}
              className="cosmos-btn-primary"
            >
              Dar tacada
            </button>
            {golfShot && (
              <p className="font-mono text-xs text-cosmos-text">
                Na Lua: <strong>{Math.round(golfShot.moonRangeM)} m</strong> ·
                Na Terra seria:{" "}
                <strong>{Math.round(golfShot.earthRangeM)} m</strong>{" "}
                {golfShot.hitTarget
                  ? "— Na bandeira! (+50 XP)"
                  : "— Ajuste e tente de novo!"}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 2. POUSO LUNAR */}
      {game === "pouso" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold text-cosmos-cold">
            Tutorial (10 s): segure <strong>Empuxo</strong> (ou{" "}
            <strong>Espaço</strong>) para tocar o solo lunar com velocidade
            vertical menor que 3,2 m/s.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-xs text-cosmos-text">
            <span>Altitude: {lander.altitudeM.toFixed(1)} m</span>
            <span>Vel.: {lander.velocityYMs.toFixed(1)} m/s</span>
            <span>Combustível: {Math.round(lander.fuelPct)}%</span>
          </div>
          <div className="relative mt-3 h-36 w-full overflow-hidden rounded-xl border border-cosmos-line bg-cosmos-night">
            <div
              className="absolute left-1/2 h-6 w-6 -translate-x-1/2 rounded-t-full border-2 border-cosmos-ink bg-cosmos-cream"
              style={{
                bottom: `${Math.max(4, Math.min(82, (lander.altitudeM / 65) * 80))}%`,
              }}
            >
              {thrustOn && lander.fuelPct > 0 && (
                <div className="mx-auto mt-5 h-3 w-2 rounded-b-full bg-cosmos-ignition" />
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 h-2 bg-cosmos-line-strong" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLander(createInitialLanderState());
                setThrustOn(false);
                setLanderRunning(true);
              }}
              className="cosmos-btn-secondary"
            >
              {landerRunning ? "Reiniciar" : "Iniciar descida"}
            </button>
            <button
              type="button"
              onPointerDown={() => setThrustOn(true)}
              onPointerUp={() => setThrustOn(false)}
              onPointerLeave={() => setThrustOn(false)}
              onPointerCancel={() => setThrustOn(false)}
              className="cosmos-btn-primary touch-none select-none"
            >
              Segurar Empuxo [Espaço]
            </button>
            {lander.status === "landed" && (
              <span className="cosmos-chip-reward">Pouso suave! +50 XP</span>
            )}
            {lander.status === "crashed" && (
              <span className="cosmos-chip-action">
                Impacto forte ({lander.velocityYMs.toFixed(1)} m/s) — tente
                novamente!
              </span>
            )}
          </div>
        </div>
      )}

      {/* 3. TRANSFERÊNCIA ORBITAL (HOHMANN) ATÉ MARTE */}
      {game === "marte" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold text-cosmos-cold">
            Tutorial (10 s): mova Marte até a janela de Hohmann (~44° à frente
            da Terra) e dispare a missão!
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <svg
              viewBox="0 0 180 180"
              className="h-44 w-44 shrink-0 self-center rounded-xl border border-cosmos-line bg-cosmos-night"
              aria-label="Diagrama orbital Terra e Marte"
            >
              <circle cx="90" cy="90" r="10" fill={COSMOS_COLORS.sunGold} />
              <circle
                cx="90"
                cy="90"
                r="42"
                fill="none"
                stroke={COSMOS_COLORS.coldData}
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle
                cx="90"
                cy="90"
                r="70"
                fill="none"
                stroke={COSMOS_COLORS.ignition}
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              {/* Terra em 0° */}
              <circle cx="132" cy="90" r="5" fill={COSMOS_COLORS.coldData} />
              {/* Marte no ângulo escolhido */}
              <circle
                cx={90 + Math.cos((-phaseAngle * Math.PI) / 180) * 70}
                cy={90 + Math.sin((-phaseAngle * Math.PI) / 180) * 70}
                r="5.5"
                fill={COSMOS_COLORS.ignition}
              />
            </svg>
            <div className="flex-1 space-y-3">
              <label className="block text-xs font-bold text-cosmos-text">
                <span>Ângulo de fase de Marte: {phaseAngle}°</span>
                <input
                  type="range"
                  min={0}
                  max={180}
                  value={phaseAngle}
                  onChange={(e) => setPhaseAngle(Number(e.target.value))}
                  className="mt-1 w-full accent-cosmos-gold"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  const res = evaluateMarsLaunchWindow(phaseAngle);
                  setMarsResult(res);
                  if (res.success) markComplete("marte");
                  else cosmosSound.playUiClick();
                }}
                className="cosmos-btn-primary"
              >
                Lançar missão para Marte
              </button>
              {marsResult && (
                <p
                  className={`rounded-xl border border-cosmos-line p-2.5 text-xs ${
                    marsResult.success
                      ? "bg-cosmos-success/20 text-cosmos-text"
                      : "bg-cosmos-surface text-cosmos-text-muted"
                  }`}
                >
                  {marsResult.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. RÁDIO ESPACIAL */}
      {game === "radio" && (
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold text-cosmos-cold">
            Tutorial (10 s): deslize o sintonizador até travar o sinal cósmico
            (força 90%+) com síntese sonora didática.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {SPACE_RADIO_SIGNALS.map((sig, i) => (
              <button
                key={sig.id}
                type="button"
                onClick={() => setSignalIdx(i)}
                className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[11px] font-bold ${
                  signalIdx === i
                    ? "bg-cosmos-cold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text"
                }`}
              >
                {sig.label}
              </button>
            ))}
          </div>
          <label className="mt-4 block text-xs font-bold text-cosmos-text">
            <span>
              Frequência: {tunedFreq.toFixed(1)} MHz · Força do sinal:{" "}
              {radioEval.strengthPct}%
            </span>
            <input
              type="range"
              min={15}
              max={155}
              step={0.5}
              value={tunedFreq}
              onChange={(e) => setTunedFreq(Number(e.target.value))}
              className="mt-1 w-full accent-cosmos-cold"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                cosmosSound.playScannerBeep();
                if (radioEval.locked) markComplete("radio");
              }}
              className="cosmos-btn-primary"
            >
              Confirmar sintonia
            </button>
            {radioEval.locked ? (
              <span className="cosmos-chip-reward">
                Sinal travado! {activeSignal.label}
              </span>
            ) : (
              <span className="font-mono text-[11px] text-cosmos-text-muted">
                Dica de busca: próximo de{" "}
                {Math.round(activeSignal.freqMhz / 10) * 10} MHz
              </span>
            )}
          </div>
          {radioEval.locked && (
            <p className="mt-3 rounded-xl border border-cosmos-line bg-cosmos-surface p-3 text-xs text-cosmos-text-muted">
              <strong className="text-cosmos-text">
                {activeSignal.label}:
              </strong>{" "}
              {activeSignal.description} ({activeSignal.sourceLabel})
            </p>
          )}
        </div>
      )}
    </div>
  );
}
