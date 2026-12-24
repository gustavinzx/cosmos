"use client";

import { ArrowDownToLine, Compass, Gamepad2, Rocket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { GameViewMode } from "@/components/game/CosmosGameScene";
import { WorldProfilePanel } from "@/components/universe/WorldProfilePanel";
import { cosmosSound } from "@/lib/game/sound-fx";
import type { CosmicDestinationSpec } from "@/lib/game/universe-destinations";
import type { getCupolaMoonMetadata } from "@/lib/nave/ship-graph";
import {
  getMinigameMetadata,
  getRecommendedMinigameForDestination,
} from "@/lib/study/minigame-contract";
import { getLandingMoonProfiles, getWorldProfileById } from "@/lib/worlds";

interface DestinationInspectorDrawerProps {
  viewMode: GameViewMode;
  destination: CosmicDestinationSpec;
  moonMeta: ReturnType<typeof getCupolaMoonMetadata> | null;
  onClose: () => void;
  onLand: (id: string) => void;
  onAutopilot: (dest: CosmicDestinationSpec) => void;
  onTakeOff: () => void;
  onSwitchToOrrery: () => void;
  galaxyTourLabel?: string | null;
  onNextGalaxyInTour?: () => void;
  onStopGalaxyTour?: () => void;
}

export function DestinationInspectorDrawer({
  viewMode,
  destination,
  moonMeta,
  onClose,
  onLand,
  onAutopilot,
  onTakeOff,
  onSwitchToOrrery,
  galaxyTourLabel,
  onNextGalaxyInTour,
  onStopGalaxyTour,
}: DestinationInspectorDrawerProps) {
  const [showFullWorld, setShowFullWorld] = useState(false);
  const worldProfile = getWorldProfileById(destination.id);
  const landingMoons = getLandingMoonProfiles(destination.id);
  const isNoSolidSurface =
    worldProfile?.surfaceMode === "atmospheric-descent" ||
    worldProfile?.surfaceMode === "solar-flyby";

  return (
    <aside
      aria-label={`Ficha científica de ${destination.namePt}`}
      className="cosmos-toon-panel fixed bottom-16 right-3 top-28 z-30 flex w-[calc(100%-1.5rem)] max-w-[400px] flex-col overflow-y-auto p-5 sm:right-5 sm:top-20"
    >
      <div className="flex items-start justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
        <div>
          <span className="cosmos-toon-chip bg-cosmos-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
            {destination.classificationLabel}
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-cosmos-text">
            {destination.namePt}
          </h2>
          <p className="mt-0.5 font-mono text-[11px] font-bold text-cosmos-cold">
            {destination.distanceLabel}
            {destination.canLandOnSurface
              ? ` · Gravidade ${destination.gravityRatio.toFixed(2).replace(".", ",")}g`
              : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cosmos-toon-btn bg-cosmos-elevated px-2.5 py-1 font-mono text-xs font-bold text-cosmos-text"
        >
          Esc
        </button>
      </div>

      {destination.isSimulatedTravel && (
        <p className="mt-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-elevated px-3 py-2 font-mono text-[10px] font-bold text-cosmos-gold">
          Viagem intergaláctica simulada · sem planetas inventados fora da Via
          Láctea.
        </p>
      )}

      {galaxyTourLabel && onNextGalaxyInTour && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onNextGalaxyInTour}
            className="cosmos-btn-primary flex-1 text-xs"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{galaxyTourLabel} →</span>
          </button>
          {onStopGalaxyTour && (
            <button
              type="button"
              onClick={onStopGalaxyTour}
              className="cosmos-btn-secondary text-xs"
            >
              Sair
            </button>
          )}
        </div>
      )}

      {viewMode === "solar" && (
        <div className="mt-3.5 flex flex-col gap-2">
          <p className="rounded-xl border border-cosmos-ink bg-cosmos-bg/85 px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-cold">
            Arraste para orbitar 360° ao redor · Scroll aproxima/afasta
          </p>
          {destination.canLandOnSurface ? (
            <button
              type="button"
              onClick={() => onLand(destination.id)}
              className="cosmos-btn-glow inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
            >
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span>
                {isNoSolidSurface
                  ? `Iniciar descida atmosférica em ${destination.namePt}`
                  : `Pousar em ${destination.namePt} [P]`}
              </span>
            </button>
          ) : worldProfile?.surfaceMode === "solar-flyby" ? (
            <p className="rounded-xl border-2 border-cosmos-ink bg-cosmos-ignition px-3 py-2 font-mono text-[10px] font-bold text-cosmos-ink">
              Sem superfície sólida — apenas sobrevoo orbital protegido.
            </p>
          ) : null}

          {landingMoons.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {landingMoons.map((moon) => (
                <button
                  key={moon.id}
                  type="button"
                  onClick={() => onLand(moon.id)}
                  className="cosmos-toon-btn bg-cosmos-surface px-2.5 py-1.5 font-mono text-[10px] font-bold text-cosmos-gold hover:bg-cosmos-gold hover:text-cosmos-ink"
                >
                  Pousar na lua: {moon.namePt}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              cosmosSound.playSectorWarp();
              onAutopilot(destination);
            }}
            className="cosmos-toon-btn inline-flex w-full items-center justify-center gap-2 bg-cosmos-cold px-4 py-2 font-display text-xs font-bold text-cosmos-ink"
          >
            <Rocket className="h-4 w-4" aria-hidden="true" />
            <span>Voar de Space Shuttle até {destination.namePt}</span>
          </button>
        </div>
      )}

      {viewMode === "surface" && (
        <button
          type="button"
          onClick={onTakeOff}
          className="cosmos-btn-glow mt-3.5 inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
        >
          <Rocket className="h-4 w-4" aria-hidden="true" />
          <span>Decolar Foguete de Volta ao Espaço [L]</span>
        </button>
      )}

      <p className="mt-3.5 text-sm leading-relaxed text-cosmos-text-muted">
        {destination.summary}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        {destination.keyMetrics.map((m) => (
          <div
            key={m.label}
            className="cosmos-toon-chip bg-cosmos-elevated/90 p-2.5"
          >
            <dt className="font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
              {m.label}
            </dt>
            <dd className="mt-1 font-mono text-xs font-bold text-cosmos-text">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>

      {moonMeta && (
        <div className="cosmos-toon-chip mt-4 bg-cosmos-elevated/90 p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              Satélite · Lua
            </span>
            <Link
              href="/universo/lua"
              className="font-mono text-[11px] font-bold text-cosmos-cold underline"
            >
              Ficha completa →
            </Link>
          </div>
          <p className="mt-1 text-xs text-cosmos-text-muted">
            {moonMeta.summary}
          </p>
        </div>
      )}

      {worldProfile && (
        <div className="mt-4 space-y-2">
          <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3 text-xs">
            <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              O que o torna único · {worldProfile.surfaceModeLabelPt}
            </p>
            <p className="mt-1 font-display text-sm font-bold text-cosmos-text">
              {worldProfile.uniqueCard.headlinePt}
            </p>
            <p className="mt-1 text-cosmos-text-muted">
              Perigo: {worldProfile.hazard.namePt} (
              {worldProfile.hazard.metricLabel})
            </p>
            <button
              type="button"
              onClick={() => setShowFullWorld((v) => !v)}
              className="cosmos-toon-btn mt-2 bg-cosmos-elevated px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-cold hover:bg-cosmos-cold hover:text-cosmos-ink"
            >
              {showFullWorld
                ? "Ocultar missões & linha do tempo"
                : "Abrir missões, colecionável & linha do tempo"}
            </button>
          </div>
          {showFullWorld && (
            <WorldProfilePanel
              worldId={worldProfile.id}
              compact
              onLandWorld={onLand}
            />
          )}
        </div>
      )}

      <div className="mt-4 space-y-2.5">
        <h3 className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
          Fatos verificados NASA/JPL/ESA
        </h3>
        {destination.facts.map((fact) => (
          <div
            key={fact.text}
            className="cosmos-toon-chip bg-cosmos-bg/80 p-3 text-xs leading-relaxed text-cosmos-text"
          >
            <p>{fact.text}</p>
            <a
              href={fact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-block font-mono text-[10px] font-bold text-cosmos-cold underline"
            >
              Fonte: {fact.sourceName} ↗
            </a>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/academia?tab=minijogos&jogo=${getRecommendedMinigameForDestination(destination.id)}`}
          className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-cold px-3.5 py-2 font-display text-xs font-bold text-cosmos-ink"
        >
          <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            Mini-jogo:{" "}
            {
              getMinigameMetadata(
                getRecommendedMinigameForDestination(destination.id)
              ).shortTitle
            }
          </span>
        </Link>
        <Link
          href={destination.encyclopediaHref}
          className="cosmos-toon-btn bg-cosmos-gold px-4 py-2 font-display text-xs font-bold text-cosmos-ink"
        >
          Abrir enciclopédia completa →
        </Link>
        <button
          type="button"
          onClick={onSwitchToOrrery}
          className="cosmos-toon-btn bg-cosmos-elevated px-3 py-2 font-display text-xs font-bold text-cosmos-text"
        >
          Ver em data real (Orrery)
        </button>
      </div>
    </aside>
  );
}
