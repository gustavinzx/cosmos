import { CUPOLA_BODIES, type CupolaBodyId } from "../nave/ship-graph.ts";

export type CosmicSectorId = "sistema-solar" | "exoplanetas" | "galaxias";

export interface CosmicDestinationSpec {
  id: string;
  sector: CosmicSectorId;
  namePt: string;
  classificationLabel: string;
  distanceLabel: string;
  summary: string;
  /** true = pousável para caminhar com o astronauta + foguete pousado; false = estação orbital / sobrevoo */
  canLandOnSurface: boolean;
  /** Gravidade superficial relativa à Terra (1.0 = Terra, 0.38 = Marte, 2.53 = Júpiter) */
  gravityRatio: number;
  /** Coordenada fixa no espaço para exoplanetas e galáxias (planetas do Sistema Solar usam órbita viva) */
  spacePos: [number, number, number];
  visualRadius: number;
  /** Estrela hospedeira local (para exoplanetas) */
  hostStarColorHex?: string;
  /** Cores da cena de superfície pousável */
  surfaceTheme: {
    skyHex: string;
    horizonHex: string;
    groundHex: string;
    craterHex: string;
    rockHex: string;
    accentHex: string;
    hasWater?: boolean;
    hasLava?: boolean;
    hasRingsInSky?: boolean;
    hasIceCrystals?: boolean;
    isGasDeck?: boolean;
  };
  /** Visualização espacial (para exoplanetas/galáxias) */
  bodyColorHex: string;
  bodySecondaryHex: string;
  keyMetrics: ReadonlyArray<{ label: string; value: string }>;
  facts: ReadonlyArray<{
    text: string;
    sourceName: string;
    sourceUrl: string;
  }>;
  encyclopediaHref: string;
}

const SOLAR_SURFACE_THEMES: Record<
  CupolaBodyId,
  {
    canLand: boolean;
    gravityRatio: number;
    distanceLabel: string;
    bodyColorHex: string;
    bodySecondaryHex: string;
    theme: CosmicDestinationSpec["surfaceTheme"];
  }
