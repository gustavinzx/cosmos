import { ArrowLeft, ExternalLink, Landmark, Rocket } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { BrazilSpaceHub } from "@/components/universe/BrazilSpaceHub";
import { getEncyclopediaEntriesByCategory } from "@/lib/encyclopedia";

export const metadata: Metadata = {
  title: "Brasil no Espaço — Ciência, Satélites e Bases",
  description:
    "Marcos oficiais do programa espacial e da astronomia brasileira: AEB, INPE, Alcântara, Barreira do Inferno, SCD-1, CBERS, Amazônia-1, Marcos Pontes, Bendegó, Pico dos Dias, Sirius, César Lattes e Duília de Mello.",
};

interface TimelineItem {
  year: string;
  title: string;
  detail: string;
  slug: string;
  sourceName: string;
  sourceUrl: string;
}

const BRAZIL_METRICS = [
  { label: "Observatório Nacional", value: "1827" },
  { label: "Meteorito do Bendegó", value: "5.360 kg" },
  { label: "Latitude Alcântara", value: "2°18′ S" },
  { label: "1º satélite nacional", value: "1993" },
  { label: "Missão Centenário (ISS)", value: "2006" },
  { label: "Amazônia-1 em órbita", value: "2021" },
] as const;

const TIMELINE: readonly TimelineItem[] = [
  {
    year: "1784",
    title: "Descoberta do Meteorito do Bendegó",
    detail:
      "Maior siderito encontrado no Brasil (5.360 kg), localizado em Monte Santo (BA) e transferido ao Museu Nacional/UFRJ em 1888.",
    slug: "brasil-meteorito-do-bendego",
    sourceName: "Museu Nacional / UFRJ",
    sourceUrl: "https://www.museunacional.ufrj.br/",
  },
  {
    year: "1827",
    title: "Fundação do Observatório Nacional",
    detail:
      "Criado no Rio de Janeiro, mantém a Hora Legal Brasileira e pesquisas contínuas em astronomia e geofísica.",
    slug: "brasil-observatorio-nacional",
    sourceName: "ON / MCTI",
    sourceUrl: "https://www.gov.br/observatorio/",
  },
  {
    year: "1947",
    title: "César Lattes e o méson pi",
    detail:
      "Detecção experimental dos píons em raios cósmicos nos Andes (Chacaltaya), marco para a física de partículas e para a criação do CBPF.",
    slug: "brasil-cesar-lattes-mesons-pi",
    sourceName: "CBPF",
    sourceUrl: "https://www.gov.br/cbpf/",
  },
  {
    year: "1961",
    title: "Criação do INPE",
    detail:
      "Núcleo brasileiro de engenharia de satélites, monitoramento orbital ambiental e clima espacial em São José dos Campos (SP).",
    slug: "brasil-inpe",
    sourceName: "INPE",
    sourceUrl: "https://www.gov.br/inpe/",
  },
  {
    year: "1965",
    title: "Inauguração da Barreira do Inferno",
    detail:
      "Primeira base sul-americana para foguetes de sondagem em Parnamirim (RN), posteriormente estação de rastreio Ariane.",
    slug: "brasil-centro-de-lancamento-da-barreira-do-inferno",
    sourceName: "AEB",
    sourceUrl: "https://www.gov.br/aeb/",
  },
  {
    year: "1993",
    title: "Lançamento do SCD-1",
    detail:
      "Primeiro satélite desenvolvido integralmente no Brasil, em órbita baixa para coleta de dados ambientais.",
    slug: "brasil-scd-1",
    sourceName: "INPE",
    sourceUrl: "https://www.gov.br/inpe/",
  },
  {
    year: "1994",
    title: "Criação da AEB",
    detail:
      "Autarquia civil responsável por coordenar o Programa Nacional de Atividades Espaciais (PNAE).",
    slug: "brasil-agencia-espacial-brasileira-aeb",
    sourceName: "AEB",
    sourceUrl: "https://www.gov.br/aeb/",
  },
  {
    year: "2006",
    title: "Missão Centenário à ISS",
    detail:
      "Marcos Pontes torna-se o primeiro astronauta brasileiro em órbita pela Soyuz TMA-8 com oito experimentos nacionais.",
    slug: "brasil-marcos-pontes",
    sourceName: "AEB",
    sourceUrl: "https://www.gov.br/aeb/",
  },
  {
    year: "2008",
    title: "Bolhas azuis extragalácticas",
    detail:
      "Duília de Mello lidera a identificação de berçários estelares fora de galáxias com dados do Hubble e GALEX.",
    slug: "brasil-duilia-de-mello-bolhas-azuis",
    sourceName: "NASA Science",
    sourceUrl: "https://science.nasa.gov/",
  },
  {
    year: "2021",
    title: "Lançamento do Amazônia-1",
    detail:
      "Primeiro satélite de observação da Terra 100% projetado, integrado e operado pelo Brasil na Plataforma Multimissão.",
    slug: "brasil-amazonia-1",
    sourceName: "INPE",
    sourceUrl: "https://www.gov.br/inpe/",
  },
];

export default function BrazilInSpacePage() {
  const entries = getEncyclopediaEntriesByCategory("brasil-no-espaco");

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

        <header className="cosmos-toon-panel space-y-5 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="cosmos-chip-info">
              <Landmark className="mr-1 inline h-3 w-3" aria-hidden="true" />
              Acervo nacional verificado
            </span>
            <span className="font-mono text-[11px] font-bold text-cosmos-gold">
              AEB · INPE · ON · LNA · CNPEM · CBPF · UFRJ
            </span>
          </div>

          <div className="max-w-reading space-y-2">
            <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
              Brasil no Espaço
            </h1>
            <p className="text-sm leading-relaxed text-cosmos-text-muted sm:text-base">
              Registros documentados da astronomia, meteorítica, engenharia de
              satélites, bases equatoriais e ciência espacial produzidos no
              Brasil — cada item com fonte oficial HTTPS e link direto para o
              verbete público na enciclopédia.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 border-t-2 border-cosmos-ink pt-5 sm:grid-cols-3 lg:grid-cols-6">
            {BRAZIL_METRICS.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-3"
              >
                <dt className="font-mono text-[10px] leading-snug text-cosmos-text-muted">
                  {item.label}
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-cosmos-gold">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Linha do tempo */}
        <section
          aria-labelledby="linha-tempo-brasil"
          className="cosmos-toon-panel space-y-5 p-5 sm:p-8"
        >
          <div className="flex items-center gap-2 border-b-2 border-cosmos-ink pb-3">
            <Rocket className="h-5 w-5 text-cosmos-gold" aria-hidden="true" />
            <h2
              id="linha-tempo-brasil"
              className="font-display text-2xl font-bold text-cosmos-text"
            >
              Linha do tempo (1784–2021)
            </h2>
          </div>

          <ol className="grid gap-3 md:grid-cols-2">
            {TIMELINE.map((item) => (
              <li
                key={item.year}
                className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-cosmos-gold">
                    {item.year}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-bold text-cosmos-text">
                    <Link
                      href={`/universo/enciclopedia/${item.slug}`}
                      className="hover:text-cosmos-gold"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cosmos-line pt-2">
                  <Link
                    href={`/universo/enciclopedia/${item.slug}`}
                    className="font-mono text-[11px] font-bold text-cosmos-gold hover:underline"
                  >
                    Ler verbete →
                  </Link>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-cosmos-cold hover:underline"
                  >
                    <span>{item.sourceName}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Acervo filtrável */}
        <BrazilSpaceHub entries={entries} />
      </Container>
    </div>
  );
}
