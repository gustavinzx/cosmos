import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { EncyclopediaBrowser } from "@/components/universe/EncyclopediaBrowser";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { UniverseIndex } from "@/components/universe/UniverseIndex";
import { UniverseShowcaseTabs } from "@/components/universe/UniverseShowcaseTabs";
import { getAllUniverseObjects, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Universo e Enciclopédia Espacial",
  description:
    "Aprenda sobre o cosmos em detalhes: Galáxias, Sistema Solar, Estrelas, Missões 3D e Orrery em data real com fontes científicas verificadas.",
};

export default function UniversePage() {
  const allObjects = getAllUniverseObjects();
  const solarObjects = allObjects.filter(
    (o) =>
      o.type !== "galaxy" &&
      o.type !== "exoplanet-system" &&
      o.type !== "mission"
  );
  const stats = getUniverseStats();

  const parentNames: Record<string, string> = {};
  for (const obj of allObjects) {
    parentNames[obj.id] = obj.namePt;
  }

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-8 py-8 sm:py-12">
        {/* Cabeçalho idêntico à Tela 7 da referência */}
        <header className="max-w-reading space-y-2">
          <h1 className="font-display text-3xl leading-[1.1] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
            Universo e<span className="block">Enciclopédia Espacial</span>
          </h1>
          <p className="text-sm text-cosmos-text-muted sm:text-base">
            Aprenda sobre o cosmos em detalhes ({stats.totalObjects} objetos e{" "}
            {stats.totalFacts} fatos verificados)
          </p>
        </header>

        {/* Vitrine interativa com abas e card dividido igual à Tela 7 */}
        <UniverseShowcaseTabs />

        {/* Atalhos diretos para ferramentas v1.0 */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/expedicoes"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
                Atraso real de rádio · Feed NASA
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Expedições Espaciais
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Cinco missões roteirizadas (Lua, Marte, Europa, Saturno e
                Heliopausa) com eventos solares e asteroides reais.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Embarcar →
            </span>
          </Link>

          <Link
            href="/foguete"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
                Tsiolkovsky · Δv · 1 a 3 estágios
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Construa seu Foguete
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Monte estágios, escolha motores, calcule TWR e Δv e execute um
                lançamento de teste com telemetria física.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Abrir oficina →
            </span>
          </Link>

          <Link
            href="/universo/zoom"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
                Hubble · James Webb · EHT
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Zoom Profundo
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Amplie imagens oficiais até 4× com marcadores guiados explicando
                cada estrutura observada.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Inspecionar imagens →
            </span>
          </Link>

          <Link
            href="/universo/calendario"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
                Eclipses · Meteoros · Lua
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Calendário do Céu
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Agenda 2026–2027 verificada (NASA Eclipse, IMO, USNO) e
                calculadora local de fase lunar.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Ver calendário →
            </span>
          </Link>

          <Link
            href="/meu-ceu"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
                100% no aparelho · Zero PII
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Meu Céu Agora
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Carta celeste com Sol, Lua, planetas e estrelas acima do
                horizonte, GPS opcional e modo noturno vermelho.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Abrir carta celeste →
            </span>
          </Link>

          <Link
            href="/universo/comparador"
            className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-cosmos-cold">
                Escala física · 12 m → 1,98 B km
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
                Comparador de Tamanhos
              </h2>
              <p className="mt-1.5 text-sm text-cosmos-text-muted">
                Coloque lado a lado ônibus escolar, ISS, Terra, Sol e VY Canis
                Majoris com razão volumétrica e tempo-luz.
              </p>
            </div>
            <span className="mt-4 font-mono text-xs font-bold text-cosmos-gold">
              Abrir comparador →
            </span>
          </Link>
        </div>

        <Link
          href="/brasil-no-espaco"
          className="cosmos-toon-panel flex flex-col justify-between p-5 transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-6"
        >
          <div>
            <span className="font-mono text-[11px] font-bold uppercase text-cosmos-gold">
              AEB · INPE · ON · LNA · CNPEM · CBPF
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text">
              Hub Brasil no Espaço
            </h2>
            <p className="mt-1 text-sm text-cosmos-text-muted">
              Linha do tempo 1784–2021 e 16 verbetes oficiais sobre Alcântara,
              SCD-1, Amazônia-1, Bendegó, Marcos Pontes, Sirius e pesquisadores
              brasileiros.
            </p>
          </div>
          <span className="mt-3 shrink-0 font-mono text-xs font-bold text-cosmos-gold sm:mt-0 sm:pl-6">
            Abrir hub Brasil →
          </span>
        </Link>

        {/* Navegação por escalas cósmicas */}
        <div className="pt-2">
          <ScaleNavigation current="sistema-solar" />
        </div>

        {/* Catálogo completo de fichas científicas do Sistema Solar */}
        <div className="cosmos-glass rounded-panel p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-cosmos-border/70 pb-4">
            <div>
              <p className="font-mono text-xs text-cosmos-accent">
                Fichas científicas verificadas · NASA / JPL / ESA
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-cosmos-text sm:text-2xl">
                Catálogo do Sistema Solar ({solarObjects.length})
              </h2>
            </div>
            <Link
              href="/explorar"
              className="text-xs font-medium text-cosmos-accent hover:underline"
            >
              Explorar em 3D →
            </Link>
          </div>
          <UniverseIndex objects={solarObjects} parentNames={parentNames} />
        </div>

        {/* Enciclopédia Expandida M4 (400+ verbetes verificados) */}
        <EncyclopediaBrowser />
      </Container>
    </div>
  );
}
