"use client";

import { BookOpen, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  segmentTextWithGlossary,
  type GlossaryTerm,
} from "@/lib/encyclopedia/glossary";

export interface GlossaryTextProps {
  text: string;
  maxHighlights?: number;
  className?: string;
}

/**
 * Renderiza texto científico destacando termos do glossário contextual.
 * Ao clicar ou acionar pelo teclado, abre a definição logo abaixo do parágrafo
 * (evita recorte de tooltip em telas pequenas de 390px).
 */
export function GlossaryText({
  text,
  maxHighlights = 5,
  className,
}: GlossaryTextProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const cardId = useId();

  const segments = useMemo(
    () => segmentTextWithGlossary(text, maxHighlights),
    [text, maxHighlights]
  );

  return (
    <div
      className="space-y-3"
      onKeyDown={(event) => {
        if (event.key === "Escape" && activeTerm) {
          event.stopPropagation();
          setActiveTerm(null);
        }
      }}
    >
      <p className={cn("leading-relaxed", className)}>
        {segments.map((segment, index) => {
          if (segment.type === "text") {
            return <span key={index}>{segment.text}</span>;
          }

          const isSelected = activeTerm?.id === segment.term.id;
          return (
            <button
              key={`${segment.term.id}-${index}`}
              type="button"
              aria-expanded={isSelected}
              aria-controls={isSelected ? cardId : undefined}
              onClick={() =>
                setActiveTerm((prev) =>
                  prev?.id === segment.term.id ? null : segment.term
                )
              }
              className={cn(
                "inline cursor-pointer rounded-sm px-0.5 font-semibold underline decoration-dotted decoration-2 underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold",
                isSelected
                  ? "bg-cosmos-gold text-cosmos-ink decoration-cosmos-ink"
                  : "text-cosmos-gold decoration-cosmos-gold/80 hover:bg-cosmos-gold/15"
              )}
            >
              {segment.text}
            </button>
          );
        })}
      </p>

      {activeTerm && (
        <aside
          id={cardId}
          aria-label={`Definição de ${activeTerm.termPt}`}
          className="rounded-xl border-2 border-cosmos-ink bg-cosmos-surface p-4 shadow-[4px_4px_0_var(--cosmos-ink)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-cosmos-gold">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wide">
                Glossário · {activeTerm.termPt}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTerm(null)}
              aria-label="Fechar definição do glossário"
              className="cosmos-toon-btn inline-flex h-7 w-7 shrink-0 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-cosmos-text">
            {activeTerm.shortDefinitionPt}
          </p>

          {activeTerm.unitOrNote && (
            <p className="mt-1.5 font-mono text-xs text-cosmos-cold">
              {activeTerm.unitOrNote}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-cosmos-line pt-2.5">
            {activeTerm.relatedSlug && (
              <Link
                href={`/universo/enciclopedia/${activeTerm.relatedSlug}`}
                className="font-mono text-[11px] font-bold text-cosmos-gold hover:underline"
              >
                Abrir verbete completo →
              </Link>
            )}
            <a
              href={activeTerm.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-cosmos-text-muted hover:text-cosmos-cold hover:underline"
            >
              <span>Fonte: {activeTerm.source.name}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </aside>
      )}
    </div>
  );
}