> = {
  sol: {
    canLand: false,
    gravityRatio: 27.9,
    distanceLabel: "0,00 UA (Centro)",
    bodyColorHex: "#FFB830",
    bodySecondaryHex: "#FF6B3D",
    theme: {
      skyHex: "#2B1108",
      horizonHex: "#FF7A4D",
      groundHex: "#FFB830",
      craterHex: "#FF6B3D",
      rockHex: "#FFF3B0",
      accentHex: "#FFFDF5",
      hasLava: true,
    },
  },
  mercurio: {
    canLand: true,
    gravityRatio: 0.38,
    distanceLabel: "0,39 UA do Sol",
    bodyColorHex: "#A8A29E",
    bodySecondaryHex: "#78716C",
    theme: {
      skyHex: "#0B0920",
      horizonHex: "#312E59",
      groundHex: "#9CA3AF",
      craterHex: "#6B7280",
      rockHex: "#D1D5DB",
      accentHex: "#FFB830",
    },
  },
  venus: {
    canLand: true,
    gravityRatio: 0.9,
    distanceLabel: "0,72 UA do Sol",
    bodyColorHex: "#F4C26B",
    bodySecondaryHex: "#D97706",
    theme: {
      skyHex: "#45230A",
      horizonHex: "#D97706",
      groundHex: "#C27832",
      craterHex: "#92400E",
      rockHex: "#F59E0B",
      accentHex: "#FEF08A",
      hasLava: true,
    },
  },
  terra: {
    canLand: true,
    gravityRatio: 1.0,
    distanceLabel: "1,00 UA do Sol",
    bodyColorHex: "#38BDF8",
    bodySecondaryHex: "#4ADE80",
    theme: {
      skyHex: "#1B4B9C",
      horizonHex: "#60A5FA",
      groundHex: "#34A853",
      craterHex: "#1E88E5",
      rockHex: "#78909C",
      accentHex: "#7DD3FC",
      hasWater: true,
    },
  },
  marte: {
    canLand: true,
    gravityRatio: 0.38,
    distanceLabel: "1,52 UA do Sol",
    bodyColorHex: "#E06B47",
    bodySecondaryHex: "#9A3412",
    theme: {
      skyHex: "#3B1822",
      horizonHex: "#C2593E",
      groundHex: "#D96643",
      craterHex: "#9A3412",
      rockHex: "#EA8C6B",
      accentHex: "#FFB830",
    },
  },
  jupiter: {
    canLand: true,
    gravityRatio: 2.53,
    distanceLabel: "5,20 UA do Sol",
    bodyColorHex: "#E3B88C",
    bodySecondaryHex: "#C26D4A",
    theme: {
      skyHex: "#3A2218",
      horizonHex: "#D98A5C",
      groundHex: "#C98F63",
      craterHex: "#A85636",
      rockHex: "#F3D3AC",
      accentHex: "#FFB830",
      isGasDeck: true,
    },
  },
  saturno: {
    canLand: true,
    gravityRatio: 1.06,
    distanceLabel: "9,58 UA do Sol",
    bodyColorHex: "#EED6A3",
    bodySecondaryHex: "#C7A76C",
    theme: {
      skyHex: "#241E42",
      horizonHex: "#B89B6A",
      groundHex: "#DEC48E",
      craterHex: "#B39359",
      rockHex: "#F7E7C4",
      accentHex: "#7DD3FC",
      hasRingsInSky: true,
      isGasDeck: true,
    },
  },
  urano: {
    canLand: true,
    gravityRatio: 0.89,
    distanceLabel: "19,2 UA do Sol",
    bodyColorHex: "#87E8F5",
    bodySecondaryHex: "#38BDF8",
    theme: {
      skyHex: "#0F2B46",
      horizonHex: "#38BDF8",
      groundHex: "#7DD3FC",
      craterHex: "#0284C7",
      rockHex: "#E0F2FE",
      accentHex: "#FFFDF5",
      hasRingsInSky: true,
      hasIceCrystals: true,
      isGasDeck: true,
    },
  },
  netuno: {
    canLand: true,
    gravityRatio: 1.14,
    distanceLabel: "30,1 UA do Sol",
    bodyColorHex: "#3B82F6",
    bodySecondaryHex: "#1D4ED8",
    theme: {
      skyHex: "#0B1640",
      horizonHex: "#2563EB",
      groundHex: "#3B6CE8",
      craterHex: "#1E3A8A",
      rockHex: "#93C5FD",
      accentHex: "#7DD3FC",
      hasIceCrystals: true,
      isGasDeck: true,
    },
  },
};

export const SOLAR_DESTINATIONS: readonly CosmicDestinationSpec[] =
  CUPOLA_BODIES.map((b) => {
    const cfg = SOLAR_SURFACE_THEMES[b.id];
    return {
      id: b.id,
      sector: "sistema-solar",
      namePt: b.namePt,
      classificationLabel: b.classificationLabel,
      distanceLabel: cfg.distanceLabel,
      summary: b.summary,
      canLandOnSurface: cfg.canLand,
      gravityRatio: cfg.gravityRatio,
      spacePos: [
        Math.cos(b.initialAngleRad) * b.orbitRadiusVisual,
        0,
        Math.sin(b.initialAngleRad) * b.orbitRadiusVisual,
      ],
      visualRadius: b.radiusVisual,
      surfaceTheme: cfg.theme,
      bodyColorHex: cfg.bodyColorHex,
      bodySecondaryHex: cfg.bodySecondaryHex,
      keyMetrics: b.keyData.slice(0, 4).map((d) => ({
        label: d.label,
        value: d.value,
      })),
      facts: b.facts.slice(0, 4).map((f) => ({
        text: f.text,
        sourceName: f.source.name,
        sourceUrl: f.source.url,
      })),
      encyclopediaHref: `/universo/${b.slug}`,
    };
  });

