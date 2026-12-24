"use client";

import { ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CONTENT_CLASS_LABELS,
  ENCYCLOPEDIA_CATEGORY_LABELS,
  ENCYCLOPEDIA_ENTRIES,
  getEncyclopediaStats,
  searchEncyclopedia,
  type EncyclopediaCategory,
} from "@/lib/encyclopedia";

const PAGE_SIZE = 24;

const CATEGORY_ORDER: readonly EncyclopediaCategory[] = [
  "sistema-solar",
  "luas",
  "pequenos-corpos",
  "constelacoes",
  "messier",
  "estrelas",
  "galaxias",
  "missoes",
  "astrofisica",
  "brasil-no-espaco",
];

/**
 * Navegador leve da Enciclopédia Expandida (400+ verbetes verificados).
 * Busca sem acento, filtro por categoria com contagem real e paginação de 24 itens.
 */
export function EncyclopediaBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<EncyclopediaCategory | "all">("all");
  const [page, setPage] = useState(0);

  const stats = useMemo(() => getEncyclopediaStats(), []);
  const filtered = useMemo(
    () => searchEncyclopedia(query, category),
    [query, category]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE
  );

  return (
    <section
      aria-label="Enciclopédia expandida do Cosmos"
      className="cosmos-toon-panel p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-cosmos-ink pb-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            Catálogos oficiais · IAU · NASA/JPL · ESA · AEB/INPE
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-cosmos-text sm:text-3xl">
            Enciclopédia Completa ({stats.total} verbetes)
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/universo/comparador"
            className="cosmos-btn-secondary text-xs"
          >
            Comparador de Tamanhos
          </Link>
          <Link
            href="/brasil-no-espaco"
            className="cosmos-btn-secondary text-xs"
          >
            Brasil no Espaço
          </Link>
          <span className="cosmos-chip-reward">
            {filtered.length} encontrados
          </span>
        </div>
      </div>

      {/* Barra de busca */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Buscar verbete</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cosmos-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Buscar constelação, Messier (M31), lua, sonda, Alcântara..."
            className="w-full bg-cosmos-bg py-2.5 pl-10 pr-4 text-sm text-cosmos-text placeholder:text-cosmos-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
          />
        </label>
        {(query || category !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setPage(0);
            }}
            className="cosmos-btn-secondary shrink-0 text-xs"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* Filtros por categoria */}
      <div
        role="group"
        aria-label="Filtrar por categoria"
        className="mt-4 flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          aria-pressed={category === "all"}
          onClick={() => {
            setCategory("all");
            setPage(0);
          }}
          className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[11px] font-bold ${
            category === "all"
              ? "bg-cosmos-gold text-cosmos-ink"
              : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
          }`}
        >
          Todos ({ENCYCLOPEDIA_ENTRIES.length})
        </button>
        {CATEGORY_ORDER.map((cat) => {
          const count = stats.byCategory[cat] ?? 0;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setCategory(cat);
                setPage(0);
              }}
              className={`cosmos-toon-btn px-2.5 py-1 font-mono text-[11px] font-bold ${
                active
                  ? "bg-cosmos-gold text-cosmos-ink"
                  : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
              }`}
            >
              {ENCYCLOPEDIA_CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Grade de verbetes */}
      {pageItems.length === 0 ? (
        <p className="mt-6 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-6 text-center text-sm text-cosmos-text-muted">
          Nenhum verbete encontrado para &ldquo;{query}&rdquo;. Tente outro
          termo ou limpe o filtro de categoria.
        </p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((entry) => (
            <article
              key={entry.id}
              className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="cosmos-chip-info">
                    {ENCYCLOPEDIA_CATEGORY_LABELS[entry.category]}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-cosmos-text-muted">
                    {CONTENT_CLASS_LABELS[entry.contentClass]}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-cosmos-text">
                  <Link
                    href={`/universo/enciclopedia/${entry.slug}`}
                    className="transition-colors hover:text-cosmos-gold"
                  >
                    {entry.titlePt}
                  </Link>
                </h3>
                <p className="font-mono text-[11px] font-bold text-cosmos-gold">
                  {entry.subtitle}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                  {entry.summaryPt}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cosmos-line pt-2.5">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/universo/enciclopedia/${entry.slug}`}
                    className="font-mono text-[11px] font-bold text-cosmos-gold hover:underline"
                  >
                    Ler verbete →
                  </Link>
                  {entry.href && (
                    <Link
                      href={entry.href}
                      className="font-mono text-[10px] font-bold text-cosmos-text-muted hover:text-cosmos-text hover:underline"
                    >
                      Ficha 3D
                    </Link>
                  )}
                </div>
                <a
                  href={entry.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Fonte: ${entry.source.name} (acesso ${entry.accessedAt})`}
                  className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold text-cosmos-cold hover:underline"
                >
                  <span>Fonte</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-cosmos-ink pt-4">
          <span className="font-mono text-xs text-cosmos-text-muted">
            Página {safePage + 1} de {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="cosmos-btn-secondary disabled:opacity-40"
            >
              ← Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="cosmos-btn-primary disabled:opacity-40"
            >
              Próxima →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
