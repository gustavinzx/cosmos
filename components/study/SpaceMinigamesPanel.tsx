"use client";

import { CheckCircle2, Flame, Radio, Rocket, Target } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  MINIGAMES_DONE_STORAGE_KEY,
  MinigameRunnerShell,
} from "@/components/study/MinigameRunnerShell";
import {
  AsteroidRadarGame,
  ConstellationConnectGame,
} from "@/components/study/minigames/ConstellationAndRadarGames";
import {
  GalaxyClassifyGame,
  SizeCompareGame,
} from "@/components/study/minigames/GalaxyAndSizeGames";
import {
  LunarLander2DGame,
  SatelliteOrbitGame,
} from "@/components/study/minigames/LunarAndOrbitGames";
import {
  MemoryCosmicGame,
  SwipeFactOrFakeGame,
} from "@/components/study/minigames/MemoryAndSwipeGames";
import {
  PlanetOrderGame,
  TimelineOrderGame,
} from "@/components/study/minigames/PlanetOrderAndTimelineGames";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  getMinigameMetadata,
  S3_MINIGAMES_CATALOG,
  type MinigameCategory,
  type MinigameResult,
  type S3MinigameId,
} from "@/lib/study/minigame-contract";
import {
  evaluateMarsLaunchWindow,
  evaluateRadioTuning,
  simulateGolfShot,
  SPACE_RADIO_SIGNALS,
} from "@/lib/study/minigames-physics";

type ClassicId = "golfe" | "marte" | "radio";

interface SpaceMinigamesPanelProps {
  onGainXp: (amount: number) => void;
  initialGameId?: S3MinigameId | null;
}

const CATEGORY_FILTERS: ReadonlyArray<{
  id: MinigameCategory | "todos";
  label: string;
}> = [
  { id: "todos", label: "Todos (10)" },
  { id: "sistema-solar", label: "Sistema Solar" },
  { id: "fisica-orbital", label: "Física Orbital" },
  { id: "universo-profundo", label: "Universo Profundo" },
  { id: "historia-ciencia", label: "História & Checagem" },
];

