"use client";

import { motion } from "motion/react";
import { useState } from "react";
import {
  AstronautLineArt,
  RocketLineArt,
} from "@/components/travel/TravelLineArt";
import { useTravel } from "@/components/travel/TravelProvider";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Container,
  CosmosLogo,
  CosmosMark,
  SectionTitle,
  Skeleton,
} from "@/components/ui";
import { staggerContainer, staggerItem } from "@/lib/motion";

const COLOR_TOKENS = [
  {
    name: "Fundo (Canvas)",
    token: "cosmos-bg",
    hex: "#07090D",
    contrast: "Base",
    swatchClass: "bg-cosmos-bg",
  },
  {
    name: "Superfície",
    token: "cosmos-surface",
    hex: "#0E1117",
    contrast: "Elevação 1",
    swatchClass: "bg-cosmos-surface",
  },
  {
    name: "Superfície Elevada",
    token: "cosmos-elevated",
    hex: "#161B24",
    contrast: "Elevação 2",
    swatchClass: "bg-cosmos-elevated",
  },
  {
    name: "Divisória (1px)",
    token: "cosmos-border",
    hex: "#232A36",
    contrast: "Hairline",
    swatchClass: "bg-cosmos-border",
  },
  {
    name: "Borda Ativa",
    token: "cosmos-border-strong",
    hex: "#384254",
    contrast: "Contorno",
    swatchClass: "bg-cosmos-border-strong",
  },
  {
    name: "Texto Principal",
    token: "cosmos-text",
    hex: "#EEF2F6",
    contrast: "17.71:1 (AAA)",
    swatchClass: "bg-cosmos-text",
  },
  {
    name: "Texto Secundário",
    token: "cosmos-text-muted",
    hex: "#9CA7B8",
    contrast: "8.19:1 (AAA)",
    swatchClass: "bg-cosmos-text-muted",
  },
  {
    name: "Legendas Técnicas",
    token: "cosmos-text-subtle",
    hex: "#7F8B9E",
    contrast: "5.78:1 (AA)",
    swatchClass: "bg-cosmos-text-subtle",
  },
  {
    name: "Acento — Âmbar Telemetria",
    token: "cosmos-accent",
    hex: "#E5953A",
    contrast: "8.25:1 (AAA)",
    swatchClass: "bg-cosmos-accent",
  },
  {
    name: "Nominal / Habitável",
    token: "cosmos-success",
    hex: "#5CC98D",
    contrast: "9.67:1 (AAA)",
    swatchClass: "bg-cosmos-success",
  },
  {
    name: "Risco (PHA) / Erro",
    token: "cosmos-danger",
    hex: "#EB6F70",
    contrast: "6.68:1 (AA)",
    swatchClass: "bg-cosmos-danger",
  },
] as const;

const SAMPLE_TELEMETRY = [
  {
    planet: "Kepler-442 b",
    radius: "1.34 R⊕",
    temp: "233 K (-40 °C)",
    distance: "1 206 al",
    status: { label: "Zona habitável", variant: "success" as const },
  },
  {
    planet: "TRAPPIST-1 e",
    radius: "0.92 R⊕",
    temp: "251 K (-22 °C)",
    distance: "40.6 al",
    status: { label: "Zona habitável", variant: "success" as const },
  },
  {
    planet: "55 Cancri e",
    radius: "1.87 R⊕",
    temp: "1 958 K (1 685 °C)",
    distance: "41.0 al",
    status: { label: "Extremo", variant: "danger" as const },
  },
] as const;

