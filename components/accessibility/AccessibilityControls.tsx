"use client";

import { Contrast, Eye, RotateCcw, Sparkles, Type } from "lucide-react";
import { useAccessibility } from "@/components/accessibility/AccessibilityProvider";
import { COLOR_VISION_OPTIONS } from "@/lib/accessibility/preferences";

export function AccessibilityControls({
  compact = false,
}: {
  compact?: boolean;
}) {
  const {
    prefs,
    activeCount,
    toggleDyslexia,
    toggleHighContrast,
    toggleReduceMotion,
    setColorVision,
    resetPreferences,
  } = useAccessibility();

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3.5"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-cold">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Acessibilidade</span>
          {activeCount > 0 && (
            <span className="rounded bg-cosmos-gold px-1.5 py-0.5 text-[9px] text-cosmos-ink">
              {activeCount} ativo{activeCount > 1 ? "s" : ""}
            </span>
          )}
        </p>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={resetPreferences}
            className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-cosmos-text-muted underline-offset-2 hover:text-cosmos-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Restaurar padrão</span>
          </button>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          aria-pressed={prefs.dyslexiaFriendly}
          onClick={toggleDyslexia}
          className={`cosmos-toon-btn flex min-h-[48px] items-center gap-2 px-3 py-2 text-left text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            prefs.dyslexiaFriendly
              ? "bg-cosmos-gold text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Fonte para dislexia</span>
        </button>

        <button
          type="button"
          aria-pressed={prefs.highContrast}
          onClick={toggleHighContrast}
          className={`cosmos-toon-btn flex min-h-[48px] items-center gap-2 px-3 py-2 text-left text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            prefs.highContrast
              ? "bg-cosmos-gold text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <Contrast className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Alto contraste</span>
        </button>

        <button
          type="button"
          aria-pressed={prefs.reduceMotion}
          onClick={toggleReduceMotion}
          className={`cosmos-toon-btn flex min-h-[48px] items-center gap-2 px-3 py-2 text-left text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
            prefs.reduceMotion
              ? "bg-cosmos-cold text-cosmos-ink"
              : "bg-cosmos-elevated/90 text-cosmos-text hover:bg-cosmos-surface"
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Reduzir movimento</span>
        </button>
      </div>

      <div>
        <p className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cosmos-text-muted">
          Filtro de daltonismo
        </p>
        <div
          role="group"
          aria-label="Filtro de daltonismo"
          className="flex flex-wrap gap-1.5"
        >
          {COLOR_VISION_OPTIONS.map((opt) => {
            const active = prefs.colorVision === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setColorVision(opt.id)}
                className={`rounded-full border-2 border-cosmos-ink px-3 py-1 font-mono text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmos-gold ${
                  active
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="font-mono text-[10px] leading-snug text-cosmos-text-muted">
        Preferências salvas somente neste navegador (nenhum dado enviado ao
        servidor).
      </p>
    </div>
  );
}