export const EXOPLANET_DESTINATIONS: readonly CosmicDestinationSpec[] = [
  {
    id: "proxima-cen-b",
    sector: "exoplanetas",
    namePt: "Proxima Centauri b",
    classificationLabel: "Exoplaneta rochoso · Zona habitável",
    distanceLabel: "4,24 anos-luz",
    summary:
      "O exoplaneta conhecido mais próximo do Sistema Solar, orbitando a anã vermelha Proxima Centauri dentro da zona temperada.",
    canLandOnSurface: true,
    gravityRatio: 1.1,
    spacePos: [84, 6, -42],
    visualRadius: 2.35,
    hostStarColorHex: "#FF6B4A",
    bodyColorHex: "#C96A52",
    bodySecondaryHex: "#38BDF8",
    surfaceTheme: {
      skyHex: "#38121B",
      horizonHex: "#D95D48",
      groundHex: "#B5624D",
      craterHex: "#7A3428",
      rockHex: "#F2A085",
      accentHex: "#7DD3FC",
      hasWater: true,
    },
    keyMetrics: [
      { label: "Distância", value: "4,24 anos-luz" },
      { label: "Período orbital", value: "11,2 dias" },
      { label: "Massa mínima", value: "1,07 M⊕" },
      { label: "Estrela", value: "Anã vermelha M5.5V" },
    ],
    facts: [
      {
        text: "Descoberto em 2016 pelo método de velocidade radial com o espectrógrafo HARPS no ESO.",
        sourceName: "NASA Exoplanet Exploration",
        sourceUrl:
          "https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/",
      },
      {
        text: "Por orbitar muito perto de sua estrela fria, provavelmente mantém sempre a mesma face voltada para o sol local.",
        sourceName: "NASA Exoplanet Archive",
        sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
      },
    ],
    encyclopediaHref: "/exoplanetas",
  },
  {
    id: "trappist-1-e",
    sector: "exoplanetas",
    namePt: "TRAPPIST-1 e",
    classificationLabel: "Exoplaneta temperado · Sistema de 7 mundos",
    distanceLabel: "40,7 anos-luz",
    summary:
      "Um dos sete planetas do tamanho da Terra no sistema TRAPPIST-1 — forte candidato a abrigar água líquida se possuir atmosfera.",
    canLandOnSurface: true,
    gravityRatio: 0.82,
    spacePos: [106, -4, 18],
    visualRadius: 2.25,
    hostStarColorHex: "#FF5C5C",
    bodyColorHex: "#2BB3C0",
    bodySecondaryHex: "#F3D3AC",
    surfaceTheme: {
      skyHex: "#29122B",
      horizonHex: "#C95E7A",
      groundHex: "#2E8B99",
      craterHex: "#164E63",
      rockHex: "#A5F3FC",
      accentHex: "#FFB830",
      hasWater: true,
      hasIceCrystals: true,
    },
    keyMetrics: [
      { label: "Distância", value: "40,7 anos-luz" },
      { label: "Raio", value: "0,92 R⊕" },
      { label: "Período orbital", value: "6,1 dias" },
      { label: "Temp. equilíbrio", value: "~251 K (-22 °C)" },
    ],
    facts: [
      {
        text: "A partir da superfície de TRAPPIST-1 e, os planetas vizinhos apareceriam no céu maiores que a Lua cheia vista da Terra.",
        sourceName: "NASA TRAPPIST-1",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/trappist-1-e/",
      },
      {
        text: "O Telescópio Espacial James Webb está estudando o sistema TRAPPIST-1 para investigar se esses mundos retêm atmosferas.",
        sourceName: "NASA JWST",
        sourceUrl: "https://science.nasa.gov/mission/webb/",
      },
    ],
    encyclopediaHref: "/exoplanetas/trappist-1-e",
  },
  {
    id: "kepler-186-f",
    sector: "exoplanetas",
    namePt: "Kepler-186 f",
    classificationLabel: "Super-Terra na zona habitável",
    distanceLabel: "582 anos-luz",
    summary:
      "Primeiro exoplaneta validado com tamanho próximo ao da Terra encontrado na zona habitável de outra estrela.",
    canLandOnSurface: true,
    gravityRatio: 1.18,
    spacePos: [76, 10, 68],
    visualRadius: 2.45,
    hostStarColorHex: "#FF926B",
    bodyColorHex: "#D97757",
    bodySecondaryHex: "#4ADE80",
    surfaceTheme: {
      skyHex: "#2C1628",
      horizonHex: "#E07A5F",
      groundHex: "#A95B48",
      craterHex: "#6B2D26",
      rockHex: "#F4B89B",
      accentHex: "#4ADE80",
    },
    keyMetrics: [
      { label: "Distância", value: "582 anos-luz" },
      { label: "Raio", value: "1,17 R⊕" },
      { label: "Período orbital", value: "129,9 dias" },
      { label: "Descoberta", value: "2014 (Kepler)" },
    ],
    facts: [
      {
        text: "Recebe cerca de um terço da energia luminosa que a Terra recebe do Sol, próximo à borda externa da zona habitável.",
        sourceName: "NASA Kepler-186 f",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/kepler-186-f/",
      },
      {
        text: "Como sua estrela é uma anã M mais avermelhada, plantas hipotéticas poderiam evoluir pigmentos em tons alaranjados ou avermelhados.",
        sourceName: "NASA Exoplanet Exploration",
        sourceUrl: "https://science.nasa.gov/exoplanets/",
      },
    ],
    encyclopediaHref: "/exoplanetas",
  },
  {
    id: "55-cancri-e",
    sector: "exoplanetas",
    namePt: "55 Cancri e",
    classificationLabel: "Super-Terra de lava ultraquente",
    distanceLabel: "41 anos-luz",
    summary:
      "Mundo extremo que completa uma órbita em menos de 18 horas, com hemisfério diurno coberto por oceanos de rocha fundida.",
    canLandOnSurface: true,
    gravityRatio: 2.15,
    spacePos: [-86, 5, 58],
    visualRadius: 2.65,
    hostStarColorHex: "#FFF3B0",
    bodyColorHex: "#FF5E2B",
    bodySecondaryHex: "#291829",
    surfaceTheme: {
      skyHex: "#210B14",
      horizonHex: "#FF5E2B",
      groundHex: "#312433",
      craterHex: "#FF6B3D",
      rockHex: "#57415C",
      accentHex: "#FFD43B",
      hasLava: true,
    },
    keyMetrics: [
      { label: "Distância", value: "41 anos-luz" },
      { label: "Período orbital", value: "0,74 dia (17,7 h)" },
      { label: "Raio", value: "1,88 R⊕" },
      { label: "Temp. estimada", value: "~2.000 °C" },
    ],
    facts: [
      {
        text: "Observações do telescópio James Webb em 2024 sugeriram evidências de uma atmosfera rica em gases vulcânicos sobre o oceano de magma.",
        sourceName: "NASA Webb 55 Cancri e",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/55-cancri-e/",
      },
      {
        text: "Fica cerca de 65 vezes mais perto de sua estrela do que a Terra está do Sol.",
        sourceName: "NASA Exoplanet Archive",
        sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
      },
    ],
    encyclopediaHref: "/exoplanetas",
  },
  {
    id: "hd-189733-b",
    sector: "exoplanetas",
    namePt: "HD 189733 b",
    classificationLabel: "Júpiter Quente · Azul-cobalto",
    distanceLabel: "64,5 anos-luz",
    summary:
      "Gigante gasoso azul-intenso com ventos supersônicos de até 8.700 km/h carregando partículas de silicato derretido.",
    canLandOnSurface: true,
    gravityRatio: 2.2,
    spacePos: [-94, -6, -34],
    visualRadius: 3.4,
    hostStarColorHex: "#FFB830",
    bodyColorHex: "#2563EB",
    bodySecondaryHex: "#7DD3FC",
    surfaceTheme: {
      skyHex: "#0A1B4D",
      horizonHex: "#38BDF8",
      groundHex: "#1E40AF",
      craterHex: "#172554",
      rockHex: "#7DD3FC",
      accentHex: "#FFFDF5",
      isGasDeck: true,
      hasIceCrystals: true,
    },
    keyMetrics: [
      { label: "Distância", value: "64,5 anos-luz" },
      { label: "Período orbital", value: "2,22 dias" },
      { label: "Raio", value: "12,5 R⊕ (1,12 RJ)" },
      { label: "Ventos estimados", value: "~8.700 km/h" },
    ],
    facts: [
      {
        text: "Sua cor azul intensa, medida pelo Hubble, não vem de oceanos, mas da dispersão de luz por nuvens de silicatos em alta temperatura.",
        sourceName: "NASA HD 189733 b",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/hd-189733-b/",
      },
      {
        text: "É um dos exoplanetas mais estudados em espectroscopia de transmissão por estar relativamente próximo da Terra.",
        sourceName: "NASA Exoplanet Archive",
        sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
      },
    ],
    encyclopediaHref: "/exoplanetas",
  },
];

