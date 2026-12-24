"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GlossaryText } from "@/components/universe/GlossaryText";
import {
  CONTENT_CLASS_LABELS,
  type EncyclopediaEntry,
} from "@/lib/encyclopedia/schema";

type BrazilFilterId =
  "all" | "instituicoes" | "satelites" | "observatorios" | "cientistas";

interface FilterOption {
  id: BrazilFilterId;
  label: string;
}

const FILTERS: readonly FilterOption[] = [
  { id: "all", label: "Todos" },
  { id: "instituicoes", label: "Instituições & Bases" },
  { id: "satelites", label: "Satélites & Foguetes" },
  { id: "observatorios", label: "Observatórios & Física" },
  { id: "cientistas", label: "Cientistas & Acervos" },
];

function classifyBrazilEntry(entry: EncyclopediaEntry): BrazilFilterId {
  const id = entry.id;
  if (
    id.includes("aeb") ||
    id.includes("inpe") ||
    id.includes("alcantara") ||
    id.includes("barreira")
  ) {
    return "instituicoes";
  }
  if (
    id.includes("scd-1") ||
    id.includes("cbers") ||
    id.includes("amazonia-1") ||
    id.includes("vsb-30") ||
    id.includes("itasat")
  ) {
    return "satelites";
  }
  if (
    id.includes("observatorio") ||
    id.includes("pico-dos-dias") ||
    id.includes("sirius")
  ) {
    return "observatorios";
  }
  return "cientistas";
}

export interface BrazilSpaceHubProps {
  entries: readonly EncyclopediaEntry[];
}

export function BrazilSpaceHub({ entries }: BrazilSpaceHubProps) {
  const [filter, setFilter] = useState<BrazilFilterId>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return entries;
    return entries.filter((entry) => classifyBrazilEntry(entry) === filter);
  }, [entries, filter]);

  return (
    <section
      aria-labelledby="acervo-brasil-titulo"
      className="cosmos-toon-panel space-y-5 p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            Verbetes verificados · Fontes institucionais HTTPS
          </p>
          <h2
            id="acervo-brasil-titulo"
            className="mt-1 font-display text-2xl font-bold text-cosmos-text sm:text-3xl"
          >
            Acervo Brasil no Espaço ({entries.length})
          </h2>
        </div>
        <span className="cosmos-chip-reward">{filtered.length} exibidos</span>
      </div>

      <div
        role="group"
        aria-label="Filtrar acervo espacial brasileiro"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(opt.id)}
              className={`cosmos-toon-btn px-3 py-1.5 font-mono text-xs font-bold ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-bg text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((entry) => (
          <article
            key={entry.id}
            className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-5"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="cosmos-chip-info">
                  {CONTENT_CLASS_LABELS[entry.contentClass]}
                </span>
                <span className="font-mono text-[11px] font-bold text-cosmos-cold">
                  {entry.keyMetric}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-cosmos-text">
                <Link
                  href={`/universo/enciclopedia/${entry.slug}`}
                  className="transition-colors hover:text-cosmos-gold"
                >
                  {entry.titlePt}
                </Link>
              </h3>

              <GlossaryText
                text={entry.summaryPt}
                maxHighlights={3}
                className="text-sm text-cosmos-text-muted"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cosmos-line pt-3">
              <Link
                href={`/universo/enciclopedia/${entry.slug}`}
                className="font-mono text-xs font-bold text-cosmos-gold hover:underline"
              >
                Abrir página do verbete →
              </Link>
              <a
                href={entry.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-cosmos-cold hover:underline"
              >
                <span>{entry.source.name}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
