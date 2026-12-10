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
        "inline-flex flex-wrap items-center gap-1.5 rounded-full border border-cosmos-border bg-cosmos-surface/85 p-1 backdrop-blur-md",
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
              "inline-flex items-baseline gap-2 rounded-full px-4 py-1.5 text-xs transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
              active
                ? "cosmos-btn-glow font-semibold text-cosmos-text"
                : "font-medium text-cosmos-text-muted hover:bg-cosmos-elevated/80 hover:text-cosmos-text"
            )}
          >
            <span>{item.label}</span>
            {item.meta && (
              <span
                className={cn(
                  "font-mono text-[10px]",
                  active ? "text-cosmos-text/85" : "text-cosmos-text-muted"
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