export const GALAXY_DESTINATIONS: readonly CosmicDestinationSpec[] = [
  {
    id: "andromeda-m31",
    sector: "galaxias",
    namePt: "Galáxia de Andrômeda (M31)",
    classificationLabel: "Galáxia Espiral Gigante · Grupo Local",
    distanceLabel: "2,54 milhões de anos-luz",
    summary:
      "A maior galáxia espiral do Grupo Local, abrigando cerca de 1 trilhão de estrelas e visível a olho nu em céus escuros.",
    canLandOnSurface: false,
    gravityRatio: 1.0,
    spacePos: [0, 18, -168],
    visualRadius: 16,
    bodyColorHex: "#C084FC",
    bodySecondaryHex: "#FFB830",
    surfaceTheme: {
      skyHex: "#120D33",
      horizonHex: "#A855F7",
      groundHex: "#1E1B4B",
      craterHex: "#312E81",
      rockHex: "#C084FC",
      accentHex: "#FFB830",
    },
    keyMetrics: [
      { label: "Distância", value: "2,54 milhões al" },
      { label: "Diâmetro", value: "~152.000 anos-luz" },
      { label: "Estrelas estimadas", value: "~1 trilhão" },
      { label: "Constelação", value: "Andrômeda" },
    ],
    facts: [
      {
        text: "Andrômeda e a Via Láctea se aproximam a ~110 km/s e devem iniciar uma fusão galáctica daqui a ~4,5 bilhões de anos.",
        sourceName: "NASA Science — Andromeda",
        sourceUrl:
          "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/",
      },
      {
        text: "A luz que observamos hoje de Andrômeda saiu de lá há 2,5 milhões de anos, antes do surgimento da espécie humana moderna.",
        sourceName: "ESA / Hubble",
        sourceUrl: "https://esahubble.org/",
      },
    ],
    encyclopediaHref: "/universo/galaxias/andromeda",
  },
  {
    id: "sombreiro-m104",
    sector: "galaxias",
    namePt: "Galáxia do Sombreiro (M104)",
    classificationLabel: "Galáxia Espiral · Faixa de poeira proeminente",
    distanceLabel: "29,3 milhões de anos-luz",
    summary:
      "Famosa pelo núcleo central brilhante e pelo denso anel de poeira escura visto quase de perfil, lembrando um chapéu mexicano.",
    canLandOnSurface: false,
    gravityRatio: 1.0,
    spacePos: [152, 12, -88],
    visualRadius: 14,
    bodyColorHex: "#FFB830",
    bodySecondaryHex: "#7DD3FC",
    surfaceTheme: {
      skyHex: "#14102B",
      horizonHex: "#FFB830",
      groundHex: "#1E1B4B",
      craterHex: "#312E81",
      rockHex: "#FFB830",
      accentHex: "#7DD3FC",
    },
    keyMetrics: [
      { label: "Distância", value: "29,3 milhões al" },
      { label: "Diâmetro", value: "~50.000 anos-luz" },
      { label: "Aglomerados globulares", value: "~2.000" },
      { label: "Constelação", value: "Virgem" },
    ],
    facts: [
      {
        text: "Seu halo contém quase 2.000 aglomerados globulares — cerca de 10 vezes mais do que a Via Láctea.",
        sourceName: "NASA Hubble Messier 104",
        sourceUrl:
          "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/",
      },
      {
        text: "Em seu núcleo reside um buraco negro supermassivo estimado em cerca de 1 bilhão de massas solares.",
        sourceName: "NASA Webb / Hubble",
        sourceUrl: "https://science.nasa.gov/mission/webb/",
      },
    ],
    encyclopediaHref: "/universo/galaxias/galaxia-do-sombreiro",
  },
  {
    id: "redemoinho-m51",
    sector: "galaxias",
    namePt: "Galáxia do Redemoinho (M51)",
    classificationLabel: "Galáxia Espiral Clássica em Interação",
    distanceLabel: "23,5 milhões de anos-luz",
    summary:
      "Braços espirais perfeitamente desenhados pela interação gravitacional com sua galáxia companheira NGC 5195.",
    canLandOnSurface: false,
    gravityRatio: 1.0,
    spacePos: [-156, 14, -76],
    visualRadius: 14,
    bodyColorHex: "#38BDF8",
    bodySecondaryHex: "#FF7A4D",
    surfaceTheme: {
      skyHex: "#101436",
      horizonHex: "#38BDF8",
      groundHex: "#1E1B4B",
      craterHex: "#312E81",
      rockHex: "#38BDF8",
      accentHex: "#FF7A4D",
    },
    keyMetrics: [
      { label: "Distância", value: "23,5 milhões al" },
      { label: "Diâmetro", value: "~76.000 anos-luz" },
      { label: "Tipo", value: "Espiral grand-design" },
      { label: "Constelação", value: "Cães de Caça" },
    ],
    facts: [
      {
        text: "Foi a primeira galáxia em que astrônomos identificaram estrutura espiral, observada por Lord Rosse em 1845.",
        sourceName: "NASA Hubble Messier 51",
        sourceUrl:
          "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/",
      },
      {
        text: "Seus braços espirais atuam como fábricas de estrelas comprimindo nuvens de gás hidrogênio.",
        sourceName: "NASA Science",
        sourceUrl: "https://science.nasa.gov/universe/galaxies/",
      },
    ],
    encyclopediaHref: "/universo/galaxias/galaxia-do-redemoinho",
  },
  {
    id: "nuvem-magalhaes",
    sector: "galaxias",
    namePt: "Grande Nuvem de Magalhães",
    classificationLabel: "Galáxia Satélite da Via Láctea",
    distanceLabel: "163 mil anos-luz",
    summary:
      "Galáxia anã vizinha brilhante no céu do hemisfério sul, lar da gigantesca Nebulosa da Tarântula (berçário estelar).",
    canLandOnSurface: false,
    gravityRatio: 1.0,
    spacePos: [128, -10, 118],
    visualRadius: 12,
    bodyColorHex: "#7DD3FC",
    bodySecondaryHex: "#F472B6",
    surfaceTheme: {
      skyHex: "#131033",
      horizonHex: "#F472B6",
      groundHex: "#1E1B4B",
      craterHex: "#312E81",
      rockHex: "#7DD3FC",
      accentHex: "#F472B6",
    },
    keyMetrics: [
      { label: "Distância", value: "163.000 anos-luz" },
      { label: "Diâmetro", value: "~32.200 anos-luz" },
      { label: "Berçário famoso", value: "Nebulosa da Tarântula" },
      { label: "Visibilidade", value: "Hemisfério Sul" },
    ],
    facts: [
      {
        text: "Em 1987, abrigou a SN 1987A, a supernova mais próxima observada desde a invenção do telescópio.",
        sourceName: "NASA Science — LMC",
        sourceUrl: "https://science.nasa.gov/universe/galaxies/",
      },
      {
        text: "É facilmente visível a olho nu no Brasil em locais afastados da poluição luminosa urbana.",
        sourceName: "ESO",
        sourceUrl: "https://www.eso.org/",
      },
    ],
    encyclopediaHref: "/universo/galaxias/grande-nuvem-de-magalhaes",
  },
  {
    id: "sagitario-a",
    sector: "galaxias",
    namePt: "Sagitário A* (Centro Galáctico)",
    classificationLabel: "Buraco Negro Supermassivo · Via Láctea",
    distanceLabel: "26.670 anos-luz",
    summary:
      "O coração gravitacional da nossa galáxia: um buraco negro supermassivo de 4,3 milhões de massas solares cercado por estrelas velozes.",
    canLandOnSurface: false,
    gravityRatio: 1.0,
    spacePos: [-126, 8, 128],
    visualRadius: 12,
    bodyColorHex: "#FF7A4D",
    bodySecondaryHex: "#FFB830",
    surfaceTheme: {
      skyHex: "#080514",
      horizonHex: "#FF7A4D",
      groundHex: "#14102B",
      craterHex: "#09071A",
      rockHex: "#FFB830",
      accentHex: "#A78BFA",
    },
    keyMetrics: [
      { label: "Distância", value: "26.670 anos-luz" },
      { label: "Massa", value: "4,3 milhões M☉" },
      { label: "Horizonte de eventos", value: "~24 milhões km" },
      { label: "Primeira imagem", value: "2022 (EHT)" },
    ],
    facts: [
      {
        text: "Astrônomos comprovaram sua existência rastreando por décadas a órbita da estrela S2, que passa a 7.650 km/s perto dele (Prêmio Nobel de Física 2020).",
        sourceName: "NASA — Sagittarius A*",
        sourceUrl: "https://science.nasa.gov/universe/black-holes/",
      },
      {
        text: "Apesar de gigantesco, Sagitário A* está muito distante de nós e não representa nenhum perigo para a Terra.",
        sourceName: "Event Horizon Telescope / NASA",
        sourceUrl: "https://science.nasa.gov/universe/black-holes/",
      },
    ],
    encyclopediaHref: "/universo/galaxias/via-lactea",
  },
];

export const ALL_COSMIC_DESTINATIONS: readonly CosmicDestinationSpec[] = [
  ...SOLAR_DESTINATIONS,
  ...EXOPLANET_DESTINATIONS,
  ...GALAXY_DESTINATIONS,
];

export const SECTOR_JUMP_POINTS: Record<
  CosmicSectorId,
  { pos: [number, number, number]; yaw: number; label: string; badge: string }
> = {
  "sistema-solar": {
    pos: [0, 7, 36],
    yaw: 0,
    label: "Sistema Solar",
    badge: "9 corpos",
  },
  exoplanetas: {
    pos: [74, 8, -14],
    yaw: -0.65,
    label: "Exoplanetas",
    badge: "5 mundos",
  },
  galaxias: {
    pos: [0, 22, -112],
    yaw: 0,
    label: "Outras Galáxias",
    badge: "5 destinos",
  },
};

export function getCosmicDestinationById(
  id: string
): CosmicDestinationSpec | undefined {
  return ALL_COSMIC_DESTINATIONS.find((d) => d.id === id);
}