export function DesignShowcase({
  customLogoSrc,
}: {
  customLogoSrc?: string | null;
}) {
  const [simulatedLoading, setSimulatedLoading] = useState(false);
  const [motionKey, setMotionKey] = useState(0);
  const { triggerTravel } = useTravel();

  return (
    <div className="flex flex-col pb-24">
      {/* Cabeçalho editorial assimétrico */}
      <Container as="section" className="py-10 sm:py-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:pt-2">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              Referência local · DESIGN.md
            </p>
          </div>
          <div className="lg:col-span-8">
            <h1 className="text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-cosmos-text sm:text-5xl">
              Sistema visual do observatório
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-cosmos-text-muted sm:text-lg">
              Referência viva de marca, fundo espacial, paleta, tipografia,
              superfícies de 1px, componentes base e transições. Role a página
              para validar o comportamento da navbar flutuante.
            </p>
          </div>
        </div>
      </Container>

      {/* 00 — Marca e Fundo Espacial */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="00"
          title="Marca geométrica e fundo espacial"
          description="Símbolo minimalista em branco-gelo com um único ponto orbital em âmbar, legível de 16px (favicon) até formatos editoriais. O fundo espacial combina nebulosa sutil em CSS com canvas 2D de 3 profundidades."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="flex flex-col gap-8 lg:col-span-8">
            {/* Aplicações da logo */}
            <div className="grid grid-cols-1 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="py-5 sm:pr-6">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  MARCA COMPLETA · NAVBAR
                </p>
                <div className="mt-4">
                  <CosmosLogo
                    size={24}
                    customSrc={customLogoSrc}
                    showSubtitle
                  />
                </div>
                <p className="mt-3 font-mono text-[11px] text-cosmos-text-subtle">
                  {customLogoSrc
                    ? `Usando arquivo customizado: ${customLogoSrc}`
                    : "Arquivos: /public/brand/logo.svg · logo-mark.svg"}
                </p>
              </div>

              <div className="py-5 sm:pl-6">
                <p className="font-mono text-[11px] text-cosmos-text-subtle">
                  ESCALAS DO SÍMBOLO (16PX · 24PX · 48PX)
                </p>
                <div className="mt-4 flex items-end gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg">
                      <CosmosMark size={16} customSrc={customLogoSrc} />
                    </div>
                    <span className="font-mono text-[10px] text-cosmos-text-subtle">
                      16px
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg">
                      <CosmosMark size={24} customSrc={customLogoSrc} />
                    </div>
                    <span className="font-mono text-[10px] text-cosmos-text-subtle">
                      24px
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-16 w-16 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg">
                      <CosmosMark size={48} customSrc={customLogoSrc} />
                    </div>
                    <span className="font-mono text-[10px] text-cosmos-text-subtle">
                      48px
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Especificação do fundo espacial ativo nesta página */}
            <div className="rounded-card border border-cosmos-border bg-transparent p-5">
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                FUNDO ESPACIAL ATIVO (JANELA TRANSPARENTE)
              </p>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-cosmos-text-muted">
                Este quadro transparente deixa passar diretamente o fundo global
                da página: 3 planos de estrelas em deriva muito lenta, nebulosa
                fria de baixa opacidade e uma estrela cadente curta a cada 30–60
                segundos. Na home, a camada 2D é ocultada para não duplicar as
                estrelas da cena 3D.
              </p>
              <p className="mt-3 font-mono text-[11px] text-cosmos-text-subtle">
                Pausa automática em aba oculta · Estático sob
                prefers-reduced-motion
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* 01 — Paleta e contraste em tabela técnica */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="01"
          title="Grafite escuro, branco-gelo e âmbar de telemetria"
          description="Sem gradientes roxo-azul e sem sombras coloridas. Todos os pares de texto atendem WCAG 2.1 AA ou superior."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="overflow-x-auto lg:col-span-8">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                  <th className="py-2.5 pr-4 font-normal">AMOSTRA</th>
                  <th className="py-2.5 pr-4 font-normal">PAPEL</th>
                  <th className="py-2.5 pr-4 font-normal">TOKEN</th>
                  <th className="py-2.5 pr-4 font-normal">HEX</th>
                  <th className="py-2.5 text-right font-normal">CONTRASTE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmos-border/70">
                {COLOR_TOKENS.map((item) => (
                  <tr key={item.token}>
                    <td className="py-3 pr-4">
                      <span
                        className={`block h-5 w-10 rounded-tag border border-cosmos-border-strong ${item.swatchClass}`}
                        aria-hidden="true"
                      />
                    </td>
                    <td className="py-3 pr-4 font-medium text-cosmos-text">
                      {item.name}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-cosmos-text-muted">
                      {item.token}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-cosmos-text-subtle">
                      {item.hex}
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-cosmos-text-muted">
                      {item.contrast}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Container>

      {/* 02 — Tipografia e painel de telemetria */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="02"
          title="IBM Plex Sans e IBM Plex Mono"
          description="Títulos com tracking negativo firme para leitura editorial; fonte monoespaçada reservada para valores, coordenadas, datas e códigos de instrumento."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="divide-y divide-cosmos-border lg:col-span-8">
            <div className="pb-6">
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                DISPLAY · 72PX / -0.035EM
              </p>
              <p className="mt-2 text-4xl leading-[1.03] font-semibold tracking-[-0.035em] text-cosmos-text sm:text-6xl">
                Órbita heliocêntrica
              </p>
            </div>

            <div className="py-6">
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                BODY EDUCATIVO · 16PX / 1.65
              </p>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-cosmos-text-muted">
                A temperatura de equilíbrio estima o calor médio de um planeta
                considerando apenas a radiação recebida da estrela, antes de
                contar possíveis efeitos de atmosfera ou efeito estufa.
              </p>
            </div>

            <div className="pt-6">
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                TELEMETRIA · IBM PLEX MONO
              </p>
              <div className="mt-4 grid grid-cols-1 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="py-4 sm:pr-5">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    TEMP. EQUILÍBRIO
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-medium text-cosmos-accent">
                    251 K
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-cosmos-text-muted">
                    -22 °C estimados
                  </p>
                </div>
                <div className="py-4 sm:px-5">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    RAIO RELATIVO
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-medium text-cosmos-text">
                    0.92 R⊕
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-cosmos-text-muted">
                    5 861 km de raio
                  </p>
                </div>
                <div className="py-4 sm:pl-5">
                  <p className="font-mono text-[11px] text-cosmos-text-subtle">
                    PERÍODO ORBITAL
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-medium text-cosmos-text">
                    6.10 d
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-cosmos-text-muted">
                    RA 23h 06m 29s
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* 03 — Botões */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="03"
          title="Retângulos limpos sem glow"
          description="Raio pequeno (4px), contraste alto no botão primário sólido em âmbar e foco de teclado nítido."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="flex flex-col gap-8 lg:col-span-8">
            <div>
              <p className="mb-3 font-mono text-[11px] text-cosmos-text-subtle">
                VARIANTES
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Ação principal</Button>
                <Button variant="secondary">Ação secundária</Button>
                <Button variant="ghost">Ação discreta</Button>
                <ButtonLink href="/hoje" variant="secondary">
                  Link como botão
                </ButtonLink>
              </div>
            </div>

            <div>
              <p className="mb-3 font-mono text-[11px] text-cosmos-text-subtle">
                TAMANHOS
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Pequeno (sm)</Button>
                <Button size="md">Médio (md)</Button>
                <Button size="lg">Grande (lg)</Button>
              </div>
            </div>

            <div>
              <p className="mb-3 font-mono text-[11px] text-cosmos-text-subtle">
                ESTADOS
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" disabled>
                  Desabilitado
                </Button>
                <Button variant="secondary" disabled>
                  Secundário inativo
                </Button>
                <Button
                  variant="primary"
                  isLoading={simulatedLoading}
                  onClick={() => {
                    setSimulatedLoading(true);
                    window.setTimeout(() => setSimulatedLoading(false), 1600);
                  }}
                >
                  {simulatedLoading ? "Consultando API..." : "Testar loading"}
                </Button>
                <Button variant="secondary" isLoading>
                  Carregando
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* 04 — Etiquetas técnicas vs texto simples */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="04"
          title="Etiquetas retangulares apenas para dados"
          description="Sem pílulas e sem bolinhas coloridas. Estados editoriais simples usam texto discreto; etiquetas de 2px ficam restritas a classificações científicas."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="flex flex-col gap-6 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="neutral">PSCOMPPARS</Badge>
              <Badge variant="accent">CLASSE M4.2</Badge>
              <Badge variant="success">ZONA HABITÁVEL</Badge>
              <Badge variant="danger">PHA · PERIGOSO</Badge>
            </div>

            <div className="border-t border-cosmos-border pt-4">
              <p className="font-mono text-[11px] text-cosmos-text-subtle">
                TEXTO DE ESTADO DISCRETO (SEM BADGE)
              </p>
              <p className="mt-1.5 text-sm text-cosmos-text-subtle">
                Última sincronização: 2026-12-07 17:45 UTC — dados em cache.
              </p>
            </div>
          </div>
        </div>
      </Container>

      {/* 05 — Grade tabular sem cards + Card arquitetural 1px */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="05"
          title="Divisórias estruturais e cards sóbrios"
          description="Nem todo conteúdo precisa de caixa. Quando um container ajuda a agrupar ações ou resumos, usamos borda neutra de 1px sem brilho no cursor."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="flex flex-col gap-10 lg:col-span-8">
            {/* Exemplo sem card: tabela de observatório */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                    <th className="py-2.5 pr-4 font-normal">EXOPLANETA</th>
                    <th className="py-2.5 pr-4 font-normal">RAIO</th>
                    <th className="py-2.5 pr-4 font-normal">TEMP.</th>
                    <th className="py-2.5 pr-4 font-normal">DISTÂNCIA</th>
                    <th className="py-2.5 text-right font-normal">REGIME</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cosmos-border/70">
                  {SAMPLE_TELEMETRY.map((row) => (
                    <tr key={row.planet} className="hover:bg-cosmos-surface/70">
                      <td className="py-3 pr-4 font-medium text-cosmos-text">
                        {row.planet}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-cosmos-text-muted">
                        {row.radius}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-cosmos-text-muted">
                        {row.temp}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-cosmos-text-subtle">
                        {row.distance}
                      </td>
                      <td className="py-3 text-right">
                        <Badge variant={row.status.variant}>
                          {row.status.label}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Exemplo com Card de 1px */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card interactive>
                <CardHeader>
                  <span className="font-mono text-[11px] text-cosmos-text-subtle">
                    CARD INTERATIVO · 1PX
                  </span>
                  <CardTitle className="mt-1">O que é 1 UA?</CardTitle>
                  <CardDescription>
                    Unidade Astronômica equivale à distância média entre a Terra
                    e o Sol — cerca de 149,6 milhões de quilômetros.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <ButtonLink href="/hoje" variant="ghost" size="sm">
                    Abrir boletim diário
                  </ButtonLink>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <span className="font-mono text-[11px] text-cosmos-text-subtle">
                    CARD ESTÁTICO · 1PX
                  </span>
                  <CardTitle className="mt-1">Nota metodológica</CardTitle>
                  <CardDescription>
                    Planetas sem raio ou temperatura de equilíbrio confirmados
                    são filtrados no servidor antes da visualização.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-xs text-cosmos-text-subtle">
                    Fonte: NASA Exoplanet Archive
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Container>

      {/* 06 — Skeletons */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="06"
          title="Estados de espera discretos"
          description="Shimmers neutros em grafite que ficam completamente estáticos sob prefers-reduced-motion."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="hidden lg:col-span-4 lg:block" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            <Card>
              <Skeleton
                variant="line"
                className="w-24"
                label="Carregando dados astronômicos..."
              />
              <Skeleton variant="line" className="mt-3 h-6 w-2/3" />
              <Skeleton variant="block" className="mt-4 h-24" />
            </Card>
            <Card className="flex flex-col justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton variant="circle" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="w-1/2" />
                  <Skeleton className="w-3/4" />
                </div>
              </div>
              <Skeleton className="w-full" />
              <Skeleton className="w-5/6" />
            </Card>
          </div>
        </div>
      </Container>

      {/* 07 — Movimento contido */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="07"
          title="Transições curtas e funcionais"
          description="Deslocamento vertical máximo de 8px a 10px, duração entre 140ms e 320ms e desativação automática em prefers-reduced-motion."
        />

        <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="mb-6 lg:col-span-4 lg:mb-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMotionKey((prev) => prev + 1)}
            >
              Reproduzir entrada
            </Button>
          </div>

          <motion.div
            key={motionKey}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-8"
          >
            {[
              {
                code: "140ms",
                title: "Micro-interação",
                desc: "Hover de botão, foco e resposta imediata.",
              },
              {
                code: "280ms",
                title: "Transição de rota",
                desc: "Fade com deslocamento curto de 8px.",
              },
              {
                code: "0ms",
                title: "Movimento reduzido",
                desc: "Sem parallax, cintilação ou transição.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.code}
                variants={staggerItem}
                className={`py-4 ${
                  idx === 0 ? "sm:pr-5" : idx === 1 ? "sm:px-5" : "sm:pl-5"
                }`}
              >
                <p className="font-mono text-xs text-cosmos-accent">
                  {item.code}
                </p>
                <h3 className="mt-2 text-sm font-semibold text-cosmos-text">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Container>

      {/* 07 — Viagem espacial: Foguete e Astronauta em line-art (Etapa 2.4) */}
      <Container
        as="section"
        className="border-t border-cosmos-border py-14 sm:py-16"
      >
        <SectionTitle
          layout="split"
          meta="07 · Etapa 2.4"
          title="Foguete e Astronauta em line-art"
          description="Traço geométrico uniforme (#EEF2F6) com único detalhe âmbar (#E5953A). O foguete dispara apenas em mudança real de destino (~0,95 s), com botão Pular e tecla Esc; o astronauta permanece estático nos painéis apresentando a curiosidade do dia."
        />

        <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="mb-6 lg:col-span-4 lg:mb-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                triggerTravel({
                  destination: "Marte",
                  telemetry: "distância: 1,52 UA",
                })
              }
            >
              Pré-visualizar transição de viagem
            </Button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-cosmos-border border-y border-cosmos-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-8">
            <div className="flex items-center gap-5 py-6 sm:pr-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-surface">
                <RocketLineArt size={44} />
              </div>
              <div>
                <p className="font-mono text-xs text-cosmos-text">
                  RocketLineArt
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  Usado exclusivamente no overlay de troca de destino/escala.
                  Nunca dispara em hover, abertura de painel ou rolagem.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 py-6 sm:pl-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-surface">
                <AstronautLineArt size={44} />
              </div>
              <div>
                <p className="font-mono text-xs text-cosmos-text">
                  AstronautLineArt
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                  Acompanha a &ldquo;Curiosidade do dia&rdquo; nos painéis
                  laterais e fichas do universo, lida da base verificada.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
