import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { DeepZoomViewer } from "@/components/universe/DeepZoomViewer";

export const metadata: Metadata = {
  title: "Zoom Profundo Hubble & Webb",
  description:
    "Explore imagens oficiais dos telescópios Hubble, James Webb e Event Horizon Telescope com pan/zoom de até 4× e anotações científicas verificadas.",
};

export default function DeepZoomPage() {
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
            Acervo público NASA / ESA-Hubble / EHT · Zoom até 4×
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Zoom Profundo Hubble &amp; Webb
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Amplie registros reais do espaço profundo e clique nos marcadores
            numerados para entender o que cada estrutura revela em luz visível,
            infravermelho e rádio.
          </p>
        </header>

        <DeepZoomViewer />
      </Container>
    </div>
  );
}
