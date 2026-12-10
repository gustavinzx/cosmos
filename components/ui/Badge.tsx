import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  "neutral" | "accent" | "cold" | "success" | "danger" | "warning";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-cosmos-border bg-cosmos-bg text-cosmos-text-muted",
  accent: "border-cosmos-accent/50 bg-cosmos-accent/10 text-cosmos-accent",
  cold: "border-cosmos-cold/45 bg-cosmos-cold/10 text-cosmos-cold",
  success: "border-cosmos-success/45 bg-cosmos-success/10 text-cosmos-success",
  danger: "border-cosmos-danger/45 bg-cosmos-danger/10 text-cosmos-danger",
  warning: "border-cosmos-warning/45 bg-cosmos-warning/10 text-cosmos-warning",
};

/**
 * Etiqueta técnica funcional (raio 4px, sem pílula e sem bolinha decorativa).
 * Uso exclusivo para estados científicos e rótulos de fidelidade
 * (ex.: "PHA", "Conceito artístico", "Dados estimados").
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
        "inline-flex items-center rounded-tag border px-2 py-0.5 font-mono text-[11px] font-medium",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