export function SpaceMinigamesPanel({
  onGainXp,
  initialGameId = null,
}: SpaceMinigamesPanelProps) {
  const [sectionOverride, setSectionOverride] = useState<
    "kit" | "classicos" | null
  >(null);
  const [category, setCategory] = useState<MinigameCategory | "todos">("todos");
  const [activeGameOverride, setActiveGameOverride] = useState<
    S3MinigameId | null | undefined
  >(undefined);
  const section = sectionOverride ?? (initialGameId ? "kit" : "kit");
  const activeGameId =
    activeGameOverride !== undefined ? activeGameOverride : initialGameId;
  const setSection = setSectionOverride;
  const setActiveGameId = setActiveGameOverride;
  const [doneIds, setDoneIds] = useState<Set<string>>(() => new Set());

  // Clássicos de física preservados
  const [classicGame, setClassicGame] = useState<ClassicId>("golfe");
  const [golfAngle, setGolfAngle] = useState(45);
  const [golfPower, setGolfPower] = useState(65);
  const [golfShot, setGolfShot] = useState<ReturnType<
    typeof simulateGolfShot
  > | null>(null);
  const [phaseAngle, setPhaseAngle] = useState(18);
  const [marsResult, setMarsResult] = useState<ReturnType<
    typeof evaluateMarsLaunchWindow
  > | null>(null);
  const [signalIdx, setSignalIdx] = useState(0);
  const [tunedFreq, setTunedFreq] = useState(60);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(MINIGAMES_DONE_STORAGE_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            setDoneIds(
              new Set(arr.filter((v): v is string => typeof v === "string"))
            );
          }
        }
      } catch {
        // ignora
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const markComplete = useCallback(
    (id: string, xpAmount: number) => {
      setDoneIds((prev) => {
        const next = new Set(prev);
        const isFirst = !prev.has(id);
        next.add(id);
        try {
          window.localStorage.setItem(
            MINIGAMES_DONE_STORAGE_KEY,
            JSON.stringify(Array.from(next))
          );
        } catch {
          // ignora
        }
        onGainXp(isFirst ? xpAmount : Math.min(15, xpAmount));
        return next;
      });
    },
    [onGainXp]
  );

  const handleMinigameComplete = useCallback(
    (result: MinigameResult, verifiedXp: number) => {
      if (result.won) {
        markComplete(result.gameId, verifiedXp);
      } else {
        onGainXp(Math.min(10, verifiedXp));
      }
    },
    [markComplete, onGainXp]
  );

  const visibleGames = S3_MINIGAMES_CATALOG.filter(
    (g) => category === "todos" || g.category === category
  );
  const completedKitCount = S3_MINIGAMES_CATALOG.filter((g) =>
    doneIds.has(g.id)
  ).length;

  const activeSignal = SPACE_RADIO_SIGNALS[signalIdx];
  const radioEval = evaluateRadioTuning(tunedFreq, activeSignal.freqMhz);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={section === "kit"}
            onClick={() => setSection("kit")}
            className={`cosmos-toon-btn px-3.5 py-2 text-xs font-bold ${
              section === "kit"
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
            }`}
          >
            Kit 2D S3 ({completedKitCount}/{S3_MINIGAMES_CATALOG.length})
          </button>
          <button
            type="button"
            aria-pressed={section === "classicos"}
            onClick={() => setSection("classicos")}
            className={`cosmos-toon-btn px-3.5 py-2 text-xs font-bold ${
              section === "classicos"
                ? "bg-cosmos-gold text-cosmos-ink"
                : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
            }`}
          >
            Clássicos de Física (Golfe, Marte, Rádio)
          </button>
        </div>
      </div>

      {section === "kit" && (
        <>
          {activeGameId ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setActiveGameId(null)}
                className="cosmos-toon-btn bg-cosmos-surface px-3 py-1.5 font-mono text-xs font-bold text-cosmos-cold hover:bg-cosmos-elevated"
              >
                ← Voltar ao catálogo de 10 mini-jogos
              </button>

              <MinigameRunnerShell
                meta={getMinigameMetadata(activeGameId)}
                onComplete={handleMinigameComplete}
                onPickAnother={() => setActiveGameId(null)}
              >
                {(ctrl) => {
                  switch (activeGameId) {
                    case "ordenar-planetas":
                      return <PlanetOrderGame {...ctrl} />;
                    case "ligar-constelacoes":
                      return <ConstellationConnectGame {...ctrl} />;
                    case "classificar-galaxia":
                      return <GalaxyClassifyGame {...ctrl} />;
                    case "pouso-lunar":
                      return <LunarLander2DGame {...ctrl} />;
                    case "satelite-orbita":
                      return <SatelliteOrbitGame {...ctrl} />;
                    case "qual-e-maior":
                      return <SizeCompareGame {...ctrl} />;
                    case "linha-do-tempo":
                      return <TimelineOrderGame {...ctrl} />;
                    case "radar-asteroides":
                      return <AsteroidRadarGame {...ctrl} />;
                    case "memoria-cosmica":
                      return <MemoryCosmicGame {...ctrl} />;
                    case "fato-ou-fake":
                      return <SwipeFactOrFakeGame {...ctrl} />;
                  }
                }}
              </MinigameRunnerShell>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={category === cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[10px] font-bold ${
                      category === cat.id
                        ? "bg-cosmos-cold text-cosmos-ink"
                        : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {visibleGames.map((g) => {
                  const done = doneIds.has(g.id);
                  return (
                    <article
                      key={g.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                            {g.categoryLabel} · {g.durationRangeLabel}
                          </span>
                          {done && (
                            <CheckCircle2
                              className="h-4 w-4 text-cosmos-success"
                              aria-label="Concluído"
                            />
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-cosmos-text">
                          {g.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                          {g.tutorial10s}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-cosmos-gold">
                          +{g.xpReward} XP
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            cosmosSound.playUiClick();
                            setActiveGameId(g.id);
                          }}
                          className={`cosmos-toon-btn px-3.5 py-1.5 font-mono text-xs font-bold ${
                            done
                              ? "bg-cosmos-success text-cosmos-ink"
                              : "bg-cosmos-gold text-cosmos-ink"
                          }`}
                        >
                          {done ? "Jogar de novo" : "Jogar"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {section === "classicos" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "golfe", label: "Golfe Lunar", icon: Target },
                { id: "marte", label: "Janela Marte", icon: Rocket },
                { id: "radio", label: "Rádio Espacial", icon: Radio },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={classicGame === t.id}
                  onClick={() => setClassicGame(t.id)}
                  className={`cosmos-toon-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
                    classicGame === t.id
                      ? "bg-cosmos-cold text-cosmos-ink"
                      : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                  {doneIds.has(t.id) && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-cosmos-success" />
                  )}
                </button>
              );
            })}
          </div>

          {classicGame === "golfe" && (
            <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
              <p className="font-mono text-[11px] font-bold text-cosmos-cold">
                Tutorial (10 s): ajuste ângulo e força para acertar a bandeira a
                120 m na gravidade lunar (1,62 m/s² — 1/6 da Terra).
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
                    if (res.hitTarget) markComplete("golfe", 35);
                    else cosmosSound.playUiClick();
                  }}
                  className="cosmos-btn-primary"
                >
                  Dar tacada
                </button>
                {golfShot && (
                  <p className="font-mono text-xs text-cosmos-text">
                    Na Lua: <strong>{Math.round(golfShot.moonRangeM)} m</strong>{" "}
                    · Na Terra seria:{" "}
                    <strong>{Math.round(golfShot.earthRangeM)} m</strong>{" "}
                    {golfShot.hitTarget ? "— Na bandeira!" : "— Tente de novo."}
                  </p>
                )}
              </div>
            </div>
          )}

          {classicGame === "marte" && (
            <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
              <p className="font-mono text-[11px] font-bold text-cosmos-cold">
                Tutorial (10 s): mova Marte até a janela de Hohmann (~44° à
                frente da Terra) e dispare a missão!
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
                  <circle
                    cx="132"
                    cy="90"
                    r="5"
                    fill={COSMOS_COLORS.coldData}
                  />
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
                      if (res.success) markComplete("marte", 35);
                      else cosmosSound.playUiClick();
                    }}
                    className="cosmos-btn-primary"
                  >
                    Lançar missão para Marte
                  </button>
                  {marsResult && (
                    <p className="rounded-xl border border-cosmos-line bg-cosmos-surface p-2.5 text-xs text-cosmos-text-muted">
                      {marsResult.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {classicGame === "radio" && (
            <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
              <p className="font-mono text-[11px] font-bold text-cosmos-cold">
                Tutorial (10 s): deslize o sintonizador até travar o sinal
                cósmico (simulação sonora didática).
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
                  Frequência: {tunedFreq.toFixed(1)} MHz · Força:{" "}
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
                    if (radioEval.locked) markComplete("radio", 35);
                  }}
                  className="cosmos-btn-primary"
                >
                  Confirmar sintonia
                </button>
                {radioEval.locked && (
                  <span className="cosmos-chip-reward inline-flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    Sinal travado!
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
      )}
    </div>
  );
}
