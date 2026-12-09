"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { UniverseObject, UniverseObjectType } from "@/lib/universe/schema";

interface UniverseGroupMeta {
  type: UniverseObjectType;
  index: string;
  title: string;
  description: string;
}

const GROUPS: readonly UniverseGroupMeta[] = [
  {
    type: "star",
    index: "01",
    title: "Estrela",
    description:
      "O Sol, centro gravitacional e fonte primária de energia do Sistema Solar.",
  },
  {
    type: "planet",
    index: "02",
    title: "Planetas",
    description:
      "Os oito planetas ordenados a partir do Sol — quatro rochosos internos, dois gigantes gasosos e dois gigantes de gelo.",
  },
  {
    type: "moon",
    index: "03",
    title: "Luas principais",
    description:
      "A Lua terrestre e nove satélites naturais de destaque de Marte, Júpiter, Saturno e Netuno.",
  },
  {
    type: "dwarf-planet",
    index: "04",
    title: "Planetas anões",
    description:
      "Corpos com massa suficiente para formato aproximadamente esférico que compartilham sua vizinhança orbital.",
  },
  {
    type: "small-body-region",
    index: "05",
    title: "Regiões de pequenos corpos",
    description:
      "Grandes reservatórios de asteroides e objetos gelados que delimitam as escalas do Sistema Solar.",
  },
] as const;

export interface UniverseIndexProps {
  objects: readonly UniverseObject[];
  parentNames: Record<string, string>;
}

export function UniverseIndex({ objects, parentNames }: UniverseIndexProps) {
  const [activeType, setActiveType] = useState<UniverseObjectType | "all">(
    "all"
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return objects.filter((item) => {
      if (activeType !== "all" && item.type !== activeType) return false;
      if (!q) return true;
      return (
        item.namePt.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.classificationLabel.toLowerCase().includes(q) ||
        (item.parentId &&
          (parentNames[item.parentId] ?? "").toLowerCase().includes(q))
      );
    });
  }, [objects, activeType, query, parentNames]);

  const grouped = useMemo(() => {
    return GROUPS.map((group) => ({
      ...group,
      items: filtered.filter((item) => item.type === group.type),
    })).filter((group) => group.items.length > 0);
  }, [filtered]);

  return (
    <div className="flex flex-col gap-10">
      {/* Barra de filtro por tipo e busca */}
      <div className="flex flex-col gap-4 border-y border-cosmos-border py-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filtrar objetos por categoria"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            aria-pressed={activeType === "all"}
            onClick={() => setActiveType("all")}
            className={cn(
              "rounded-control border px-2.5 py-1.5 font-mono text-xs transition-colors",
              activeType === "all"
                ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
            )}
          >
            Todos ({objects.length})
          </button>
          {GROUPS.map((group) => {
            const count = objects.filter((o) => o.type === group.type).length;
            const active = activeType === group.type;
            return (
              <button
                key={group.type}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveType(group.type)}
                className={cn(
                  "rounded-control border px-2.5 py-1.5 font-mono text-xs transition-colors",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                {group.title} ({count})
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-72">
          <label htmlFor="universe-search" className="sr-only">
            Buscar objeto no Sistema Solar
          </label>
          <input
            id="universe-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar (ex.: Europa, Plutão)..."
            className="h-9 w-full rounded-control border border-cosmos-border-strong bg-cosmos-surface px-3 font-mono text-xs text-cosmos-text placeholder:text-cosmos-text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
          />
        </div>
      </div>

      {/* Grupos editoriais por escala e tipo */}
      {grouped.length === 0 ? (
        <p className="py-10 text-sm text-cosmos-text-subtle">
          Nenhum objeto encontrado para &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-cosmos-border">
          {grouped.map((group) => (
            <section
              key={group.type}
              aria-labelledby={`group-${group.type}`}
              className="grid grid-cols-1 gap-6 py-10 first:pt-0 lg:grid-cols-12"
            >
              <div className="lg:col-span-4">
                <p className="font-mono text-xs text-cosmos-text-subtle">
                  {group.index} · {group.items.length}{" "}
                  {group.items.length === 1 ? "objeto" : "objetos"}
                </p>
                <h2
                  id={`group-${group.type}`}
                  className="mt-2 text-2xl leading-[1.15] font-semibold tracking-[-0.025em] text-cosmos-text"
                >
                  {group.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-cosmos-text-muted">
                  {group.description}
                </p>
              </div>

              <div className="lg:col-span-8">
                <ul className="divide-y divide-cosmos-border/75 border-t border-cosmos-border lg:border-t-0">
                  {group.items.map((item) => {
                    const primaryDatum = item.keyData[0];
                    const parentName = item.parentId
                      ? parentNames[item.parentId]
                      : null;

                    return (
                      <li key={item.id}>
                        <Link
                          href={`/universo/${item.slug}`}
                          className="group grid grid-cols-1 gap-2 py-4 transition-colors hover:bg-cosmos-surface/60 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-2"
                        >
                          <div className="sm:col-span-5">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-medium text-cosmos-text transition-colors group-hover:text-cosmos-accent">
                                {item.namePt}
                              </span>
                              <span className="font-mono text-[11px] text-cosmos-text-subtle">
                                {item.nameEn}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-cosmos-text-muted">
                              {item.classificationLabel}
                              {parentName && item.type === "moon"
                                ? ` · orbita ${parentName}`
                                : ""}
                            </p>
                          </div>

                          <div className="font-mono text-xs text-cosmos-text-muted sm:col-span-4 sm:text-right">
                            {primaryDatum && (
                              <span>
                                {primaryDatum.label}:{" "}
                                <span className="whitespace-nowrap text-cosmos-text">
                                  {primaryDatum.value}
                                  {primaryDatum.unit
                                    ? ` ${primaryDatum.unit}`
                                    : ""}
                                </span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-baseline justify-between font-mono text-[11px] text-cosmos-text-subtle sm:col-span-3 sm:justify-end sm:gap-3">
                            <span>{item.facts.length} fatos</span>
                            <span className="text-cosmos-text-muted transition-colors group-hover:text-cosmos-accent">
                              Abrir →
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
