"use client";

import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gamepad2,
  Lock,
  Rocket,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cosmosSound } from "@/lib/game/sound-fx";
import { getMinigameMetadata } from "@/lib/study/minigame-contract";
import {
  getLandingMoonProfiles,
  getWorldProfileById,
  WORLD_COLLECTIBLES_STORAGE_KEY,
  WORLD_EGGS_STORAGE_KEY,
  WORLD_MISSIONS_STORAGE_KEY,
  WORLD_PROGRESS_EVENT,
} from "@/lib/worlds";

interface WorldProfilePanelProps {
  worldId: string;
  compact?: boolean;
  onLandWorld?: (worldId: string) => void;
  onGainXp?: (amount: number) => void;
}

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
    window.dispatchEvent(new Event(WORLD_PROGRESS_EVENT));
  } catch {
    // storage bloqueado
  }
}

export function WorldProfilePanel({
  worldId,
  compact = false,
  onLandWorld,
  onGainXp,
}: WorldProfilePanelProps) {
  const world = getWorldProfileById(worldId);
  const [doneMissions, setDoneMissions] = useState<string[]>([]);
  const [collectibles, setCollectibles] = useState<string[]>([]);
  const [revealedEggs, setRevealedEggs] = useState<string[]>([]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setDoneMissions(readStringArray(WORLD_MISSIONS_STORAGE_KEY));
      setCollectibles(readStringArray(WORLD_COLLECTIBLES_STORAGE_KEY));
      setRevealedEggs(readStringArray(WORLD_EGGS_STORAGE_KEY));
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  if (!world) return null;

  const isNoSolidSurface =
    world.surfaceMode === "atmospheric-descent" ||
    world.surfaceMode === "solar-flyby";
  const landingMoons = getLandingMoonProfiles(world.id);
  const hasCollectible = collectibles.includes(world.collectible.id);
  const hasEgg = revealedEggs.includes(world.easterEgg.id);
  const miniMeta = getMinigameMetadata(world.recommendedMinigameId);

  const toggleMission = (missionId: string, xpReward: number) => {
    if (doneMissions.includes(missionId)) return;
    const next = [...doneMissions, missionId];
    setDoneMissions(next);
    writeStringArray(WORLD_MISSIONS_STORAGE_KEY, next);
    cosmosSound.playScannerBeep();
    onGainXp?.(xpReward);
  };

  const claimCollectible = () => {
    if (hasCollectible) return;
    const next = [...collectibles, world.collectible.id];
    setCollectibles(next);
    writeStringArray(WORLD_COLLECTIBLES_STORAGE_KEY, next);
    cosmosSound.playStarCollect();
    onGainXp?.(40);
  };

  const revealEgg = () => {
    if (hasEgg) return;
    const next = [...revealedEggs, world.easterEgg.id];
    setRevealedEggs(next);
    writeStringArray(WORLD_EGGS_STORAGE_KEY, next);
    cosmosSound.playStarCollect();
    onGainXp?.(25);
  };

  const severityClass =
    world.hazard.severity === "extremo"
      ? "bg-cosmos-ignition text-cosmos-ink"
      : world.hazard.severity === "alto"
        ? "bg-cosmos-gold text-cosmos-ink"
        : "bg-cosmos-cold text-cosmos-ink";

  return (
    <section
      aria-label={`Identidade científica de ${world.namePt}`}
      className={compact ? "space-y-3" : "space-y-5"}
    >
      {/* Quadro obrigatório: O que o torna único */}
      <article
        data-testid="world-unique-card"
        className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`cosmos-toon-chip px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
              isNoSolidSurface
                ? "bg-cosmos-ignition text-cosmos-ink"
                : "bg-cosmos-cold text-cosmos-ink"
            }`}
          >
            {world.surfaceModeLabelPt}
          </span>
          <span className="font-mono text-[10px] text-cosmos-text-muted">
            Gravidade:{" "}
            {world.environment.gravityMs2.toFixed(2).replace(".", ",")} m/s²
          </span>
        </div>

        <p className="mt-2 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
          O que o torna único
        </p>
        <h2 className="mt-0.5 font-display text-xl font-bold text-cosmos-text">
          {world.uniqueCard.headlinePt}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted sm:text-sm">
          {world.uniqueCard.summaryPt}
        </p>

        <ul className="mt-3 space-y-1.5 text-xs text-cosmos-text">
          {world.uniqueCard.highlightsPt.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cosmos-gold"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <a
          href={world.uniqueCard.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-cosmos-cold underline"
        >
          <span>Fonte: {world.uniqueCard.sourceName}</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </article>

      {/* Ambiente & Perigo próprio */}
      <article className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 font-display text-base font-bold text-cosmos-text">
            <AlertTriangle
              className="h-4 w-4 text-cosmos-gold"
              aria-hidden="true"
            />
            <span>Perigo ambiental: {world.hazard.namePt}</span>
          </h3>
          <span
            className={`cosmos-toon-chip px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${severityClass}`}
          >
            Risco {world.hazard.severity}
          </span>
        </div>

        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-cosmos-line bg-cosmos-surface p-2.5">
            <dt className="font-mono text-[10px] text-cosmos-text-muted">
              Atmosfera
            </dt>
            <dd className="mt-0.5 font-bold text-cosmos-text">
              {world.environment.atmosphereLabel}
            </dd>
          </div>
          <div className="rounded-xl border border-cosmos-line bg-cosmos-surface p-2.5">
            <dt className="font-mono text-[10px] text-cosmos-text-muted">
              Temperatura
            </dt>
            <dd className="mt-0.5 font-bold text-cosmos-gold">
              {world.environment.temperatureRangePt}
            </dd>
          </div>
          <div className="rounded-xl border border-cosmos-line bg-cosmos-surface p-2.5">
            <dt className="font-mono text-[10px] text-cosmos-text-muted">
              Métrica crítica
            </dt>
            <dd className="mt-0.5 font-bold text-cosmos-cold">
              {world.hazard.metricLabel}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-cosmos-text-muted">
          {world.hazard.descriptionPt}
        </p>
        <p className="mt-1.5 rounded-xl border border-cosmos-line bg-cosmos-surface/80 p-2.5 text-xs text-cosmos-text">
          <strong className="text-cosmos-gold">Estratégia de missão:</strong>{" "}
          {world.hazard.mitigationTipPt}
        </p>
        <a
          href={world.hazard.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-cold underline"
        >
          <span>Fonte: {world.hazard.sourceName}</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </article>

      {/* Luas pousáveis (para Terra, Júpiter, Saturno, Netuno) */}
      {landingMoons.length > 0 && (
        <article className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-4 sm:p-5">
          <h3 className="font-display text-base font-bold text-cosmos-text">
            Destinos de pouso nas luas de {world.namePt}
          </h3>
          <p className="mt-1 text-xs text-cosmos-text-muted">
            {isNoSolidSurface
              ? `Como ${world.namePt} não tem solo firme, pouse nas luas abaixo para explorar superfícies sólidas:`
              : `Explore também o satélite natural de ${world.namePt}:`}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {landingMoons.map((moon) => (
              <div
                key={moon.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-cosmos-line bg-cosmos-bg p-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-cosmos-gold">
                    {moon.namePt}
                  </p>
                  <p className="font-mono text-[10px] text-cosmos-text-muted">
                    {moon.surfaceModeLabelPt}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {onLandWorld && (
                    <button
                      type="button"
                      onClick={() => onLandWorld(moon.id)}
                      className="cosmos-toon-btn bg-cosmos-gold px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
                    >
                      Pousar 3D
                    </button>
                  )}
                  <Link
                    href={`/universo/${moon.slug}`}
                    className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-cold hover:bg-cosmos-cold hover:text-cosmos-ink"
                  >
                    Ver ficha →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </article>
      )}

      {/* Missões únicas do mundo */}
      <article className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 font-display text-base font-bold text-cosmos-text">
            <Rocket className="h-4 w-4 text-cosmos-cold" aria-hidden="true" />
            <span>
              Missões de {world.namePt} (
              {world.missions.filter((m) => doneMissions.includes(m.id)).length}
              /{world.missions.length})
            </span>
          </h3>
          <Link
            href={`/academia?tab=minijogos&jogo=${world.recommendedMinigameId}`}
            className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-elevated px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-gold hover:bg-cosmos-gold hover:text-cosmos-ink"
          >
            <Gamepad2 className="h-3 w-3" aria-hidden="true" />
            <span>{miniMeta.shortTitle}</span>
          </Link>
        </div>

        <ul className="mt-3 space-y-2.5">
          {world.missions.map((mission) => {
            const done = doneMissions.includes(mission.id);
            return (
              <li
                key={mission.id}
                className="rounded-xl border border-cosmos-line bg-cosmos-surface p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-bold text-cosmos-text">
                      {done && (
                        <CheckCircle2
                          className="mr-1 inline h-4 w-4 text-cosmos-success"
                          aria-hidden="true"
                        />
                      )}
                      {mission.titlePt}
                    </p>
                    <p className="mt-0.5 text-xs text-cosmos-text-muted">
                      {mission.objectivePt}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => toggleMission(mission.id, mission.xpReward)}
                    className={`cosmos-toon-btn shrink-0 px-3 py-1.5 font-mono text-[10px] font-bold ${
                      done
                        ? "bg-cosmos-success text-cosmos-ink"
                        : "bg-cosmos-gold text-cosmos-ink"
                    }`}
                  >
                    {done
                      ? "Concluída"
                      : `${mission.actionLabelPt} (+${mission.xpReward} XP)`}
                  </button>
                </div>

                {done && (
                  <p className="mt-2 rounded-lg border border-cosmos-line bg-cosmos-bg p-2 text-xs text-cosmos-cold">
                    {mission.factUnlockedPt}{" "}
                    <a
                      href={mission.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      [{mission.sourceName}]
                    </a>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </article>

      {/* Colecionável exclusivo + Easter Egg próprio */}
      <div className="grid gap-3 md:grid-cols-2">
        <article className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-4">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Colecionável exclusivo</span>
            </p>
            <h4 className="mt-1 font-display text-base font-bold text-cosmos-text">
              {world.collectible.namePt}
            </h4>
            <p className="mt-1 text-xs text-cosmos-text-muted">
              {world.collectible.descriptionPt}
            </p>
            {hasCollectible && (
              <p className="mt-2 text-xs text-cosmos-cold">
                {world.collectible.scientificNotePt}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <a
              href={world.collectible.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] text-cosmos-cold underline"
            >
              {world.collectible.sourceName}
            </a>
            <button
              type="button"
              disabled={hasCollectible}
              onClick={claimCollectible}
              className={`cosmos-toon-btn px-3 py-1.5 font-mono text-[10px] font-bold ${
                hasCollectible
                  ? "bg-cosmos-success text-cosmos-ink"
                  : "bg-cosmos-gold text-cosmos-ink"
              }`}
            >
              {hasCollectible ? "Coletado" : "Coletar (+40 XP)"}
            </button>
          </div>
        </article>

        <article className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-surface p-4">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-cosmos-cold">
              {hasEgg ? (
                <Sparkles
                  className="h-3.5 w-3.5 text-cosmos-gold"
                  aria-hidden="true"
                />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Easter egg de {world.namePt}</span>
            </p>
            <h4 className="mt-1 font-display text-base font-bold text-cosmos-text">
              {hasEgg ? world.easterEgg.titlePt : "Curiosidade oculta"}
            </h4>
            <p className="mt-1 text-xs text-cosmos-text-muted">
              {hasEgg
                ? world.easterEgg.revealPt
                : `Pista: ${world.easterEgg.hintPt}`}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <a
              href={world.easterEgg.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] text-cosmos-cold underline"
            >
              {world.easterEgg.sourceName}
            </a>
            <button
              type="button"
              disabled={hasEgg}
              onClick={revealEgg}
              className={`cosmos-toon-btn px-3 py-1.5 font-mono text-[10px] font-bold ${
                hasEgg
                  ? "bg-cosmos-success text-cosmos-ink"
                  : "bg-cosmos-cold text-cosmos-ink"
              }`}
            >
              {hasEgg ? "Revelado" : "Investigar (+25 XP)"}
            </button>
          </div>
        </article>
      </div>

      {/* Linha do tempo real de missões */}
      <article className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4 sm:p-5">
        <h3 className="inline-flex items-center gap-1.5 font-display text-base font-bold text-cosmos-text">
          <Clock className="h-4 w-4 text-cosmos-gold" aria-hidden="true" />
          <span>Linha do tempo de missões reais</span>
        </h3>
        <ol className="mt-3 space-y-2.5 border-l-2 border-cosmos-line-strong pl-4">
          {world.timeline.map((step) => (
            <li key={`${step.year}-${step.missionName}`} className="relative">
              <span
                className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-cosmos-ink bg-cosmos-gold"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono text-xs font-bold text-cosmos-gold">
                  {step.year}
                </span>
                <span className="font-display text-sm font-bold text-cosmos-text">
                  {step.missionName}
                </span>
                <span className="font-mono text-[10px] text-cosmos-cold">
                  {step.agency}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-cosmos-text-muted">
                {step.milestonePt}
              </p>
              <a
                href={step.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] text-cosmos-cold underline"
              >
                <span>{step.sourceName}</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </article>
    </section>
  );
}
