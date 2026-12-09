import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "neutral" | "accent" | "success" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-cosmos-border bg-cosmos-surface text-cosmos-text-muted",
  accent: "border-cosmos-accent/45 bg-cosmos-accent/[0.08] text-cosmos-accent",
  success:
    "border-cosmos-success/40 bg-cosmos-success/[0.08] text-cosmos-success",
  danger: "border-cosmos-danger/45 bg-cosmos-danger/[0.08] text-cosmos-danger",
};

/**
 * Etiqueta técnica retangular (sem pílula e sem bolinha colorida).
 * Reservada para classificações científicas e estados de telemetria reais
 * (ex.: "PHA", "ZONA HABITÁVEL", "CLASSE X").
 */
export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-tag border px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] uppercase",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
