"use client";

import { ExternalLink, Radio, Square, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  COSMOS_RADIO_STATIONS,
  type RadioStationId,
} from "@/lib/game/radio-stations";
import {
  cosmosSound,
  type SoundChannel,
  type SoundVolumes,
} from "@/lib/game/sound-fx";

export interface RadioDeckProps {
  compact?: boolean;
}

export function RadioDeck({ compact = false }: RadioDeckProps) {
  const [volumes, setVolumes] = useState<SoundVolumes>({
    fx: 0.8,
    ambient: 0.6,
    radio: 0.65,
  });
  const [activeStation, setActiveStation] = useState<RadioStationId | null>(
    null
  );

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setVolumes(cosmosSound.getVolumes());
      setActiveStation(cosmosSound.getActiveRadioStation());
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  function updateVolume(channel: SoundChannel, value: number) {
    cosmosSound.setChannelVolume(channel, value);
    setVolumes((prev) => ({ ...prev, [channel]: value }));
  }

  function toggleStation(stationId: RadioStationId) {
    if (activeStation === stationId) {
      cosmosSound.stopRadioChannel();
      setActiveStation(null);
    } else {
      cosmosSound.startRadioChannel(stationId);
      setActiveStation(stationId);
    }
  }

  return (
    <section
      aria-label="Rádio da Nave e mixer de áudio"
      className={
        compact ? "space-y-3" : "cosmos-toon-panel space-y-4 p-5 sm:p-6"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-cosmos-gold">
          <Radio className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase">
            Rádio da Nave · Síntese educativa Web Audio
          </span>
        </div>
        {activeStation && (
          <button
            type="button"
            onClick={() => {
              cosmosSound.stopRadioChannel();
              setActiveStation(null);
            }}
            className="cosmos-toon-btn inline-flex items-center gap-1 bg-cosmos-alert px-2.5 py-1 font-mono text-[10px] font-bold text-cosmos-ink"
          >
            <Square className="h-3 w-3" aria-hidden="true" />
            <span>Parar</span>
          </button>
        )}
      </div>

      {/* 3 volumes independentes */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            { id: "fx", label: "Efeitos" },
            { id: "ambient", label: "Ambiente" },
            { id: "radio", label: "Rádio" },
          ] as const
        ).map((ch) => (
          <label
            key={ch.id}
            className="flex flex-col gap-1 rounded-lg border border-cosmos-line bg-cosmos-bg/70 px-3 py-2"
          >
            <span className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-cosmos-text-muted">
              <span className="inline-flex items-center gap-1">
                <Volume2
                  className="h-3 w-3 text-cosmos-cold"
                  aria-hidden="true"
                />
                {ch.label}
              </span>
              <span className="text-cosmos-gold">
                {Math.round(volumes[ch.id] * 100)}%
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volumes[ch.id]}
              onChange={(e) => updateVolume(ch.id, Number(e.target.value))}
              className="accent-cosmos-gold"
            />
          </label>
        ))}
      </div>

      {/* Estações */}
      <div
        className={`grid gap-2 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}
      >
        {COSMOS_RADIO_STATIONS.map((station) => {
          const playing = activeStation === station.id;
          return (
            <div
              key={station.id}
              className="flex flex-col justify-between gap-2 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-3"
            >
              <div>
                <p className="font-mono text-[10px] font-bold text-cosmos-cold">
                  {station.frequencyLabel}
                </p>
                <p className="mt-0.5 font-display text-sm font-bold text-cosmos-text">
                  {station.titlePt}
                </p>
                {!compact && (
                  <p className="mt-1 text-[11px] leading-snug text-cosmos-text-muted">
                    {station.descriptionPt}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-pressed={playing}
                  onClick={() => toggleStation(station.id)}
                  className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[10px] font-bold ${
                    playing
                      ? "bg-cosmos-success text-cosmos-ink"
                      : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
                  }`}
                >
                  {playing ? "Tocando" : "Sintonizar"}
                </button>
                <a
                  href={station.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={station.disclosurePt}
                  className="inline-flex items-center gap-0.5 font-mono text-[10px] text-cosmos-text-muted hover:text-cosmos-cold"
                >
                  <span>Ref.</span>
                  <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
