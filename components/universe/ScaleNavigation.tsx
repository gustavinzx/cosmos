"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";

export type CosmicScaleId =
  "sistema-solar" | "vizinhanca" | "via-lactea" | "galaxias";

interface ScaleStep {
  id: CosmicScaleId;
  label: string;
  scale: string;
  href: string;
}

const SCALE_STEPS: readonly ScaleStep[] = [
  {
    id: "sistema-solar",
    label: "Sistema Solar",
    scale: "~0,001 al",
    href: "/universo",
  },
  {
    id: "vizinhanca",
    label: "Vizinhança estelar",
    scale: "10–2 000 al",
    href: "/universo/vizinhanca",
  },
  {
    id: "via-lactea",
    label: "Via Láctea",
    scale: "~105 000 al",
    href: "/universo/galaxias/via-lactea",
  },
  {
    id: "galaxias",
    label: "Grupo Local e além",
    scale: "0,16–65 M al",
    href: "/universo/galaxias",
  },
] as const;

export interface ScaleNavigationProps {
  current: CosmicScaleId;
  className?: string;
}

export function ScaleNavigation({ current, className }: ScaleNavigationProps) {
  return (
    <nav
      aria-label="Navegação por escalas cósmicas"
      className={cn(
        "overflow-x-auto border-y border-cosmos-border py-3",
        className
      )}
    >
      <ol className="flex min-w-max items-center gap-2 font-mono text-xs">
        {SCALE_STEPS.map((step, index) => {
          const active = step.id === current;
          return (
            <li key={step.id} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-cosmos-text-subtle">
                  →
                </span>
              )}
              <Link
                href={step.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-baseline gap-2 rounded-control border px-2.5 py-1 transition-colors",
                  active
                    ? "border-cosmos-accent bg-cosmos-accent/12 text-cosmos-text"
                    : "border-cosmos-border bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                )}
              >
                <span>{step.label}</span>
                <span className="text-[10px] text-cosmos-text-subtle">
                  {step.scale}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
