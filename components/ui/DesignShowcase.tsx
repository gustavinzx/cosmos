"use client";

import { ArrowRight, Compass, Rocket, Search } from "lucide-react";
import { useState } from "react";
import {
  AstronautLineArt,
  RocketLineArt,
} from "@/components/travel/TravelLineArt";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Container,
  CosmosLogo,
  CosmosMark,
  DataTable,
  SearchInput,
  SectionTitle,
  SelectField,
  Skeleton,
  Tabs,
} from "@/components/ui";
import {
  COSMOS_COLORS,
  COSMOS_LAYOUT,
  COSMOS_RADII,
  getContrastRatio,
} from "@/lib/design/tokens";

const COLOR_SWATCHES = [
  {
    name: "Noite (Fundo)",
    token: "bg-cosmos-bg",
    hex: COSMOS_COLORS.night,
    note: "Base global",
  },
  {
    name: "Superfície",
    token: "bg-cosmos-surface",
    hex: COSMOS_COLORS.surface,
    note: "Painéis e tabelas",
  },
  {
    name: "Superfície Elevada",
    token: "bg-cosmos-elevated",
    hex: COSMOS_COLORS.elevated,
    note: "Hover / ativo",
  },
  {
    name: "Linha (1px)",
    token: "border-cosmos-border",
    hex: COSMOS_COLORS.line,
    note: "Bordas estruturais",
  },
  {
    name: "Texto Principal",
    token: "text-cosmos-text",
    hex: COSMOS_COLORS.text,
    note: `${getContrastRatio(COSMOS_COLORS.text, COSMOS_COLORS.night).toFixed(2)}:1 AAA`,
  },
  {
    name: "Texto Secundário",
    token: "text-cosmos-text-muted",
    hex: COSMOS_COLORS.textMuted,
    note: `${getContrastRatio(COSMOS_COLORS.textMuted, COSMOS_COLORS.night).toFixed(2)}:1 AAA`,
  },
  {
    name: "Ignição (Acento único)",
    token: "bg-cosmos-accent",
    hex: COSMOS_COLORS.ignition,
    note: `${getContrastRatio(COSMOS_COLORS.night, COSMOS_COLORS.ignition).toFixed(2)}:1 c/ ${COSMOS_COLORS.night}`,
  },
  {
    name: "Dados Frios (Restrito)",
    token: "text-cosmos-cold",
    hex: COSMOS_COLORS.coldData,
    note: "Só gráficos e frio/distância",
  },
  {
    name: "Sucesso",
    token: "text-cosmos-success",
    hex: COSMOS_COLORS.success,
    note: `${getContrastRatio(COSMOS_COLORS.success, COSMOS_COLORS.surface).toFixed(2)}:1 AAA`,
  },
  {
    name: "Alerta",
    token: "text-cosmos-danger",
    hex: COSMOS_COLORS.alert,
    note: `${getContrastRatio(COSMOS_COLORS.alert, COSMOS_COLORS.surface).toFixed(2)}:1 AA`,
  },
  {
    name: "Atenção",
    token: "text-cosmos-warning",
    hex: COSMOS_COLORS.warning,
    note: `${getContrastRatio(COSMOS_COLORS.warning, COSMOS_COLORS.surface).toFixed(2)}:1 AAA`,
  },
] as const;

const SPECIMEN_TEXT = "Ação, coração, órbita, Júpiter, À, Ã, Õ, ü";

export interface DesignShowcaseProps {
  customLogoSrc?: string | null;
}

