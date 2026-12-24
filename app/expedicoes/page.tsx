import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ExpeditionsConsole } from "@/components/expeditions/ExpeditionsConsole";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Expedições Espaciais com Eventos Reais",
  description:
    "Cinco expedições espaciais roteirizadas (Lua, Marte, Europa, Saturno e Heliopausa) com atraso real de rádio na velocidade da luz e eventos ligados ao clima solar e asteroides.",
};

export default function ExpeditionsPage() {
  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-8 py-8 sm:py-12">
        <div className="font-mono text-xs text-cosmos-text-muted">
          <Link
            href="/universo"
            className="inline-flex items-center gap-1 transition-colors hover:text-cosmos-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao Universo</span>
          </Link>
        </div>

        <header className="max-w-reading space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            Cabine roteirizada · Atraso real de rádio · Feed NASA ao vivo
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Expedições Cinematográficas
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Percorra marcos reais da exploração espacial — do Nascer da Terra à
            Heliopausa — testando o atraso físico da luz no rádio e respondendo
            a eventos de clima solar e asteroides.
          </p>
        </header>

        <ExpeditionsConsole />
      </Container>
    </div>
  );
}
