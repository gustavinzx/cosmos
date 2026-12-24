"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ObservationReticle } from "@/components/signature/ObservationReticle";

function isFullscreenSegment(segment: string | null): boolean {
  return (
    segment === null ||
    segment === "(nave)" ||
    segment === "sistema-solar" ||
    segment === "teste-movimento"
  );
}

function ChromeHeader() {
  const segment = useSelectedLayoutSegment();
  if (isFullscreenSegment(segment)) return null;
  return (
    <>
      <Navbar />
      <div className="h-[68px] shrink-0" aria-hidden="true" />
    </>
  );
}

function ChromeFooter() {
  const segment = useSelectedLayoutSegment();
  if (isFullscreenSegment(segment)) return null;
  return (
    <>
      <Footer />
      <ObservationReticle />
    </>
  );
}

/**
 * Na rota agrupada `(nave)` (`/` e painéis interceptados `@panel`), em `/sistema-solar`
 * e em `/teste-movimento`, o visitante usa o HUD fullscreen sem Navbar/Footer globais.
 * `useSelectedLayoutSegment()` fica isolado em irmãos `<Suspense fallback={null}>`
 * para que `{children}` NUNCA seja suspenso nem duplicado durante o prerender.
 */
export function NaveAwareChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <ChromeHeader />
      </Suspense>
      <main
        id="conteudo-principal"
        className="relative z-10 flex flex-1 flex-col"
      >
        {children}
      </main>
      <Suspense fallback={null}>
        <ChromeFooter />
      </Suspense>
    </>
  );
}
