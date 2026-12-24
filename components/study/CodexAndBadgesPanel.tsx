"use client";

import {
  CheckCircle2,
  Compass,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  discoverEasterEgg,
  EASTER_EGG_FOUND_EVENT,
  EASTER_EGGS,
  loadDiscoveredEasterEggs,
} from "@/lib/game/easter-eggs";
import {
  computeCodexSummary,
  type MissionBadgeSpec,
  type SuitUnlockSpec,
} from "@/lib/study/codex";
import type { CosmosAcademyProgress } from "@/lib/study/cosmos-academy";
import {
  MAP_VISITED_EVENT,
  MAP_VISITED_STORAGE_KEY,
  UNIVERSE_MAP_NODES,
} from "@/lib/universe/map-2d-data";
import {
  ALL_WORLD_PROFILES,
  WORLD_COLLECTIBLES_STORAGE_KEY,
  WORLD_MISSIONS_STORAGE_KEY,
  WORLD_PROGRESS_EVENT,
} from "@/lib/worlds";

const SUIT_STORAGE_KEY = "cosmos:suit-theme-v1";

function MissionBadgeEmblem({
  motif,
  unlocked,
}: {
  motif: MissionBadgeSpec["motif"];
  unlocked: boolean;
}) {
  const accent = unlocked ? COSMOS_COLORS.sunGold : COSMOS_COLORS.lineStrong;
  const secondary = unlocked ? COSMOS_COLORS.coldData : COSMOS_COLORS.line;
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="24"
        cy="24"
        r="21"
        fill={unlocked ? COSMOS_COLORS.elevated : COSMOS_COLORS.night}
        stroke={accent}
        strokeWidth="3"
      />
      {motif === "star" && (
        <polygon
          points="24,9 28,19 39,19 30,26 33,37 24,30 15,37 18,26 9,19 20,19"
          fill={accent}
        />
      )}
      {motif === "shield" && (
        <path
          d="M24 9 L36 14 V24 C36 31 30 36 24 39 C18 36 12 31 12 24 V14 Z"
          fill={secondary}
          stroke={accent}
          strokeWidth="2.5"
        />
      )}
      {motif === "orbit" && (
        <>
          <ellipse
            cx="24"
            cy="24"
            rx="15"
            ry="6.5"
            transform="rotate(-24 24 24)"
            fill="none"
            stroke={secondary}
            strokeWidth="2.5"
          />
          <circle cx="24" cy="24" r="6.5" fill={accent} />
        </>
      )}
      {motif === "moon" && (
        <path
          d="M28 11 A13 13 0 1 0 36 31 A10 10 0 1 1 28 11 Z"
          fill={accent}
        />
      )}
      {motif === "radio" && (
        <>
          <circle cx="24" cy="27" r="4" fill={accent} />
          <path
            d="M15 19 A12 12 0 0 1 33 19 M11 14 A18 18 0 0 1 37 14"
            fill="none"
            stroke={secondary}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}
      {motif === "camera" && (
        <>
          <rect
            x="11"
            y="16"
            width="26"
            height="18"
            rx="4"
            fill={secondary}
            stroke={accent}
            strokeWidth="2"
          />
          <circle cx="24" cy="25" r="5" fill={COSMOS_COLORS.ink} />
        </>
      )}
    </svg>
  );
}

