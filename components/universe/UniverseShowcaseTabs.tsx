"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

interface ShowcaseCategory {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  statsLabel: string;
  href: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  credit: string;
}

const SHOWCASE_CATEGORIES: readonly ShowcaseCategory[] = [
  {
    id: "galaxias",
    tabLabel: "Galáxias",
    title: "Galáxias",
    description:
      "Gigantescos aglomerados de estrelas, gás, poeira e matéria escura unidos pela gravidade — da nossa Via Láctea e Andrômeda às espirais e elípticas além do Grupo Local.",
    statsLabel: "12 galáxias catalogadas · 0,16 a 65 milhões de anos-luz",
    href: "/universo/galaxias",
    ctaLabel: "Ver mais",
    image: "https://images-assets.nasa.gov/image/PIA15416/PIA15416~medium.jpg",
    imageAlt: "Galáxia espiral de Andrômeda (M31) observada pela NASA/JPL",
    credit: "NASA / JPL-Caltech",
  },
  {
    id: "sistema-solar",
    tabLabel: "Sistema Solar",
    title: "Sistema Solar",
    description:
      "O Sol, os oito planetas, planetas anões, principais luas e cinturões estudados por décadas de sondas planetárias da NASA, ESA e JAXA.",
    statsLabel: "27 corpos verificados · Orrery JPL em data real",
    href: "/universo/orrery",
    ctaLabel: "Abrir Orrery Real",
    image: "https://images-assets.nasa.gov/image/PIA19824/PIA19824~medium.jpg",
    imageAlt: "Sistema planetário iluminado por sua estrela central (NASA/JPL)",
    credit: "NASA / JPL",
  },
  {
    id: "estrelas",
    tabLabel: "Estrelas",
    title: "Estrelas e Vizinhança Estelar",
    description:
      "Navegue em 3D pelas estrelas hospedeiras de exoplanetas próximas ao Sol em coordenadas astronômicas ICRS reais, de Proxima Centauri a sistemas a centenas de anos-luz.",
    statsLabel: "Coordenadas ICRS reais · Anéis de 10 a 500 anos-luz",
    href: "/universo/vizinhanca",
    ctaLabel: "Abrir Mapa Estelar 3D",
    image: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
    imageAlt: "Campo estelar profundo registrado pela NASA",
    credit: "NASA / JPL",
  },
  {
    id: "missoes",
    tabLabel: "Missões 3D",
    title: "Missões Espaciais da NASA em 3D",
    description:
      "Inspecione modelos tridimensionais oficiais do Telescópio James Webb, Hubble, Estação Espacial Internacional, Voyager e Parker Solar Probe.",
    statsLabel: "7 modelos GLB oficiais · NASA 3D Resources",
    href: "/universo/missoes",
    ctaLabel: "Inspecionar Naves 3D",
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    imageAlt: "Modelo 3D oficial da sonda Parker Solar Probe (NASA)",
    credit: "NASA 3D Resources",
  },
  {
    id: "exoplanetas",
    tabLabel: "Exoplanetas",
    title: "Mundos Além do Sistema Solar",
    description:
      "Mais de cinco mil exoplanetas confirmados no NASA Exoplanet Archive com visualização procedural em 3D, raio, temperatura e método de descoberta.",
    statsLabel: "5.800+ mundos confirmados · NASA Exoplanet Archive",
    href: "/exoplanetas",
    ctaLabel: "Explorar Catálogo",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    imageAlt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL)",
    credit: "NASA / JPL-Caltech",
  },
];

export function UniverseShowcaseTabs() {
  const [activeId, setActiveId] = useState<string>("galaxias");
  const current =
    SHOWCASE_CATEGORIES.find((c) => c.id === activeId) ??
    SHOWCASE_CATEGORIES[0];

  return (
    <div className="space-y-6">
      {/* Pílulas horizontais com destaque luminoso azul (idênticas à Tela 7 da referência) */}
      <div
        role="tablist"
        aria-label="Categorias da Enciclopédia Espacial"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      >
        {SHOWCASE_CATEGORIES.map((cat) => {
          const active = cat.id === current.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(cat.id)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-all",
                active
                  ? "cosmos-btn-glow border-cosmos-accent/60 font-semibold text-cosmos-text"
                  : "border-cosmos-border bg-cosmos-surface/80 text-cosmos-text-muted hover:border-cosmos-accent/45 hover:text-cosmos-text"
              )}
            >
              {cat.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Painel dividido: grande fotografia à esquerda + card de vidro à direita (Tela 7) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="cosmos-image-veil relative aspect-[16/10] overflow-hidden rounded-panel border border-cosmos-border lg:col-span-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.image}
            alt={current.imageAlt}
            className="h-full w-full object-cover"
          />
          <span className="absolute right-3 bottom-2.5 z-10 font-mono text-[11px] text-cosmos-text/85">
            {current.credit}
          </span>
        </div>

        <div className="cosmos-glass flex flex-col justify-between rounded-panel p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-3">
            <p className="font-mono text-xs text-cosmos-accent">
              {current.statsLabel}
            </p>
            <h2 className="font-display text-2xl font-bold text-cosmos-text sm:text-3xl">
              {current.title}
            </h2>
            <p className="text-sm leading-relaxed text-cosmos-text-muted">
              {current.description}
            </p>
          </div>

          <div className="pt-6">
            <Link
              href={current.href}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-cosmos-border bg-cosmos-surface/90 px-5 text-xs font-semibold text-cosmos-text transition-colors hover:border-cosmos-accent/60 hover:bg-cosmos-elevated"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
