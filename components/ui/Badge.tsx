import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  "neutral" | "accent" | "cold" | "success" | "danger" | "warning";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-cosmos-border bg-cosmos-surface/90 text-cosmos-text-muted",
  accent: "border-cosmos-accent/45 bg-cosmos-cta/20 text-cosmos-accent",
  cold: "border-cosmos-cold/40 bg-cosmos-cold/12 text-cosmos-cold",
  success: "border-cosmos-success/40 bg-cosmos-success/12 text-cosmos-success",
  danger: "border-cosmos-danger/40 bg-cosmos-danger/12 text-cosmos-danger",
  warning: "border-cosmos-warning/40 bg-cosmos-warning/12 text-cosmos-warning",
};

export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "cosmos-toon-chip inline-flex items-center rounded-tag px-2.5 py-0.5 font-mono text-[11px] font-semibold",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
