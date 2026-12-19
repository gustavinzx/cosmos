"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { Button, ButtonLink, Container } from "@/components/ui";
import { reportAnonymousError } from "@/lib/telemetry/privacy";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Cosmos runtime error:", error);
    reportAnonymousError({
      route: typeof window !== "undefined" ? window.location.pathname : "/",
      message: error.message || "runtime_error",
      digest: error.digest,
    });
  }, [error]);

  return (
    <Container as="section" className="flex flex-1 items-center py-16 sm:py-24">
      <div className="cosmos-glass mx-auto w-full max-w-xl rounded-panel p-7 sm:p-9">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-cosmos-warning uppercase">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ERRO INTERNO TEMPORÁRIO</span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold text-cosmos-text sm:text-3xl">
          Algo interrompeu esta visualização
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          Pode ser uma instabilidade momentânea nas APIs externas ou cache de
          compilação desatualizado. Tente recarregar o painel ou retorne ao
          início.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-cosmos-text-subtle">
            Código de referência: {error.digest}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md" onClick={reset}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Tentar novamente</span>
          </Button>
          <ButtonLink href="/" variant="secondary" size="md">
            Voltar ao início
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
