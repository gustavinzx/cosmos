import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SkyCalendar } from "@/components/sky/SkyCalendar";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Calendário Astronômico 2026–2027",
  description:
    "Eclipses solares e lunares, chuvas de meteoros, solstícios, equinócios e calculadora local de fase da Lua com fontes NASA, IMO e USNO.",
};

export default function SkyCalendarPage() {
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
            href="/meu-ceu"
            className="font-bold text-cosmos-gold hover:underline"
          >
            Abrir Meu Céu Agora →
          </Link>
        </div>

        <header className="max-w-reading space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-cosmos-cold">
            NASA Eclipse · IMO · USNO · Cálculo lunar local
          </p>
          <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Calendário do Céu
          </h1>
          <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
            Datas principais de eclipses, chuvas de meteoros e estações
            astronômicas em 2026–2027, acompanhadas de calculadora de fase da
            Lua que roda direto no seu aparelho.
          </p>
        </header>

        <SkyCalendar />
      </Container>
    </div>
  );
}
