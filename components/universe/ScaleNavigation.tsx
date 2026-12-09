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
    label: "Vizinhança Estelar",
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
      className={cn("overflow-x-auto pb-1", className)}
    >
      <ol className="inline-flex min-w-max items-center gap-1.5 rounded-full border border-cosmos-border bg-cosmos-surface/80 p-1.5 backdrop-blur-md">
        {SCALE_STEPS.map((step) => {
          const active = step.id === current;
          return (
            <li key={step.id}>
              <Link
                href={step.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-baseline gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-[#2D7EF7] to-[#3EA6FF] text-white shadow-[0_6px_18px_-8px_rgba(59,139,255,0.75)]"
                    : "text-cosmos-text-muted hover:bg-white/[0.05] hover:text-cosmos-text"
                )}
              >
                <span>{step.label}</span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-white/80" : "text-cosmos-text-subtle"
                  )}
                >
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
