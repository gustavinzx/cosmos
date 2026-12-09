import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type SkeletonVariant = "line" | "block" | "circle";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  label?: string;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  line: "h-3.5 w-full rounded-tag",
  block: "h-28 w-full rounded-control",
  circle: "h-10 w-10 rounded-full",
};

export function Skeleton({
  variant = "line",
  label,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      role={label ? "status" : undefined}
      aria-busy={label ? true : undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "cosmos-skeleton border border-cosmos-border/50",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
