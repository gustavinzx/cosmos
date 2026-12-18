import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  "neutral" | "accent" | "cold" | "success" | "danger" | "warning";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-cosmos-elevated text-cosmos-text",
  accent: "bg-cosmos-ignition text-cosmos-ink",
  cold: "bg-cosmos-cold text-cosmos-ink",
  success: "bg-cosmos-success text-cosmos-ink",
  danger: "bg-cosmos-danger text-cosmos-ink",
  warning: "bg-cosmos-gold text-cosmos-ink",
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
        "cosmos-toon-chip inline-flex items-center px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-tight",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
