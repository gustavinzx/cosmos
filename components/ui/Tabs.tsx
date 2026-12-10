"use client";

import { cn } from "@/lib/cn";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  meta?: string;
}

export interface TabsProps<T extends string = string> {
  items: readonly TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Barra de abas padrão Design 3.0 (raio 10px, borda 1px, acento único Ignição, sem pílula/glow).
 */
export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-control border border-cosmos-border bg-cosmos-surface p-1",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex items-baseline gap-2 rounded-[8px] px-3.5 py-2 text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
              active
                ? "bg-cosmos-accent font-bold text-cosmos-ink"
                : "font-medium text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
            )}
          >
            <span>{item.label}</span>
            {item.meta && (
              <span
                className={cn(
                  "font-mono text-[10px]",
                  active ? "text-cosmos-ink/75" : "text-cosmos-text-muted"
                )}
              >
                {item.meta}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