export function CodexAndBadgesPanel({
  progress,
}: {
  progress: CosmosAcademyProgress;
}) {
  const [counts, setCounts] = useState({
    starsCount: 0,
    toysCount: 0,
    classifiedCount: 0,
    enigmasCount: 0,
    minigamesCount: 0,
    photosCount: 0,
  });
  const [activeSuit, setActiveSuit] = useState<SuitUnlockSpec["id"]>("classic");
  const [discoveredEggIds, setDiscoveredEggIds] = useState<string[]>([]);
  const [visitedMapCount, setVisitedMapCount] = useState(0);
  const [worldCollectiblesCount, setWorldCollectiblesCount] = useState(0);
  const [worldMissionsCount, setWorldMissionsCount] = useState(0);

  useEffect(() => {
    const syncEggs = () => setDiscoveredEggIds(loadDiscoveredEasterEggs());
    const syncWorldProgress = () => {
      try {
        const rawCol = window.localStorage.getItem(
          WORLD_COLLECTIBLES_STORAGE_KEY
        );
        if (rawCol) {
          const parsed = JSON.parse(rawCol);
          if (Array.isArray(parsed)) setWorldCollectiblesCount(parsed.length);
        }
        const rawMis = window.localStorage.getItem(WORLD_MISSIONS_STORAGE_KEY);
        if (rawMis) {
          const parsed = JSON.parse(rawMis);
          if (Array.isArray(parsed)) setWorldMissionsCount(parsed.length);
        }
      } catch {
        // ignora
      }
    };
    const syncMap = () => {
      try {
        const raw = window.localStorage.getItem(MAP_VISITED_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setVisitedMapCount(parsed.length);
      } catch {
        // ignora
      }
    };
    const raf = window.requestAnimationFrame(() => {
      try {
        const readLen = (key: string): number => {
          const raw = window.localStorage.getItem(key);
          if (!raw) return 0;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed.length;
          if (parsed && typeof parsed === "object")
            return Object.keys(parsed).length;
          return 0;
        };
        setCounts({
          starsCount: readLen("cosmos:stars-v5"),
          toysCount: readLen("cosmos:toys-v1"),
          classifiedCount: readLen("cosmos:detective-files-v1"),
          enigmasCount: readLen("cosmos:enigmas-solved-v1"),
          minigamesCount: readLen("cosmos:minigames-done-v1"),
          photosCount: readLen("cosmos:telescope-album-v1"),
        });
        syncEggs();
        syncMap();
        syncWorldProgress();
        const savedSuit = window.localStorage.getItem(SUIT_STORAGE_KEY) as
          SuitUnlockSpec["id"] | null;
        if (savedSuit) setActiveSuit(savedSuit);
      } catch {
        // ignora storage bloqueado
      }
    });
    window.addEventListener(EASTER_EGG_FOUND_EVENT, syncEggs);
    window.addEventListener(MAP_VISITED_EVENT, syncMap);
    window.addEventListener(WORLD_PROGRESS_EVENT, syncWorldProgress);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(EASTER_EGG_FOUND_EVENT, syncEggs);
      window.removeEventListener(MAP_VISITED_EVENT, syncMap);
      window.removeEventListener(WORLD_PROGRESS_EVENT, syncWorldProgress);
    };
  }, []);

  const summary = useMemo(
    () =>
      computeCodexSummary({
        xp: progress.xp,
        conqueredPlanetsCount: progress.conqueredPlanets.length,
        easterEggsCount: discoveredEggIds.length,
        ...counts,
      }),
    [
      progress.xp,
      progress.conqueredPlanets.length,
      discoveredEggIds.length,
      counts,
    ]
  );

  const discoveredEggSet = useMemo(
    () => new Set(discoveredEggIds),
    [discoveredEggIds]
  );

  const handleSelectSuit = (suit: SuitUnlockSpec) => {
    if (!suit.unlocked) return;
    setActiveSuit(suit.id);
    try {
      window.localStorage.setItem(SUIT_STORAGE_KEY, suit.id);
    } catch {
      // ignora
    }
    const found = discoverEasterEgg("suit-secret-tint");
    if (found.newlyFound) {
      setDiscoveredEggIds(loadDiscoveredEasterEggs());
    }
  };

  return (
    <div className="space-y-5">
      {/* Cabeçalho de conclusão do Códice */}
      <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
              Códice de Exploração · Patente: {summary.rank}
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-cosmos-text">
              {summary.overallPct}% concluído
            </h3>
          </div>
          <span className="cosmos-chip-reward">
            {summary.totalDone}/{summary.totalItems} descobertas
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={summary.overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progresso total do Códice"
          className="mt-3 h-3 w-full overflow-hidden rounded-full border-2 border-cosmos-ink bg-cosmos-surface"
        >
          <div
            className="h-full bg-cosmos-gold transition-all"
            style={{ width: `${summary.overallPct}%` }}
          />
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {summary.categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-cosmos-line bg-cosmos-surface/80 p-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-display font-bold text-cosmos-text">
                  {cat.label}
                </span>
                <span className="font-mono text-[11px] font-bold text-cosmos-gold">
                  {cat.done}/{cat.total}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cosmos-bg">
                <div
                  className="h-full bg-cosmos-cold"
                  style={{ width: `${cat.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6 Emblemas de Missão (SVG próprio) */}
      <div>
        <h4 className="mb-2.5 font-display text-lg font-bold text-cosmos-text">
          Emblemas de Missão
        </h4>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summary.badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex items-center gap-3 rounded-xl border-2 border-cosmos-ink p-3 ${
                badge.unlocked
                  ? "bg-cosmos-elevated"
                  : "bg-cosmos-bg/70 opacity-75"
              }`}
            >
              <MissionBadgeEmblem
                motif={badge.motif}
                unlocked={badge.unlocked}
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-display text-sm font-bold text-cosmos-text">
                  <span className="truncate">{badge.title}</span>
                  {badge.unlocked ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-text-muted"
                      aria-hidden="true"
                    />
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-cosmos-text-muted">
                  {badge.criteria}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trajes desbloqueáveis apenas por aprendizado */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/90 p-3">
          <div className="flex items-center gap-2 text-xs">
            <Compass className="h-4 w-4 text-cosmos-cold" aria-hidden="true" />
            <span className="font-bold text-cosmos-text">
              Mapa Galáctico 2D: {visitedMapCount}/{UNIVERSE_MAP_NODES.length}{" "}
              destinos visitados
            </span>
          </div>
          <Link
            href="/mapa-universo"
            className="cosmos-toon-btn bg-cosmos-cold px-3 py-1 font-mono text-[11px] font-bold text-cosmos-ink"
          >
            Abrir Mapa 2D →
          </Link>
        </div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/90 p-3 text-xs">
          <span className="font-bold text-cosmos-text">
            Mundos S4: {worldCollectiblesCount}/{ALL_WORLD_PROFILES.length}{" "}
            colecionáveis · {worldMissionsCount} missões concluídas
          </span>
          <Link
            href="/universo/mercurio"
            className="cosmos-toon-btn bg-cosmos-gold px-3 py-1 font-mono text-[11px] font-bold text-cosmos-ink"
          >
            Explorar mundos →
          </Link>
        </div>
        <h4 className="mb-2.5 font-display text-lg font-bold text-cosmos-text">
          Trajes por aprendizado (sem compras ou sorteios)
        </h4>
        <div className="flex flex-wrap gap-2">
          {summary.suits.map((suit) => (
            <button
              key={suit.id}
              type="button"
              disabled={!suit.unlocked}
              aria-pressed={activeSuit === suit.id}
              onClick={() => handleSelectSuit(suit)}
              className={`cosmos-toon-btn px-3 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
                activeSuit === suit.id
                  ? suit.accentTokenClass
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              {suit.label}
              {!suit.unlocked ? ` (${suit.requiredXp} XP)` : ""}
              {activeSuit === suit.id ? " · ativo" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Diário de Easter Eggs (20 segredos sem spoiler) */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="inline-flex items-center gap-1.5 font-display text-lg font-bold text-cosmos-text">
            <Sparkles className="h-4 w-4 text-cosmos-gold" aria-hidden="true" />
            <span>
              Diário de Easter Eggs ({discoveredEggIds.length}/
              {EASTER_EGGS.length})
            </span>
          </h4>
          <span className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
            +25 XP por segredo inédito
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {EASTER_EGGS.map((egg) => {
            const found = discoveredEggSet.has(egg.id);
            const numLabel = String(egg.number).padStart(2, "0");
            return (
              <div
                key={egg.id}
                className={`rounded-xl border-2 border-cosmos-ink p-3 ${
                  found ? "bg-cosmos-elevated" : "bg-cosmos-bg/70 opacity-85"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display text-xs font-bold text-cosmos-text">
                    {found
                      ? `#${numLabel} · ${egg.title}`
                      : `#${numLabel} · ???`}
                  </p>
                  {found ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-cosmos-text-muted"
                      aria-hidden="true"
                    />
                  )}
                </div>
                {found ? (
                  <>
                    <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
                      {egg.revealText}
                    </p>
                    <p className="mt-1 font-mono text-[9px] text-cosmos-cold">
                      Fonte: {egg.source}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
                    Pista: {egg.hint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-cosmos-line bg-cosmos-bg/80 p-3 font-mono text-[10px] text-cosmos-text-muted">
        <ShieldCheck
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cosmos-cold"
          aria-hidden="true"
        />
        <span>
          Privacidade e LGPD: seu códice, trajes e emblemas ficam salvos apenas
          localmente neste navegador, sem coleta de dados pessoais, sem
          cobranças e sem penalidade por faltar dias.
        </span>
      </p>
    </div>
  );
}