export function DesignShowcase({ customLogoSrc }: DesignShowcaseProps) {
  const [activeTab, setActiveTab] = useState<"sistema" | "hoje" | "quiz">(
    "sistema"
  );
  const [query, setQuery] = useState("");

  return (
    <div className="flex flex-col pb-24">
      <Container as="section" className="py-12 sm:py-16">
        <SectionTitle
          as="h1"
          layout="split"
          meta="Design System v3 · Embarque"
          title="Sistema visual Cosmos v3"
          description={`Fonte única da verdade definida em lib/design/tokens.ts e DESIGN.md v3: superfícies quietas em azul-índigo escuro, acento único Ignição (${COSMOS_COLORS.ignition}), raios 10px/12px, zero glow e tipografia validada em português.`}
        />
      </Container>

      {/* Specimen Tipográfico PT-BR (Principal vs Alternativa) */}
      <Container
        as="section"
        id="specimen-ptbr"
        className="border-t border-cosmos-border py-12"
      >
        <SectionTitle
          meta="01 · Specimen em português (Estágio H1)"
          title="Comparativo tipográfico com diacríticos"
          description="Teste real de acentuação em português para validar a escolha entre o conjunto principal (Unbounded + DM Sans + JetBrains Mono) e a alternativa (Sora + Inter + IBM Plex Mono)."
        />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Conjunto Principal */}
          <Card className="space-y-5 border-cosmos-accent">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="accent">Conjunto Principal (Ativo)</Badge>
              <span className="font-mono text-xs text-cosmos-text-muted">
                Unbounded + DM Sans + JetBrains Mono
              </span>
            </div>

            <div className="space-y-2 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Display · Unbounded (600)
              </p>
              <p className="font-display text-3xl leading-tight font-semibold text-cosmos-text sm:text-4xl">
                {SPECIMEN_TEXT}
              </p>
              <p className="font-display text-2xl font-bold text-cosmos-accent">
                Cosmos · 3, 2, 1 — Embarcar
              </p>
            </div>

            <div className="space-y-1.5 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Interface · DM Sans (400 / 600)
              </p>
              <p className="font-sans text-base leading-relaxed text-cosmos-text">
                {SPECIMEN_TEXT}. Exploração espacial com dados públicos da NASA,
                órbitas keplerianas e fichas científicas verificáveis.
              </p>
            </div>

            <div className="space-y-1.5 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Dados · JetBrains Mono (400 / 500)
              </p>
              <p className="font-mono text-sm text-cosmos-cold">
                {SPECIMEN_TEXT} · 149 597 870 km · 255 K · 1,00 UA
              </p>
            </div>
          </Card>

          {/* Conjunto Alternativo */}
          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="neutral">Alternativa de Comparação</Badge>
              <span className="font-mono text-xs text-cosmos-text-muted">
                Sora + Inter + IBM Plex Mono
              </span>
            </div>

            <div className="space-y-2 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Display · Sora (600)
              </p>
              <p
                className="text-3xl leading-tight font-semibold text-cosmos-text sm:text-4xl"
                style={{ fontFamily: "var(--font-specimen-sora), sans-serif" }}
              >
                {SPECIMEN_TEXT}
              </p>
              <p
                className="text-2xl font-bold text-cosmos-accent"
                style={{ fontFamily: "var(--font-specimen-sora), sans-serif" }}
              >
                Cosmos · 3, 2, 1 — Embarcar
              </p>
            </div>

            <div className="space-y-1.5 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Interface · Inter (400 / 600)
              </p>
              <p
                className="text-base leading-relaxed text-cosmos-text"
                style={{ fontFamily: "var(--font-specimen-inter), sans-serif" }}
              >
                {SPECIMEN_TEXT}. Exploração espacial com dados públicos da NASA,
                órbitas keplerianas e fichas científicas verificáveis.
              </p>
            </div>

            <div className="space-y-1.5 border-t border-cosmos-border pt-4">
              <p className="font-mono text-xs text-cosmos-text-muted">
                Dados · IBM Plex Mono (400 / 500)
              </p>
              <p
                className="text-sm text-cosmos-cold"
                style={{
                  fontFamily: "var(--font-specimen-ibm-mono), monospace",
                }}
              >
                {SPECIMEN_TEXT} · 149 597 870 km · 255 K · 1,00 UA
              </p>
            </div>
          </Card>
        </div>
      </Container>

      {/* Paleta v3 */}
      <Container as="section" className="border-t border-cosmos-border py-12">
        <SectionTitle
          meta="02 · Paleta validada WCAG 2.1 AA/AAA"
          title="Tokens de cor"
          description={`Um único acento de interface (Ignição ${COSMOS_COLORS.ignition} com texto ${COSMOS_COLORS.night} em negrito) e cor fria ${COSMOS_COLORS.coldData} reservada estritamente a gráficos e valores frios/distância.`}
        />

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLOR_SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="flex flex-col gap-3 rounded-panel border border-cosmos-border bg-cosmos-surface p-4"
            >
              <div
                className="h-12 w-full rounded-control border border-cosmos-border"
                style={{ backgroundColor: swatch.hex }}
              />
              <div>
                <p className="text-sm font-semibold text-cosmos-text">
                  {swatch.name}
                </p>
                <p className="font-mono text-xs text-cosmos-text-muted">
                  {swatch.hex} · {swatch.token}
                </p>
                <p className="mt-1 font-mono text-[11px] text-cosmos-text-muted">
                  {swatch.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>

      {/* Marca, botões, controles e ícones Lucide */}
      <Container as="section" className="border-t border-cosmos-border py-12">
        <SectionTitle
          meta={`03 · Componentes base (raios ${COSMOS_RADII.control} / ${COSMOS_RADII.panel} · grade ${COSMOS_LAYOUT.contentMaxWidth})`}
          title="Botões, abas, campos, etiquetas e painéis"
        />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="space-y-6 lg:col-span-6">
            <CardHeader>
              <CardTitle>Botões e ícones Lucide</CardTitle>
              <CardDescription>
                {`Botão primário sólido Ignição (${COSMOS_COLORS.ignition}) com texto ${COSMOS_COLORS.night} em negrito (7,56:1 AAA), sem glow.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="lg">
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Embarcar</span>
              </Button>
              <Button variant="secondary" size="md">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Explorar</span>
              </Button>
              <Button variant="ghost" size="sm">
                <span>Pular</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </CardContent>
            <CardFooter className="gap-2">
              <Badge variant="neutral">Padrão</Badge>
              <Badge variant="accent">Ignição</Badge>
              <Badge variant="cold">255 K · 1,00 UA</Badge>
              <Badge variant="success">Nominal</Badge>
              <Badge variant="danger">PHA</Badge>
              <Badge variant="warning">Atenção</Badge>
            </CardFooter>
          </Card>

          <Card className="space-y-5 lg:col-span-6">
            <CardHeader>
              <CardTitle>Abas e campos de filtro</CardTitle>
              <CardDescription>
                Controles padronizados com raio 10px e borda 1px.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs
                ariaLabel="Abas de demonstração"
                items={[
                  { id: "sistema", label: "Sistema Solar" },
                  { id: "hoje", label: "Hoje", meta: "NASA" },
                  { id: "quiz", label: "Quiz" },
                ]}
                value={activeTab}
                onChange={setActiveTab}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SearchInput
                  id="design-search"
                  label="Busca"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ex.: TRAPPIST-1 e"
                />
                <SelectField id="design-select" label="Filtro">
                  <option value="all">Todas as classes</option>
                  <option value="rocky">Terrestres</option>
                  <option value="gas">Gigantes gasosos</option>
                </SelectField>
              </div>
            </CardContent>
          </Card>

          <Card className="space-y-4 lg:col-span-6">
            <CardHeader>
              <CardTitle>Marca e line-art</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-6">
              <CosmosLogo size={24} customSrc={customLogoSrc} showSubtitle />
              <CosmosMark size={20} customSrc={customLogoSrc} />
              <RocketLineArt size={36} />
              <AstronautLineArt size={36} />
              <Search
                className="h-5 w-5 text-cosmos-text-muted"
                aria-hidden="true"
              />
            </CardContent>
          </Card>

          <Card className="space-y-4 lg:col-span-6">
            <CardHeader>
              <CardTitle>Tabela e skeleton</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <DataTable className="bg-cosmos-bg">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-cosmos-border font-mono text-cosmos-text-muted">
                      <th className="px-3 py-2 font-normal">Corpo</th>
                      <th className="px-3 py-2 text-right font-normal">
                        Distância
                      </th>
                      <th className="px-3 py-2 text-right font-normal">
                        Temp.
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cosmos-border font-mono">
                    <tr>
                      <td className="px-3 py-2 font-sans text-cosmos-text">
                        Terra
                      </td>
                      <td className="px-3 py-2 text-right text-cosmos-cold">
                        1,00 UA
                      </td>
                      <td className="px-3 py-2 text-right text-cosmos-cold">
                        255 K
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-sans text-cosmos-text">
                        Marte
                      </td>
                      <td className="px-3 py-2 text-right text-cosmos-cold">
                        1,52 UA
                      </td>
                      <td className="px-3 py-2 text-right text-cosmos-cold">
                        210 K
                      </td>
                    </tr>
                  </tbody>
                </table>
              </DataTable>
              <Skeleton className="h-8 w-full" />
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}
