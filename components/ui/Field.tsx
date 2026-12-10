import { Search } from "lucide-react";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

/** Campo de busca padrão Design 3.0 com ícone funcional Lucide. */
export function SearchInput({
  id,
  label,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="font-mono text-xs text-cosmos-text-muted"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cosmos-text-muted"
        />
        <input
          id={id}
          type="search"
          className={cn(
            "h-10 w-full rounded-control border border-cosmos-border bg-cosmos-bg pr-3 pl-9 text-sm text-cosmos-text placeholder:text-cosmos-text-muted/70 transition-colors hover:border-cosmos-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

/** Seletor de filtro padrão Design 3.0 (raio 10px, borda 1px). */
export function SelectField({
  id,
  label,
  className,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="font-mono text-xs text-cosmos-text-muted"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={cn(
          "h-10 w-full rounded-control border border-cosmos-border bg-cosmos-bg px-3 text-sm text-cosmos-text transition-colors hover:border-cosmos-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent",
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
