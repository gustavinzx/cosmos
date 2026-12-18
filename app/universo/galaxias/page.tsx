import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionTitle } from "@/components/ui";
import { GalaxyDistanceDiagram } from "@/components/universe/GalaxyDistanceDiagram";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import { getUniverseObjectsByType } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Galáxias — Grupo Local e universo próximo",
  description:
    "Explore 12 galáxias documentadas pela NASA, Hubble e Spitzer em escala logarítmica — da Via Láctea e Andrômeda até M87 e NGC 1300 — com transparência sobre os limites de detecção de planetas extragalácticos.",
};

export default function GalaxiesPage() {
  const galaxies = getUniverseObjectsByType("galaxy");

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-10 sm:py-14">
        <ScaleNavigation current="galaxias" />

        <div className="mt-8">
          <SectionTitle
            as="h1"
            layout="split"
            meta={`Escala extragaláctica · ${galaxies.length} galáxias`}
            title="Galáxias do Grupo Local e além"
            description="Da Via Láctea às vizinhas do Grupo Local e gigantes até 61 milhões de anos-luz, com imagens oficiais verificadas da NASA/ESA e explicação honesta sobre o limite atual de detecção de exoplanetas."
          />
        </div>

        <div className="mt-10">
          <GalaxyDistanceDiagram galaxies={galaxies} />
        </div>

        {/* Tabela editorial das 12 galáxias */}
        <div className="cosmos-glass mt-10 overflow-x-auto rounded-card">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Catálogo das 12 galáxias curadas com tipo morfológico, distância
              em milhões de anos-luz, diâmetro, constelação e link para ficha.
            </caption>
            <thead>
              <tr className="border-b border-cosmos-border bg-cosmos-bg/45 font-mono text-[11px] text-cosmos-text-subtle">
                <th scope="col" className="px-5 py-3.5 font-normal">
                  GALÁXIA
                </th>
                <th scope="col" className="px-4 py-3.5 font-normal">
                  MORFOLOGIA
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-normal">
                  DISTÂNCIA
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-normal">
                  DIÂMETRO
                </th>
                <th scope="col" className="px-4 py-3.5 font-normal">
                  CONSTELAÇÃO
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-normal">
                  FICHA
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmos-border/75">
              {galaxies.map((galaxy) => {
                const meta = galaxy.galaxyMeta;
                if (!meta) return null;
                return (
                  <tr
                    key={galaxy.id}
                    className="transition-colors hover:bg-cosmos-surface/65"
                  >
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/universo/galaxias/${galaxy.slug}`}
                        className="font-medium text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
                      >
                        {galaxy.namePt}
                      </Link>
                      <span className="mt-0.5 block font-mono text-[11px] text-cosmos-text-subtle">
                        {meta.isLocalGroup
                          ? "Grupo Local"
                          : "Além do Grupo Local"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-cosmos-text-muted">
                      {meta.morphologicalType}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs whitespace-nowrap text-cosmos-text">
                      {meta.distanceMly === 0
                        ? "0 (nossa)"
                        : `${formatNumberPtBr(meta.distanceMly, meta.distanceMly < 1 ? 2 : 1)} M al`}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs whitespace-nowrap text-cosmos-text-muted">
                      {meta.diameterLy}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-cosmos-text-muted">
                      {meta.constellation}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs whitespace-nowrap">
                      <Link
                        href={`/universo/galaxias/${galaxy.slug}`}
                        className="text-cosmos-accent hover:text-cosmos-accent"
                      >
                        Abrir →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Nota científica global: E os planetas fora da Via Láctea? */}
        <section
          aria-labelledby="extragalactic-planets-heading"
          className="cosmos-glass mt-10 grid grid-cols-1 gap-6 rounded-card p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-cosmos-accent">
              Limite de detecção
            </p>
            <h2
              id="extragalactic-planets-heading"
              className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-cosmos-text"
            >
              E os planetas em outras galáxias?
            </h2>
          </div>
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-cosmos-text-muted lg:col-span-8">
            <p>
              Praticamente todos os exoplanetas confirmados no NASA Exoplanet
              Archive estão <strong>dentro da Via Láctea</strong>. Não existe
              catálogo de planetas em Andrômeda nem em outras galáxias: a
              milhões de anos-luz, o brilho individual de estrelas comuns e o
              minúsculo sinal de trânsito ou velocidade radial de um planeta
              ficam abaixo da sensibilidade dos telescópios atuais.
            </p>
            <p>
              Existem apenas raríssimos <strong>candidatos</strong>{" "}
              extragalácticos — como{" "}
              <Link
                href="/universo/galaxias/m51"
                className="text-cosmos-text underline decoration-cosmos-border-strong underline-offset-2 hover:text-cosmos-accent"
              >
                M51-ULS-1b na Galáxia do Redemoinho (M51)
              </Link>
              , apontado por observações de raios X do Observatório Chandra da
              NASA em 2021 —, nenhum deles confirmado de forma independente até
              o momento.
            </p>
          </div>
        </section>
      </Container>
    </div>
  );
}
