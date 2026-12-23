"use client";

import { CalendarDays, ExternalLink, Moon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { computeMoonPhase } from "@/lib/sky/astronomy-math";
import {
  SKY_CALENDAR_EVENTS_2026_2027,
  type SkyCalendarCategory,
} from "@/lib/sky/calendar-events";

const CATEGORY_LABEL: Record<SkyCalendarCategory, string> = {
  eclipse: "Eclipses",
  meteoro: "Chuvas de meteoros",
  estacao: "Solstícios & Equinócios",
};

export function SkyCalendar() {
  const [filter, setFilter] = useState<SkyCalendarCategory | "all">("all");
  const [selectedDate, setSelectedDate] = useState("2026-12-23");

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const iso = new Date().toISOString().slice(0, 10);
      setSelectedDate(iso);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const moon = useMemo(() => {
    const parsed = new Date(`${selectedDate}T12:00:00Z`);
    return computeMoonPhase(
      Number.isNaN(parsed.getTime()) ? new Date("2026-12-23T12:00:00Z") : parsed
    );
  }, [selectedDate]);

  const events = useMemo(() => {
    if (filter === "all") return SKY_CALENDAR_EVENTS_2026_2027;
    return SKY_CALENDAR_EVENTS_2026_2027.filter((e) => e.category === filter);
  }, [filter]);

  return (
    <div className="space-y-6">
      {/* Calculadora de fase lunar */}
      <section className="cosmos-toon-panel grid gap-4 p-5 sm:grid-cols-[1fr_1.4fr] sm:items-center sm:p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cosmos-gold">
            <Moon className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-xs font-bold uppercase">
              Fase da Lua (cálculo local)
            </span>
          </div>
          <label className="flex flex-col gap-1">
            <span className="sr-only">Escolher data para fase lunar</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg px-3 py-2 font-mono text-sm font-bold text-cosmos-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
            />
          </label>
        </div>

        <dl className="grid grid-cols-3 gap-3 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4 text-center">
          <div>
            <dt className="font-mono text-[10px] uppercase text-cosmos-text-muted">
              Fase
            </dt>
            <dd className="mt-1 font-display text-sm font-bold text-cosmos-gold sm:text-base">
              {moon.phaseNamePt}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase text-cosmos-text-muted">
              Iluminação
            </dt>
            <dd className="mt-1 font-mono text-lg font-bold text-cosmos-cold">
              {moon.illuminationPct}%
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase text-cosmos-text-muted">
              Idade lunar
            </dt>
            <dd className="mt-1 font-mono text-lg font-bold text-cosmos-text">
              {moon.ageDays.toFixed(1)} d
            </dd>
          </div>
        </dl>
      </section>

      {/* Filtros e eventos */}
      <section className="cosmos-toon-panel space-y-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-cosmos-ink pb-4">
          <div className="flex items-center gap-2">
            <CalendarDays
              className="h-5 w-5 text-cosmos-gold"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-bold text-cosmos-text">
              Eventos astronômicos (2026–2027)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "eclipse", "meteoro", "estacao"] as const).map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(key)}
                  className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[11px] font-bold ${
                    active
                      ? "bg-cosmos-gold text-cosmos-ink"
                      : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
                  }`}
                >
                  {key === "all" ? "Todos" : CATEGORY_LABEL[key]}
                </button>
              );
            })}
          </div>
        </div>

        <ol className="grid gap-3 md:grid-cols-2">
          {events.map((ev) => (
            <li
              key={ev.id}
              className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-cosmos-gold">
                    {ev.dateIso}
                  </span>
                  <span className="cosmos-chip-info">
                    {CATEGORY_LABEL[ev.category]}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-cosmos-text">
                  {ev.titlePt}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  {ev.descriptionPt}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cosmos-line pt-2 text-[11px]">
                <span className="font-mono text-cosmos-cold">
                  {ev.visibilityPt}
                </span>
                <a
                  href={ev.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-cosmos-text-muted hover:text-cosmos-gold hover:underline"
                >
                  <span>{ev.source.name}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
