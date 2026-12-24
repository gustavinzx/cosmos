import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LiveSkyViewer } from "@/components/sky/LiveSkyViewer";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Meu Céu Agora (Cálculo Local)",
  description:
    "Veja Sol, Lua, planetas visíveis e estrelas brilhantes acima do horizonte em tempo real. Cálculo 100% local no aparelho, sem enviar sua localização.",
};

export default function LiveSkyPage() {
  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-8 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-cosmos-text-muted">
          <Link
            href="/universo"
            className="inline-flex items-center gap-1 transition-colors hover:text-cosmos-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao Universo</span>
          </Link>
          <Link
            href="/universo/calendario"
            className="font-bold text-cosmos-gold hover:underline"
          >
            Ver Calendário do Céu →
          </Link>
        </div>

        <header className="max-w-reading space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            100% no aparelho · Modo noturno vermelho · Efemérides NASA/JPL
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Meu Céu Agora
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Carta celeste em altitude e azimute calculada localmente para a sua
            cidade ou posição GPS opcional, com alternativa completa sem
            sensores.
          </p>
        </header>

        <LiveSkyViewer />
      </Container>
    </div>
  );
}
