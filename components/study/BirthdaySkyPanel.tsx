"use client";

import { Calendar, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  clampOrreryIsoDate,
  computeOrreryAnglesByBody,
  getDefaultOrreryIsoDate,
  ORRERY_MAX_ISO_DATE,
  ORRERY_MIN_ISO_DATE,
} from "@/lib/game/solar-modes";
import { CUPOLA_BODIES } from "@/lib/nave/ship-graph";

interface ApodPreview {
  title: string;
  date: string;
  url?: string;
  explanation?: string;
  credit?: string;
}

const APOD_START_ISO = "1995-06-16";

export function BirthdaySkyPanel() {
  const [dateIso, setDateIso] = useState("2000-01-01");
  const [apod, setApod] = useState<ApodPreview | null>(null);
  const [apodNote, setApodNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const planetAngles = useMemo(
    () => computeOrreryAnglesByBody(dateIso),
    [dateIso]
  );

  const planets = useMemo(
    () => CUPOLA_BODIES.filter((b) => b.id !== "sol"),
    []
  );

  useEffect(() => {
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;
      if (dateIso < APOD_START_ISO) {
        setApod(null);
        setApodNote(
          "O arquivo APOD da NASA começou em 16/06/1995. As posições planetárias acima continuam válidas (1800–2050, NASA/JPL)!"
        );
        setLoading(false);
        return;
      }

      const today = getDefaultOrreryIsoDate();
      if (dateIso > today) {
        setApod(null);
        setApodNote(
          "Data futura selecionada: ainda não existe imagem APOD, mas as posições orbitais são projetadas pelas efemérides JPL."
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      setApodNote(null);
      fetch(`/api/apod?date=${encodeURIComponent(dateIso)}`)
        .then((r) => r.json() as Promise<{ ok?: boolean; data?: ApodPreview }>)
        .then((payload) => {
          if (cancelled) return;
          if (payload?.data?.title) {
            setApod(payload.data);
          } else {
            setApod(null);
            setApodNote(
              "A imagem APOD da NASA não está disponível para esta data no momento."
            );
          }
        })
        .catch(() => {
          if (!cancelled) {
            setApod(null);
            setApodNote("Não foi possível consultar o APOD agora.");
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [dateIso]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4">
        <label className="flex items-center gap-2 text-xs font-bold text-cosmos-text">
          <Calendar className="h-4 w-4 text-cosmos-gold" aria-hidden="true" />
          <span>Escolha uma data:</span>
          <input
            type="date"
            min={ORRERY_MIN_ISO_DATE}
            max={ORRERY_MAX_ISO_DATE}
            value={dateIso}
            onChange={(e) => setDateIso(clampOrreryIsoDate(e.target.value))}
            className="bg-cosmos-surface px-2.5 py-1 font-mono text-xs text-cosmos-text"
          />
        </label>
        <button
          type="button"
          onClick={() => setDateIso(getDefaultOrreryIsoDate())}
          className="cosmos-btn-secondary text-xs"
        >
          Meu céu hoje
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Mapa heliocêntrico SVG da data escolhida */}
        <div className="rounded-2xl border-2 border-cosmos-ink bg-cosmos-night p-4">
          <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
            Posições heliocêntricas · {dateIso} (NASA/JPL Tabela 1)
          </p>
          <svg
            viewBox="0 0 240 240"
            className="mx-auto mt-3 h-56 w-56"
            aria-label={`Mapa orbital dos planetas em ${dateIso}`}
          >
            <circle cx="120" cy="120" r="8" fill={COSMOS_COLORS.sunGold} />
            {planets.map((body, idx) => {
              const r = 20 + idx * 12;
              const angle = planetAngles[body.id] ?? 0;
              const px = 120 + Math.cos(angle) * r;
              const py = 120 + Math.sin(angle) * r;
              return (
                <g key={body.id}>
                  <circle
                    cx="120"
                    cy="120"
                    r={r}
                    fill="none"
                    stroke={COSMOS_COLORS.line}
                    strokeWidth="1"
                  />
                  <circle
                    cx={px}
                    cy={py}
                    r={idx < 4 ? 3.5 : 4.8}
                    fill={
                      body.id === "terra"
                        ? COSMOS_COLORS.coldData
                        : body.id === "marte"
                          ? COSMOS_COLORS.ignition
                          : COSMOS_COLORS.sunGold
                    }
                  />
                </g>
              );
            })}
          </svg>
          <p className="mt-2 text-center font-mono text-[10px] text-cosmos-text-muted">
            Órbitas com raios ilustrados; ângulos calculados para {dateIso}.
          </p>
        </div>

        {/* Imagem Astronômica do Dia (APOD) */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-cosmos-ink bg-cosmos-bg p-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Imagem Astronômica do Dia (APOD)</span>
            </p>
            {loading && (
              <p className="mt-4 text-xs text-cosmos-text-muted">
                Consultando arquivo oficial da NASA para {dateIso}...
              </p>
            )}
            {!loading && apod && (
              <div className="mt-3 space-y-2">
                {apod.url && /\.(jpg|jpeg|png|webp)$/i.test(apod.url) && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={apod.url}
                    alt={apod.title}
                    className="aspect-video w-full rounded-xl border border-cosmos-line object-cover"
                  />
                )}
                <h4 className="font-display text-base font-bold text-cosmos-text">
                  {apod.title}
                </h4>
                <p className="line-clamp-4 text-xs text-cosmos-text-muted">
                  {apod.explanation}
                </p>
              </div>
            )}
            {!loading && !apod && apodNote && (
              <p className="mt-4 rounded-xl border border-cosmos-line bg-cosmos-surface p-3 text-xs text-cosmos-text-muted">
                {apodNote}
              </p>
            )}
          </div>
          <p className="mt-3 font-mono text-[10px] text-cosmos-text-muted">
            Fonte: NASA APOD &amp; JPL Solar System Dynamics
          </p>
        </div>
      </div>
    </div>
  );
}
