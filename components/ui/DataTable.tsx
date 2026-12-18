import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface DataTableProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/** Container padronizado de tabela editorial Design 3.0 (raio 12px, borda 1px). */
export function DataTable({ className, children, ...props }: DataTableProps) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-panel border border-cosmos-border bg-cosmos-surface",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
