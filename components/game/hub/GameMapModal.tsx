"use client";

import { Compass, FlaskConical, Rocket, Star, Terminal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AccessibleDialog } from "@/components/game/hub/AccessibleDialog";
import { discoverEasterEgg } from "@/lib/game/easter-eggs";
import { cosmosSound } from "@/lib/game/sound-fx";
import {
  SECTOR_JUMP_POINTS,
  type CosmicSectorId,
} from "@/lib/game/universe-destinations";
import {
  COSMIC_STARS,
  OBSERVATORY_STATIONS,
  OBSERVATORY_TOYS,
  WING_META,
  type GameToyId,
} from "@/lib/game/world-layout";
import type { NaveStationId } from "@/lib/nave/ship-graph";

interface GameMapModalProps {
  collectedStars: ReadonlySet<string>;
  discoveredToys: ReadonlySet<GameToyId>;
  onClose: () => void;
  onTeleportStation: (id: NaveStationId) => void;
  onJumpSector: (sec: CosmicSectorId) => void;
  onTeleportToy: (toy: (typeof OBSERVATORY_TOYS)[number]) => void;
  onOpenGalacticMap?: () => void;
}

export function GameMapModal({
  collectedStars,
  discoveredToys,
  onClose,
  onTeleportStation,
  onJumpSector,
  onTeleportToy,
  onOpenGalacticMap,
}: GameMapModalProps) {
  const [coordInput, setCoordInput] = useState("");
  const [coordFeedback, setCoordFeedback] = useState<string | null>(null);

  const handleCoordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = coordInput.trim().toUpperCase();
    if (!code) return;
    const mapping: Record<string, string> = {
      "42": "coord-42",
      "1202": "apollo-1202-alarm",
      SAGAN: "pale-blue-dot",
      PALE: "pale-blue-dot",
      PATO: "zero-g-rubber-duck",
    };
    const eggId = mapping[code];
    if (eggId) {
      const res = discoverEasterEgg(eggId);
      cosmosSound.playStarCollect();
      setCoordFeedback(
        res.egg
          ? res.newlyFound
            ? `Sinal decodificado: Easter Egg #${res.egg.number} — ${res.egg.title} (+${res.egg.xpReward} XP)!`
            : `Coordenada já registrada: #${res.egg.number} — ${res.egg.title}.`
          : "Coordenada registrada."
      );
      setCoordInput("");
    } else {
      cosmosSound.playUiClick();
      setCoordFeedback(
        "Coordenada sem eco no computador de bordo. Dica: tente um número clássico ou código da Apollo."
      );
    }
  };

  return (
    <AccessibleDialog
      ariaLabelledBy="cosmos-map-title"
      maxWidthClass="max-w-[780px]"
      panelClassName="p-5 sm:p-6"
      onClose={onClose}
    >
      <div className="flex items-center justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
        <div>
          <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
            Teleporte Rápido · 4 Alas + Sistema Solar
          </span>
          <h2
            id="cosmos-map-title"
            className="mt-2 font-display text-2xl font-bold text-cosmos-text"
          >
            Mapa do Observatório Estelar
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cosmos-toon-btn min-h-[38px] shrink-0 bg-cosmos-elevated px-3 py-1.5 font-mono text-xs font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
        >
          Fechar [Esc]
        </button>
      </div>

      {onOpenGalacticMap && (
        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={onOpenGalacticMap}
            className="cosmos-btn-primary flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <div>
              <span className="block font-display text-sm font-bold sm:text-base">
                Abrir Mapa Galáctico 2D (Escala Cósmica)
              </span>
              <span className="block font-mono text-[10px] opacity-85">
                Zoom em 7 escalas: Sistema Solar → Via Láctea → Galáxias →
                Universo Observável
              </span>
            </div>
            <Compass className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/sistema-solar?modo=foguete&expedicao=terra-lua"
              onClick={onClose}
              className="cosmos-toon-btn inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-ink hover:bg-cosmos-cream"
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Expedições 2.0 no Foguete 3D</span>
            </Link>
            <Link
              href="/universo/lua"
              onClick={onClose}
              className="cosmos-toon-btn bg-cosmos-elevated px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-gold hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              Visitar ficha da Lua →
            </Link>
            <Link
              href="/universo/plutao"
              onClick={onClose}
              className="cosmos-toon-btn bg-cosmos-elevated px-3 py-1.5 font-mono text-[11px] font-bold text-cosmos-cold hover:bg-cosmos-cold hover:text-cosmos-ink"
            >
              Visitar ficha de Plutão →
            </Link>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {OBSERVATORY_STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onTeleportStation(s.id)}
            className="cosmos-toon-btn flex items-start justify-between gap-3 bg-cosmos-elevated/90 p-3.5 text-left hover:bg-cosmos-surface"
          >
            <div>
              <span className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                {s.code} · {WING_META[s.wing].badge}
              </span>
              <p className="font-display text-base font-bold text-cosmos-text">
                {s.label}
              </p>
              <p className="mt-0.5 text-xs text-cosmos-text-muted">
                {s.subtitle}
              </p>
            </div>
            <Compass
              className="mt-1 h-4 w-4 shrink-0 text-cosmos-cold"
              aria-hidden="true"
            />
          </button>
        ))}

        <div className="col-span-full grid gap-2 sm:grid-cols-3">
          {(
            ["sistema-solar", "exoplanetas", "galaxias"] as CosmicSectorId[]
          ).map((sec) => {
            const meta = SECTOR_JUMP_POINTS[sec];
            return (
              <button
                key={sec}
                type="button"
                onClick={() => onJumpSector(sec)}
                className="cosmos-btn-glow flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs"
              >
                <span>
                  <span className="block font-display text-sm font-bold">
                    {meta.label}
                  </span>
                  <span className="font-mono text-[10px] opacity-85">
                    Voar de Foguete · {meta.badge}
                  </span>
                </span>
                <Rocket className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 border-t-2 border-cosmos-ink pt-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-cosmos-gold">
            ★ Missão de Exploração ({collectedStars.size}/{COSMIC_STARS.length}{" "}
            Estrelas)
          </h3>
          <span className="font-mono text-xs text-cosmos-text-muted">
            Use o Jetpack [Espaço] e o Foguete
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {COSMIC_STARS.map((star) => {
            const done = collectedStars.has(star.id);
            return (
              <div
                key={star.id}
                className={`cosmos-toon-chip flex items-center gap-2 px-3 py-2 text-xs ${
                  done
                    ? "bg-cosmos-gold font-bold text-cosmos-ink"
                    : "bg-cosmos-bg/85 text-cosmos-text-muted"
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 shrink-0 ${done ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                <span className="truncate">
                  {star.wingLabel}: {star.title}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t-2 border-cosmos-ink pt-4">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold text-cosmos-cold">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>
                Experimentos & Segredos ({discoveredToys.size}/
                {OBSERVATORY_TOYS.length})
              </span>
            </h3>
            <span className="font-mono text-xs text-cosmos-text-muted">
              Clique para ir direto
            </span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {OBSERVATORY_TOYS.map((toy) => {
              const done = discoveredToys.has(toy.id);
              return (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => onTeleportToy(toy)}
                  className={`cosmos-toon-chip flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-transform hover:-translate-y-0.5 ${
                    done
                      ? "bg-cosmos-cold font-bold text-cosmos-ink"
                      : "bg-cosmos-bg/85 text-cosmos-text"
                  }`}
                >
                  <span className="truncate">
                    {toy.label} · {WING_META[toy.wing].badge}
                  </span>
                  <span className="shrink-0 font-mono text-[10px]">
                    {done ? "✓" : "Ir →"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Console de Coordenadas (Easter Eggs M7) */}
      <div className="mt-6 border-t-2 border-cosmos-ink pt-4">
        <h3 className="inline-flex items-center gap-2 font-display text-base font-bold text-cosmos-gold">
          <Terminal className="h-4 w-4" aria-hidden="true" />
          <span>Console de Coordenadas</span>
        </h3>
        <form onSubmit={handleCoordSubmit} className="mt-2 flex gap-2">
          <input
            type="text"
            value={coordInput}
            maxLength={16}
            onChange={(e) => setCoordInput(e.target.value)}
            aria-label="Inserir coordenada secreta"
            placeholder="Digite uma coordenada (ex: 42)"
            className="min-w-0 flex-1 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-1.5 font-mono text-xs text-cosmos-text placeholder:text-cosmos-text-muted focus:border-cosmos-gold focus:outline-none"
          />
          <button
            type="submit"
            className="cosmos-btn-secondary shrink-0 px-4 py-1.5 font-mono text-xs font-extrabold"
          >
            Sintonizar
          </button>
        </form>
        {coordFeedback && (
          <p className="mt-2 font-mono text-[11px] text-cosmos-cold">
            {coordFeedback}
          </p>
        )}
      </div>
    </AccessibleDialog>
  );
}
