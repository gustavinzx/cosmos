import type { COSMOS_COLORS } from "../design/tokens.ts";
import type { S3MinigameId } from "../study/minigame-contract.ts";
import type { UniverseScaleBandId } from "./map-2d-viewport.ts";

export interface UniverseMapNodeMedia {
  url: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
  isIllustration: boolean;
}

export interface UniverseMapNodeFact {
  text: string;
  sourceName: string;
  sourceUrl: string;
}

export interface UniverseMapNode {
  id: string;
  namePt: string;
  subtitle: string;
  band: UniverseScaleBandId;
  category:
    | "estrela"
    | "planeta"
    | "lua"
    | "regiao"
    | "missao"
    | "exoplaneta"
    | "nebulosa"
    | "aglomerado"
    | "galaxia"
    | "cosmologia";
  distanceLy: number;
  /** Coordenadas 2D locais da faixa semântica em torno de (0, 0) */
  x: number;
  y: number;
  radiusPx: number;
  colorToken: keyof typeof COSMOS_COLORS;
  isIllustration: boolean;
  illustrationNote?: string;
  summary: string;
  facts: readonly UniverseMapNodeFact[];
  detailHref: string;
  recommendedMinigameId: S3MinigameId;
  media?: UniverseMapNodeMedia;
  noExtragalacticPlanetsNote?: string;
  isDynamicCatalogNode?: boolean;
}

export const MAP_VISITED_STORAGE_KEY = "cosmos:map-visited-v1";
export const MAP_VISITED_EVENT = "cosmos:map-visited-updated";

const NO_EXTRAGALACTIC_PLANETS =
  "Sem exoplanetas confirmados fora da Via Láctea. Todos os exoplanetas catalogados atualmente estão na nossa própria galáxia.";

/**
 * Curadoria verificada de marcadores nas 7 faixas de escala do Mapa Galáctico 2D.
 * URLs astronômicas reais reutilizam apenas o acervo já verificado de
 * `images-assets.nasa.gov` (domínio público NASA/ESA/JWST/Hubble).
 */
export const UNIVERSE_MAP_NODES: readonly UniverseMapNode[] = [
  // ---------- 1. SISTEMA SOLAR ----------
  {
    id: "sol",
    namePt: "Sol",
    subtitle: "Estrela anã amarela (G2V)",
    band: "sistema-solar",
    category: "estrela",
    distanceLy: 0.00001581,
    x: 0,
    y: 0,
    radiusPx: 20,
    colorToken: "sunGold",
    isIllustration: true,
    illustrationNote: "Escala ilustrativa do Sistema Solar.",
    summary:
      "Nossa estrela concentra cerca de 99,86% da massa de todo o Sistema Solar e fornece energia por fusão nuclear.",
    facts: [
      {
        text: "A luz do Sol leva cerca de 8 minutos e 20 segundos para alcançar a Terra (1 UA ≈ 149,6 milhões de km).",
        sourceName: "NASA Science — Sun",
        sourceUrl: "https://science.nasa.gov/sun/",
      },
    ],
    detailHref: "/universo/sol",
    recommendedMinigameId: "qual-e-maior",
  },
  {
    id: "mercurio",
    namePt: "Mercúrio",
    subtitle: "0,39 UA · Rochoso",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.00000617,
    x: 56,
    y: -18,
    radiusPx: 6,
    colorToken: "textMuted",
    isIllustration: true,
    illustrationNote: "Órbita e tamanho comprimidos para visualização.",
    summary:
      "Menor planeta do Sistema Solar e mais próximo do Sol, com variações térmicas extremas entre dia e noite.",
    facts: [
      {
        text: "Mercúrio completa uma volta em torno do Sol em cerca de 88 dias terrestres.",
        sourceName: "NASA NSSDC — Mercury",
        sourceUrl:
          "https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html",
      },
    ],
    detailHref: "/universo/mercurio",
    recommendedMinigameId: "ordenar-planetas",
  },
  {
    id: "venus",
    namePt: "Vênus",
    subtitle: "0,72 UA · Efeito estufa",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.0000114,
    x: -78,
    y: 44,
    radiusPx: 8,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Mais quente que Mercúrio devido à densa atmosfera de CO₂, gira em rotação retrógrada.",
    facts: [
      {
        text: "A temperatura média na superfície de Vênus é de aproximadamente 464 °C.",
        sourceName: "NASA NSSDC — Venus",
        sourceUrl:
          "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html",
      },
    ],
    detailHref: "/universo/venus",
    recommendedMinigameId: "ordenar-planetas",
  },
  {
    id: "terra",
    namePt: "Terra",
    subtitle: "1,00 UA · Nosso planeta",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0,
    x: 112,
    y: 52,
    radiusPx: 9,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Único mundo conhecido com oceanos líquidos estáveis na superfície e biosfera confirmada.",
    facts: [
      {
        text: "A distância média entre a Terra e o Sol define 1 unidade astronômica (1 UA ≈ 149.597.870 km).",
        sourceName: "NASA Science — Earth",
        sourceUrl: "https://science.nasa.gov/earth/",
      },
    ],
    detailHref: "/universo/terra",
    recommendedMinigameId: "satelite-orbita",
  },
  {
    id: "lua",
    namePt: "Lua",
    subtitle: "Satélite natural · 384.400 km",
    band: "sistema-solar",
    category: "lua",
    distanceLy: 0.0000000406,
    x: 152,
    y: 22,
    radiusPx: 4.5,
    colorToken: "cream",
    isIllustration: true,
    summary:
      "Nosso único satélite natural, com gravidade cerca de 1/6 da terrestre (1,62 m/s²).",
    facts: [
      {
        text: "A luz refletida pela Lua leva aproximadamente 1,28 segundo para chegar à Terra.",
        sourceName: "NASA Science — Moon",
        sourceUrl: "https://science.nasa.gov/moon/",
      },
    ],
    detailHref: "/universo/lua",
    recommendedMinigameId: "pouso-lunar",
  },
  {
    id: "marte",
    namePt: "Marte",
    subtitle: "1,52 UA · Planeta vermelho",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.000024,
    x: -146,
    y: -52,
    radiusPx: 7.5,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Planeta rochoso frio que abriga Olympus Mons, o maior vulcão conhecido do Sistema Solar.",
    facts: [
      {
        text: "A atmosfera marciana é fina, composta em ~95% por dióxido de carbono.",
        sourceName: "NASA Science — Mars",
        sourceUrl: "https://science.nasa.gov/mars/",
      },
    ],
    detailHref: "/universo/marte",
    recommendedMinigameId: "radar-asteroides",
  },
  {
    id: "jupiter",
    namePt: "Júpiter",
    subtitle: "5,20 UA · Gigante gasoso",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.0000822,
    x: 184,
    y: -86,
    radiusPx: 14,
    colorToken: "cream",
    isIllustration: true,
    summary:
      "Maior planeta do Sistema Solar, sem superfície sólida, famoso pela Grande Mancha Vermelha.",
    facts: [
      {
        text: "Um dia em Júpiter dura cerca de 9 horas e 56 minutos — a rotação mais rápida entre os planetas.",
        sourceName: "NASA Science — Jupiter",
        sourceUrl: "https://science.nasa.gov/jupiter/",
      },
    ],
    detailHref: "/universo/jupiter",
    recommendedMinigameId: "qual-e-maior",
  },
  {
    id: "saturno",
    namePt: "Saturno",
    subtitle: "9,58 UA · Anéis de gelo",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.000151,
    x: -222,
    y: 96,
    radiusPx: 12,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Gigante gasoso com o sistema de anéis mais extenso e brilhante do Sistema Solar.",
    facts: [
      {
        text: "A densidade média de Saturno (0,687 g/cm³) é menor que a da água líquida.",
        sourceName: "NASA NSSDC — Saturn",
        sourceUrl:
          "https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html",
      },
    ],
    detailHref: "/universo/saturno",
    recommendedMinigameId: "ordenar-planetas",
  },
  {
    id: "urano",
    namePt: "Urano",
    subtitle: "19,2 UA · Gigante de gelo",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.000304,
    x: 262,
    y: 112,
    radiusPx: 9.5,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Gira quase deitado sobre o plano orbital, com inclinação axial de cerca de 97,8°.",
    facts: [
      {
        text: "Sua coloração azul-esverdeada vem do gás metano na alta atmosfera, que absorve luz vermelha.",
        sourceName: "NASA Science — Uranus",
        sourceUrl: "https://science.nasa.gov/uranus/",
      },
    ],
    detailHref: "/universo/urano",
    recommendedMinigameId: "ordenar-planetas",
  },
  {
    id: "netuno",
    namePt: "Netuno",
    subtitle: "30,1 UA · Ventos supersônicos",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.000476,
    x: -292,
    y: -120,
    radiusPx: 9.5,
    colorToken: "lineStrong",
    isIllustration: true,
    summary:
      "Planeta mais distante conhecido do Sol, com os ventos mais velozes já medidos no Sistema Solar.",
    facts: [
      {
        text: "Netuno leva cerca de 164,8 anos terrestres para completar uma órbita ao redor do Sol.",
        sourceName: "NASA Science — Neptune",
        sourceUrl: "https://science.nasa.gov/neptune/",
      },
    ],
    detailHref: "/universo/netuno",
    recommendedMinigameId: "ordenar-planetas",
  },
  {
    id: "plutao",
    namePt: "Plutão",
    subtitle: "39,5 UA · Planeta anão",
    band: "sistema-solar",
    category: "planeta",
    distanceLy: 0.000624,
    x: 326,
    y: -38,
    radiusPx: 5.5,
    colorToken: "textMuted",
    isIllustration: true,
    summary:
      "Planeta anão do Cinturão de Kuiper, fotografado de perto pela sonda New Horizons em 2015.",
    facts: [
      {
        text: "A planície em forma de coração (Sputnik Planitia) é composta principalmente por gelo de nitrogênio.",
        sourceName: "NASA New Horizons",
        sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
      },
    ],
    detailHref: "/universo/plutao",
    recommendedMinigameId: "linha-do-tempo",
  },
  {
    id: "cinturao-kuiper",
    namePt: "Cinturão de Kuiper",
    subtitle: "30 – 50 UA · Corpos gelados",
    band: "sistema-solar",
    category: "regiao",
    distanceLy: 0.00079,
    x: -338,
    y: 28,
    radiusPx: 8,
    colorToken: "lineStrong",
    isIllustration: true,
    illustrationNote:
      "Ilustração esquemática de região povoada por milhões de corpos gelados.",
    summary:
      "Anel de pequenos corpos gelados além da órbita de Netuno, remanescentes da formação do Sistema Solar.",
    facts: [
      {
        text: "Abriga planetas anões como Plutão, Éris, Haumea e Makemake.",
        sourceName: "NASA Science — Kuiper Belt",
        sourceUrl: "https://science.nasa.gov/solar-system/kuiper-belt/",
      },
    ],
    detailHref: "/universo/cinturao-de-kuiper",
    recommendedMinigameId: "radar-asteroides",
  },

  // ---------- 2. HELIOPAUSA & NUVEM DE OORT ----------
  {
    id: "heliopausa-voyager-1",
    namePt: "Voyager 1 · Espaço Interestelar",
    subtitle: "~122 UA (heliopausa) / >160 UA atual",
    band: "heliopausa-oort",
    category: "missao",
    distanceLy: 0.0026,
    x: -118,
    y: -64,
    radiusPx: 9,
    colorToken: "sunGold",
    isIllustration: true,
    illustrationNote:
      "Posição esquemática além da heliopausa (cruzada em agosto de 2012).",
    summary:
      "Sonda humana mais distante da Terra, transmitindo dados do espaço interestelar via Deep Space Network.",
    facts: [
      {
        text: "A famosa foto 'Pálido Ponto Azul' foi tirada a cerca de 40 UA (~6 bilhões de km) em 1990 — antes de cruzar a heliopausa a ~122 UA em 2012.",
        sourceName: "NASA/JPL Voyager",
        sourceUrl: "https://science.nasa.gov/mission/voyager/",
      },
    ],
    detailHref: "/universo/missoes",
    recommendedMinigameId: "linha-do-tempo",
  },
  {
    id: "voyager-2",
    namePt: "Voyager 2",
    subtitle: "Heliopausa cruzada em 2018",
    band: "heliopausa-oort",
    category: "missao",
    distanceLy: 0.0022,
    x: 112,
    y: 78,
    radiusPx: 8,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Única sonda que visitou todos os quatro planetas gigantes (Júpiter, Saturno, Urano e Netuno).",
    facts: [
      {
        text: "Em novembro de 2018, a Voyager 2 cruzou a heliopausa a cerca de 119 UA do Sol.",
        sourceName: "NASA/JPL Voyager 2",
        sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
      },
    ],
    detailHref: "/universo/missoes",
    recommendedMinigameId: "linha-do-tempo",
  },
  {
    id: "nuvem-de-oort",
    namePt: "Nuvem de Oort",
    subtitle: "~0,03 a 1,6 al · Casca hipotética",
    band: "heliopausa-oort",
    category: "regiao",
    distanceLy: 0.8,
    x: 0,
    y: 0,
    radiusPx: 14,
    colorToken: "lineStrong",
    isIllustration: true,
    illustrationNote:
      "Ilustração esquemática: a Nuvem de Oort nunca foi fotografada diretamente.",
    summary:
      "Enorme nuvem esférica teórica de trilhões de corpos gelados que cercaria o Sistema Solar e originaria cometas de longo período.",
    facts: [
      {
        text: "Astrônomos inferem sua existência pelas trajetórias muito alongadas de cometas que chegam de todas as direções do céu.",
        sourceName: "NASA Science — Oort Cloud",
        sourceUrl: "https://science.nasa.gov/solar-system/oort-cloud/",
      },
    ],
    detailHref: "/universo/nuvem-de-oort",
    recommendedMinigameId: "fato-ou-fake",
  },

  // ---------- 3. ESTRELAS PRÓXIMAS ----------
  {
    id: "proxima-centauri",
    namePt: "Proxima Centauri",
    subtitle: "4,24 al · Anã vermelha (Proxima b)",
    band: "estrelas-proximas",
    category: "exoplaneta",
    distanceLy: 4.24,
    x: -74,
    y: 34,
    radiusPx: 9,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "A estrela mais próxima do Sol, hospedeira do exoplaneta confirmado Proxima Centauri b.",
    facts: [
      {
        text: "Proxima Centauri faz parte do sistema triplo Alpha Centauri, visível no céu do hemisfério sul.",
        sourceName: "NASA Exoplanet Catalog",
        sourceUrl:
          "https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/",
      },
    ],
    detailHref: "/exoplanetas",
    recommendedMinigameId: "ligar-constelacoes",
  },
  {
    id: "alpha-centauri",
    namePt: "Alpha Centauri A/B",
    subtitle: "4,37 al · Sistema binário",
    band: "estrelas-proximas",
    category: "estrela",
    distanceLy: 4.37,
    x: -110,
    y: 12,
    radiusPx: 10,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Par de estrelas semelhantes ao Sol que forma um dos pontos mais brilhantes da constelação do Centauro.",
    facts: [
      {
        text: "A luz emitida por Alpha Centauri leva cerca de 4 anos e 4 meses para chegar até nós.",
        sourceName: "NASA Science",
        sourceUrl: "https://science.nasa.gov/",
      },
    ],
    detailHref: "/universo/vizinhanca",
    recommendedMinigameId: "ligar-constelacoes",
  },
  {
    id: "estrela-de-barnard",
    namePt: "Estrela de Barnard",
    subtitle: "5,96 al · Movimento próprio recorde",
    band: "estrelas-proximas",
    category: "estrela",
    distanceLy: 5.96,
    x: 68,
    y: -48,
    radiusPx: 7.5,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Anã vermelha antiga na constelação de Ofiúco, famosa pelo maior movimento aparente no céu terrestre.",
    facts: [
      {
        text: "É o segundo sistema estelar mais próximo do Sistema Solar depois de Alpha/Proxima Centauri.",
        sourceName: "NASA Exoplanet Archive",
        sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
      },
    ],
    detailHref: "/universo/vizinhanca",
    recommendedMinigameId: "memoria-cosmica",
  },
  {
    id: "sirius",
    namePt: "Sirius (Cão Maior)",
    subtitle: "8,6 al · Estrela mais brilhante da noite",
    band: "estrelas-proximas",
    category: "estrela",
    distanceLy: 8.6,
    x: 132,
    y: 66,
    radiusPx: 12,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Sistema binário brilhante liderado por Sirius A (classe A1V) acompanhada pela anã branca Sirius B.",
    facts: [
      {
        text: "Sirius é cerca de duas vezes mais massiva que o Sol e aproximadamente 25 vezes mais luminosa.",
        sourceName: "NASA Science",
        sourceUrl: "https://science.nasa.gov/",
      },
    ],
    detailHref: "/universo/vizinhanca",
    recommendedMinigameId: "ligar-constelacoes",
  },
  {
    id: "epsilon-eridani",
    namePt: "Epsilon Eridani",
    subtitle: "10,5 al · Estrela jovem com disco de poeira",
    band: "estrelas-proximas",
    category: "estrela",
    distanceLy: 10.5,
    x: -178,
    y: -92,
    radiusPx: 8.5,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Estrela jovem semelhante ao Sol em sua juventude, cercada por cinturões de detritos gelados.",
    facts: [
      {
        text: "Por estar próxima e ser jovem, ajuda astrônomos a estudar como sistemas planetários evoluem.",
        sourceName: "NASA Science — Spitzer",
        sourceUrl: "https://science.nasa.gov/",
      },
    ],
    detailHref: "/universo/vizinhanca",
    recommendedMinigameId: "memoria-cosmica",
  },
  {
    id: "trappist-1",
    namePt: "TRAPPIST-1",
    subtitle: "40,7 al · 7 planetas rochosos",
    band: "estrelas-proximas",
    category: "exoplaneta",
    distanceLy: 40.7,
    x: 196,
    y: -102,
    radiusPx: 11,
    colorToken: "success",
    isIllustration: true,
    summary:
      "Anã ultrafria cercada por sete planetas do tamanho da Terra, alvo prioritário do telescópio James Webb.",
    facts: [
      {
        text: "Os planetas d, e e f ficam na região temperada onde água líquida poderia existir se houver atmosfera adequada.",
        sourceName: "NASA TRAPPIST-1",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/trappist-1-e/",
      },
    ],
    detailHref: "/exoplanetas/trappist-1-e",
    recommendedMinigameId: "qual-e-maior",
  },
  {
    id: "55-cancri",
    namePt: "55 Cancri",
    subtitle: "41 al · Hospedeira de 55 Cancri e",
    band: "estrelas-proximas",
    category: "exoplaneta",
    distanceLy: 41,
    x: -232,
    y: 88,
    radiusPx: 9,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Sistema binário onde orbita a super-Terra ultraquente 55 Cancri e em menos de 18 horas.",
    facts: [
      {
        text: "Observações do JWST em 2024 apontaram sinais de uma possível atmosfera vulcânica sobre magma.",
        sourceName: "NASA Webb 55 Cancri e",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/55-cancri-e/",
      },
    ],
    detailHref: "/exoplanetas",
    recommendedMinigameId: "memoria-cosmica",
  },
  {
    id: "hd-189733",
    namePt: "HD 189733",
    subtitle: "64,5 al · Júpiter quente azul",
    band: "estrelas-proximas",
    category: "exoplaneta",
    distanceLy: 64.5,
    x: 248,
    y: 112,
    radiusPx: 8.5,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Estrela que abriga o gigante gasoso HD 189733 b, famoso pelos ventos supersônicos com partículas de silicato.",
    facts: [
      {
        text: "A cor azul profunda de HD 189733 b vem do espalhamento de luz em nuvens de silicato, não de oceanos.",
        sourceName: "NASA HD 189733 b",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/hd-189733-b/",
      },
    ],
    detailHref: "/exoplanetas",
    recommendedMinigameId: "fato-ou-fake",
  },
  {
    id: "kepler-186",
    namePt: "Kepler-186",
    subtitle: "582 al · Kepler-186 f",
    band: "estrelas-proximas",
    category: "exoplaneta",
    distanceLy: 582,
    x: -286,
    y: -26,
    radiusPx: 8.5,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Estrela anã M com o primeiro exoplaneta de tamanho próximo à Terra validado na zona habitável (2014).",
    facts: [
      {
        text: "Descoberto pelo telescópio espacial Kepler por meio do método de trânsito.",
        sourceName: "NASA Kepler-186 f",
        sourceUrl: "https://science.nasa.gov/exoplanet-catalog/kepler-186-f/",
      },
    ],
    detailHref: "/exoplanetas",
    recommendedMinigameId: "memoria-cosmica",
  },

  // ---------- 4. VIA LÁCTEA (ESQUEMA) ----------
  {
    id: "sagitario-a",
    namePt: "Sagitário A* (Centro Galáctico)",
    subtitle: "~26.670 al · Buraco negro supermassivo",
    band: "via-lactea",
    category: "aglomerado",
    distanceLy: 26_670,
    x: 0,
    y: 0,
    radiusPx: 14,
    colorToken: "sunGold",
    isIllustration: true,
    illustrationNote:
      "Esquema dos braços da Via Láctea (não existe fotografia externa da nossa galáxia).",
    summary:
      "Centro gravitacional da Via Láctea, abrigando um buraco negro supermassivo de ~4 milhões de massas solares.",
    facts: [
      {
        text: "Em 2022, o consórcio Event Horizon Telescope divulgou a primeira imagem direta em rádio da sombra de Sagitário A*.",
        sourceName: "NASA / EHT",
        sourceUrl: "https://eventhorizontelescope.org/",
      },
    ],
    detailHref: "/universo/galaxias/via-lactea",
    recommendedMinigameId: "classificar-galaxia",
    media: {
      url: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
      alt: "Conceito artístico oficial da NASA/JPL-Caltech ilustrando os braços espirais da Via Láctea",
      credit: "NASA/JPL-Caltech (R. Hurt)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA19341",
      isIllustration: true,
    },
  },
  {
    id: "braco-orion-sol",
    namePt: "Braço de Órion (Você está aqui · Sol)",
    subtitle: "~26 mil al do núcleo",
    band: "via-lactea",
    category: "regiao",
    distanceLy: 0,
    x: 92,
    y: 108,
    radiusPx: 9,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Localização do Sistema Solar na borda interna do Braço de Órion, em órbita galáctica de ~230 milhões de anos.",
    facts: [
      {
        text: "O Sol orbita o centro da Via Láctea a aproximadamente 828.000 km/h.",
        sourceName: "NASA Science — Milky Way",
        sourceUrl: "https://science.nasa.gov/universe/galaxies/",
      },
    ],
    detailHref: "/universo/galaxias/via-lactea",
    recommendedMinigameId: "qual-e-maior",
  },
  {
    id: "nebulosa-orion-m42",
    namePt: "Nebulosa de Órion (M42)",
    subtitle: "~1.344 al · Berçário estelar",
    band: "via-lactea",
    category: "nebulosa",
    distanceLy: 1_344,
    x: 118,
    y: 132,
    radiusPx: 8,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Região de formação estelar massiva mais próxima da Terra, visível a olho nu na espada de Órion.",
    facts: [
      {
        text: "Contém centenas de discos protoplanetários onde novos planetas podem estar se formando.",
        sourceName: "NASA Hubble / JWST",
        sourceUrl: "https://science.nasa.gov/mission/webb/",
      },
    ],
    detailHref: "/universo/enciclopedia/m42-orion",
    recommendedMinigameId: "ligar-constelacoes",
  },
  {
    id: "nebulosa-caranguejo-m1",
    namePt: "Nebulosa do Caranguejo (M1)",
    subtitle: "~6.500 al · Remanescente de supernova",
    band: "via-lactea",
    category: "nebulosa",
    distanceLy: 6_500,
    x: 184,
    y: 62,
    radiusPx: 7.5,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Nuvem em expansão resultante de uma explosão estelar registrada por astrônomos em 1054.",
    facts: [
      {
        text: "Em seu centro gira um pulsar que completa 30 rotações por segundo.",
        sourceName: "NASA Hubble Messier 1",
        sourceUrl: "https://science.nasa.gov/mission/hubble/",
      },
    ],
    detailHref: "/universo/enciclopedia/m1-caranguejo",
    recommendedMinigameId: "linha-do-tempo",
  },
  {
    id: "nebulosa-carina",
    namePt: "Nebulosa de Carina (NGC 3324)",
    subtitle: "~7.600 al · Foto real JWST",
    band: "via-lactea",
    category: "nebulosa",
    distanceLy: 7_600,
    x: -116,
    y: 126,
    radiusPx: 9.5,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Penhascos cósmicos de gás e poeira esculpidos por estrelas jovens e massivas, fotografados pelo James Webb.",
    facts: [
      {
        text: "A câmera NIRCam do JWST revelou estrelas recém-nascidas antes ocultas pela poeira densa.",
        sourceName: "NASA / ESA / CSA / STScI",
        sourceUrl: "https://images.nasa.gov/details/carina_nebula",
      },
    ],
    detailHref: "/universo/zoom",
    recommendedMinigameId: "memoria-cosmica",
    media: {
      url: "https://images-assets.nasa.gov/image/carina_nebula/carina_nebula~medium.jpg",
      alt: "Penhascos Cósmicos na Nebulosa de Carina capturados pelo James Webb",
      credit: "NASA, ESA, CSA, STScI",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/carina_nebula",
      isIllustration: false,
    },
  },
  {
    id: "omega-centauri",
    namePt: "Ômega Centauri",
    subtitle: "~17.000 al · Aglomerado globular",
    band: "via-lactea",
    category: "aglomerado",
    distanceLy: 17_000,
    x: -168,
    y: -94,
    radiusPx: 9,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Maior aglomerado globular da Via Láctea, reunindo milhões de estrelas antigas ligadas pela gravidade.",
    facts: [
      {
        text: "Acredita-se que seja o núcleo remanescente de uma pequena galáxia absorvida pela Via Láctea no passado.",
        sourceName: "NASA/ESA Hubble",
        sourceUrl: "https://science.nasa.gov/",
      },
    ],
    detailHref: "/universo/galaxias",
    recommendedMinigameId: "memoria-cosmica",
  },

  // ---------- 5. GRUPO LOCAL ----------
  {
    id: "via-lactea-node",
    namePt: "Via Láctea",
    subtitle: "Espiral barrada · ~105 mil al",
    band: "grupo-local",
    category: "galaxia",
    distanceLy: 0,
    x: -112,
    y: 44,
    radiusPx: 14,
    colorToken: "coldData",
    isIllustration: true,
    illustrationNote:
      "Conceito artístico oficial — não existe fotografia externa da Via Láctea.",
    summary:
      "Nossa galáxia natal, abrigando de 100 a 400 bilhões de estrelas e todos os exoplanetas confirmados.",
    facts: [
      {
        text: "A Via Láctea é a segunda maior galáxia do Grupo Local, atrás apenas de Andrômeda (M31).",
        sourceName: "NASA Science — Milky Way",
        sourceUrl: "https://science.nasa.gov/universe/galaxies/",
      },
    ],
    detailHref: "/universo/galaxias/via-lactea",
    recommendedMinigameId: "classificar-galaxia",
    media: {
      url: "https://images-assets.nasa.gov/image/PIA19341/PIA19341~medium.jpg",
      alt: "Conceito artístico oficial da Via Láctea",
      credit: "NASA/JPL-Caltech/UFRGS (R. Hurt)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA19341",
      isIllustration: true,
    },
  },
  {
    id: "grande-nuvem-de-magalhaes",
    namePt: "Grande Nuvem de Magalhães",
    subtitle: "~163 mil al · Anã irregular barrada",
    band: "grupo-local",
    category: "galaxia",
    distanceLy: 163_000,
    x: -210,
    y: 96,
    radiusPx: 8.5,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Maior galáxia satélite da Via Láctea, visível a olho nu no hemisfério sul.",
    facts: [
      {
        text: "Em 1987, sediou a supernova SN 1987A — a mais próxima observada desde a invenção do telescópio.",
        sourceName: "NASA/ESA Hubble",
        sourceUrl:
          "https://images.nasa.gov/details/GSFC_20171208_Archive_e001642",
      },
    ],
    detailHref: "/universo/galaxias/grande-nuvem-de-magalhaes",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001642/GSFC_20171208_Archive_e001642~small.jpg",
      alt: "Região de formação estelar na Grande Nuvem de Magalhães (Hubble)",
      credit: "NASA/ESA/Hubble (GSFC Archive)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl:
        "https://images.nasa.gov/details/GSFC_20171208_Archive_e001642",
      isIllustration: false,
    },
  },
  {
    id: "pequena-nuvem-de-magalhaes",
    namePt: "Pequena Nuvem de Magalhães",
    subtitle: "~200 mil al · Anã irregular",
    band: "grupo-local",
    category: "galaxia",
    distanceLy: 200_000,
    x: -18,
    y: 134,
    radiusPx: 7,
    colorToken: "cream",
    isIllustration: true,
    summary:
      "Galáxia anã onde Henrietta Swan Leavitt descobriu a relação período-luminosidade das Cefeidas.",
    facts: [
      {
        text: "Estrelas variáveis Cefeidas permitiram calibrar a primeira régua confiável de distâncias entre galáxias.",
        sourceName: "NASA/ESA Hubble",
        sourceUrl:
          "https://images.nasa.gov/details/GSFC_20171208_Archive_e002039",
      },
    ],
    detailHref: "/universo/galaxias/pequena-nuvem-de-magalhaes",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002039/GSFC_20171208_Archive_e002039~medium.jpg",
      alt: "Pequena Nuvem de Magalhães fotografada pelo Hubble",
      credit: "NASA/ESA/Hubble (GSFC Archive)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl:
        "https://images.nasa.gov/details/GSFC_20171208_Archive_e002039",
      isIllustration: false,
    },
  },
  {
    id: "andromeda",
    namePt: "Andrômeda (M31)",
    subtitle: "~2,54 M al · Espiral gigante",
    band: "grupo-local",
    category: "galaxia",
    distanceLy: 2_540_000,
    x: 132,
    y: -66,
    radiusPx: 17,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Maior galáxia do Grupo Local (~1 trilhão de estrelas) e objeto mais distante visível a olho nu.",
    facts: [
      {
        text: "A Via Láctea e Andrômeda aproximam-se gravitacionalmente e devem iniciar fusão em cerca de 4 a 5 bilhões de anos.",
        sourceName: "NASA/JPL — Messier 31",
        sourceUrl: "https://images.nasa.gov/details/PIA15416",
      },
    ],
    detailHref: "/universo/galaxias/andromeda",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/PIA15416/PIA15416~medium.jpg",
      alt: "Imagem astronômica da Galáxia de Andrômeda (M31)",
      credit: "NASA/JPL-Caltech",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA15416",
      isIllustration: false,
    },
  },
  {
    id: "triangulo",
    namePt: "Galáxia do Triângulo (M33)",
    subtitle: "~2,73 M al · Espiral sem barra",
    band: "grupo-local",
    category: "galaxia",
    distanceLy: 2_730_000,
    x: 230,
    y: 44,
    radiusPx: 11,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Terceira maior galáxia do Grupo Local, com taxa muito elevada de formação de estrelas.",
    facts: [
      {
        text: "Abriga a nebulosa gigante NGC 604, muito maior que a Nebulosa de Órion.",
        sourceName: "ESA/NASA/JPL-Caltech",
        sourceUrl: "https://images.nasa.gov/details/PIA25165",
      },
    ],
    detailHref: "/universo/galaxias/triangulo",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/PIA25165/PIA25165~medium.jpg",
      alt: "Imagem multiespectral da Galáxia do Triângulo (M33)",
      credit: "ESA/NASA/JPL-Caltech/GBT/VLA/IRAM/C. Clark (STScI)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA25165",
      isIllustration: false,
    },
  },

  // ---------- 6. GALÁXIAS FAMOSAS ----------
  {
    id: "m81",
    namePt: "M81 (Galáxia de Bode)",
    subtitle: "~12 M al · Espiral de grande desenho",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 12_000_000,
    x: -222,
    y: -86,
    radiusPx: 11,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Brilhante galáxia espiral na Ursa Maior com braços bem delineados pela interação com M82.",
    facts: [
      {
        text: "Seu buraco negro central tem cerca de 70 milhões de massas solares.",
        sourceName: "NASA/JPL-Caltech/ESA",
        sourceUrl: "https://images.nasa.gov/details/PIA09579",
      },
    ],
    detailHref: "/universo/galaxias/m81",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/PIA09579/PIA09579~medium.jpg",
      alt: "Imagem combinada de M81 (Hubble, Spitzer e GALEX)",
      credit: "NASA/JPL-Caltech/ESA/Harvard-Smithsonian CfA",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA09579",
      isIllustration: false,
    },
  },
  {
    id: "centaurus-a",
    namePt: "Centaurus A (NGC 5128)",
    subtitle: "~12,5 M al · Galáxia ativa peculiar",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 12_500_000,
    x: -102,
    y: 96,
    radiusPx: 11,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Radiogaláxia mais próxima da Terra, cortada por uma espessa faixa escura de poeira.",
    facts: [
      {
        text: "Lança jatos relativísticos a partir de um buraco negro de ~55 milhões de massas solares.",
        sourceName: "NASA/ESA Hubble",
        sourceUrl:
          "https://images.nasa.gov/details/GSFC_20171208_Archive_e001893",
      },
    ],
    detailHref: "/universo/galaxias/centaurus-a",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001893/GSFC_20171208_Archive_e001893~small.jpg",
      alt: "Centaurus A fotografada pelo telescópio espacial Hubble",
      credit: "NASA/ESA/Hubble (GSFC Archive)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl:
        "https://images.nasa.gov/details/GSFC_20171208_Archive_e001893",
      isIllustration: false,
    },
  },
  {
    id: "m101",
    namePt: "M101 (Cata-vento)",
    subtitle: "~21 M al · ~170 mil al de diâmetro",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 21_000_000,
    x: 42,
    y: -112,
    radiusPx: 13,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Gigantesca espiral vista de frente com quase o dobro da largura da Via Láctea.",
    facts: [
      {
        text: "Abriga milhares de regiões de hidrogênio ionizado onde nascem estrelas massivas.",
        sourceName: "NASA/JPL-Caltech/ESA/STScI",
        sourceUrl: "https://images.nasa.gov/details/PIA15630",
      },
    ],
    detailHref: "/universo/galaxias/m101",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/PIA15630/PIA15630~medium.jpg",
      alt: "Galáxia do Cata-vento (M101) composta por Hubble, Spitzer e Chandra",
      credit: "NASA/JPL-Caltech/ESA/STScI/CXC",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl: "https://images.nasa.gov/details/PIA15630",
      isIllustration: false,
    },
  },
  {
    id: "m51",
    namePt: "M51 (Redemoinho)",
    subtitle: "~31 M al · Espiral clássica (Hubble)",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 31_000_000,
    x: 162,
    y: -26,
    radiusPx: 12,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Primeira galáxia onde se reconheceu estrutura espiral (1845), moldada pela companheira NGC 5195.",
    facts: [
      {
        text: "Não há planetas confirmados em M51 — o sinal M51-ULS-1b observado pelo Chandra segue apenas como candidato não confirmado.",
        sourceName: "NASA/ESA Hubble / Chandra",
        sourceUrl:
          "https://images.nasa.gov/details/GSFC_20171208_Archive_e001925",
      },
    ],
    detailHref: "/universo/galaxias/m51",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001925/GSFC_20171208_Archive_e001925~medium.jpg",
      alt: "Galáxia do Redemoinho (M51) registrada pelo Hubble",
      credit: "NASA/ESA/Hubble (GSFC Archive)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl:
        "https://images.nasa.gov/details/GSFC_20171208_Archive_e001925",
      isIllustration: false,
    },
  },
  {
    id: "m87",
    namePt: "Messier 87 (Virgo A)",
    subtitle: "~54 M al · Elíptica supergigante",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 54_000_000,
    x: 192,
    y: 102,
    radiusPx: 14,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Galáxia elíptica gigante no Aglomerado de Virgem cujo núcleo M87* teve a primeira foto de sombra de buraco negro (EHT, 2019).",
    facts: [
      {
        text: "O buraco negro M87* possui cerca de 6,5 bilhões de vezes a massa do Sol.",
        sourceName: "NASA/JPL-Caltech/EHT",
        sourceUrl: "https://images.nasa.gov/details/PIA23122",
      },
    ],
    detailHref: "/universo/galaxias/m87",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/PIA23122/PIA23122~medium.jpg",
      alt: "Imagem no infravermelho de Messier 87 e jato relativístico",
      credit: "NASA/JPL-Caltech/IPAC/Event Horizon Telescope Collaboration",
      license: "Domínio público / EHT (via NASA)",
      sourceUrl: "https://images.nasa.gov/details/PIA23122",
      isIllustration: false,
    },
  },
  {
    id: "ngc-1300",
    namePt: "NGC 1300",
    subtitle: "~61 M al · Espiral barrada (Hubble)",
    band: "galaxias-famosas",
    category: "galaxia",
    distanceLy: 61_000_000,
    x: -242,
    y: 84,
    radiusPx: 11.5,
    colorToken: "coldData",
    isIllustration: true,
    summary:
      "Exemplo clássico de galáxia espiral barrada, com tamanho comparável ao da Via Láctea.",
    facts: [
      {
        text: "No centro de sua barra existe uma segunda mini-espiral nuclear de ~3.300 anos-luz.",
        sourceName: "NASA/ESA Hubble Heritage",
        sourceUrl:
          "https://images.nasa.gov/details/GSFC_20171208_Archive_e002154",
      },
    ],
    detailHref: "/universo/galaxias/ngc-1300",
    recommendedMinigameId: "classificar-galaxia",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
    media: {
      url: "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002154/GSFC_20171208_Archive_e002154~medium.jpg",
      alt: "Galáxia espiral barrada NGC 1300 pelo Hubble",
      credit: "NASA/ESA/The Hubble Heritage Team (STScI/AURA)",
      license: "Domínio público (NASA Media Guidelines)",
      sourceUrl:
        "https://images.nasa.gov/details/GSFC_20171208_Archive_e002154",
      isIllustration: false,
    },
  },

  // ---------- 7. UNIVERSO OBSERVÁVEL ----------
  {
    id: "laniakea",
    namePt: "Superaglomerado Laniakea",
    subtitle: "~520 M al de extensão · Esquemático",
    band: "universo-observavel",
    category: "cosmologia",
    distanceLy: 250_000_000,
    x: -116,
    y: -38,
    radiusPx: 13,
    colorToken: "coldData",
    isIllustration: true,
    illustrationNote: "Ilustração esquemática de estrutura em larga escala.",
    summary:
      "Bacia gravitacional que reúne cerca de 100 mil galáxias, incluindo a Via Láctea e o Aglomerado de Virgem.",
    facts: [
      {
        text: "O nome 'Laniakea' vem do havaiano e significa aproximadamente 'céu imensurável'.",
        sourceName: "NASA Science — Cosmology",
        sourceUrl: "https://science.nasa.gov/universe/",
      },
    ],
    detailHref: "/universo/galaxias",
    recommendedMinigameId: "qual-e-maior",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
  },
  {
    id: "grande-muralha-sloan",
    namePt: "Grande Muralha Sloan",
    subtitle: "~1 B al de distância · Filamento cósmico",
    band: "universo-observavel",
    category: "cosmologia",
    distanceLy: 1_000_000_000,
    x: 112,
    y: -94,
    radiusPx: 11,
    colorToken: "sunGold",
    isIllustration: true,
    summary:
      "Um dos maiores filamentos de galáxias conhecidos no universo próximo, mapeado pelo Sloan Digital Sky Survey.",
    facts: [
      {
        text: "Estende-se por mais de 1,3 bilhão de anos-luz em comprimento aparente.",
        sourceName: "SDSS / NASA",
        sourceUrl: "https://science.nasa.gov/universe/",
      },
    ],
    detailHref: "/universo/galaxias",
    recommendedMinigameId: "qual-e-maior",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
  },
  {
    id: "smacs-0723",
    namePt: "SMACS 0723 (Aglomerado Lente)",
    subtitle: "~4,6 B al · Campo profundo JWST",
    band: "universo-observavel",
    category: "cosmologia",
    distanceLy: 4_600_000_000,
    x: 186,
    y: 72,
    radiusPx: 12,
    colorToken: "ignition",
    isIllustration: true,
    summary:
      "Aglomerado massivo cuja gravidade atua como lente gravitacional, ampliando galáxias ainda mais antigas ao fundo.",
    facts: [
      {
        text: "A luz desse aglomerado partiu há ~4,6 bilhões de anos — aproximadamente quando a Terra estava se formando.",
        sourceName: "NASA/ESA/CSA/STScI — Webb",
        sourceUrl: "https://science.nasa.gov/mission/webb/",
      },
    ],
    detailHref: "/universo/zoom",
    recommendedMinigameId: "linha-do-tempo",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
  },
  {
    id: "horizonte-observavel",
    namePt: "Horizonte do Universo Observável",
    subtitle: "~46,5 B al de raio (~93 B al diâmetro)",
    band: "universo-observavel",
    category: "cosmologia",
    distanceLy: 46_500_000_000,
    x: 0,
    y: 0,
    radiusPx: 16,
    colorToken: "lineStrong",
    isIllustration: true,
    illustrationNote:
      "Ilustração esquemática em escala logarítmica — o horizonte expandiu junto com o espaço.",
    summary:
      "Limite esférico de tudo que pode ter sua luz recebida hoje considerando a idade de ~13,8 bilhões de anos e a expansão cósmica.",
    facts: [
      {
        text: "Mesmo com ~13,8 bilhões de anos de idade, o raio atual chega a ~46,5 bilhões de al porque o próprio espaço se expande.",
        sourceName: "NASA Science — Universe",
        sourceUrl: "https://science.nasa.gov/universe/",
      },
    ],
    detailHref: "/universo/comparador",
    recommendedMinigameId: "qual-e-maior",
    noExtragalacticPlanetsNote: NO_EXTRAGALACTIC_PLANETS,
  },
];

function stripAccents(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filterMapNodes(
  nodes: readonly UniverseMapNode[],
  query: string,
  bandFilter: UniverseScaleBandId | "todas" = "todas"
): UniverseMapNode[] {
  const normQuery = stripAccents(query.trim());
  return nodes.filter((node) => {
    if (bandFilter !== "todas" && node.band !== bandFilter) return false;
    if (!normQuery) return true;
    const hay = stripAccents(
      `${node.namePt} ${node.subtitle} ${node.summary} ${node.category}`
    );
    return hay.includes(normQuery);
  });
}

export interface ExoplanetCatalogBrief {
  name: string;
  slug: string;
  hostStar: string;
  distanceParsecs: number | null;
  starSpectralType?: string | null;
}

/**
 * Enriquece a faixa "estrelas-proximas" com estrelas reais retornadas por
 * `/api/exoplanets`, evitando duplicatas em relação aos nós base.
 */
export function mergeExoplanetHostStars(
  baseNodes: readonly UniverseMapNode[],
  catalog: readonly ExoplanetCatalogBrief[],
  maxExtra = 6
): UniverseMapNode[] {
  const existingNames = new Set(
    baseNodes.map((n) => stripAccents(n.namePt.split("(")[0].trim()))
  );
  const existingIds = new Set(baseNodes.map((n) => n.id));
  const extras: UniverseMapNode[] = [];
  const seenHosts = new Set<string>();

  for (const planet of catalog) {
    if (extras.length >= maxExtra) break;
    if (
      !planet.hostStar ||
      planet.distanceParsecs === null ||
      !Number.isFinite(planet.distanceParsecs) ||
      planet.distanceParsecs <= 0
    ) {
      continue;
    }
    const hostNorm = stripAccents(planet.hostStar);
    if (seenHosts.has(hostNorm) || existingNames.has(hostNorm)) continue;
    seenHosts.add(hostNorm);

    const id = `exo-host-${planet.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}`;
    if (existingIds.has(id)) continue;

    const distanceLy = Math.round(planet.distanceParsecs * 3.26156 * 100) / 100;
    if (distanceLy > 1000) continue;

    const angle = (extras.length * 1.17 + 0.55) % (Math.PI * 2);
    const radius = 125 + (extras.length % 3) * 58;
    extras.push({
      id,
      namePt: planet.hostStar,
      subtitle: `${distanceLy.toLocaleString("pt-BR")} al · Exoplaneta ${planet.name}`,
      band: "estrelas-proximas",
      category: "exoplaneta",
      distanceLy,
      x: Math.round(Math.cos(angle) * radius),
      y: Math.round(Math.sin(angle) * radius * 0.72),
      radiusPx: 7.5,
      colorToken: "success",
      isIllustration: true,
      summary: `Estrela hospedeira real (${planet.starSpectralType || "catálogo NASA"}) adicionada dinamicamente do NASA Exoplanet Archive.`,
      facts: [
        {
          text: `Hospeda o exoplaneta confirmado ${planet.name}, a cerca de ${distanceLy.toLocaleString("pt-BR")} anos-luz do Sol.`,
          sourceName: "NASA Exoplanet Archive",
          sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
        },
      ],
      detailHref: `/exoplanetas/${planet.slug}`,
      recommendedMinigameId: "qual-e-maior",
      isDynamicCatalogNode: true,
    });
  }

  return [...baseNodes, ...extras];
}

export function computeMapExplorationProgress(
  visitedIds: readonly string[],
  totalNodes: number
): { visitedCount: number; total: number; pct: number } {
  const unique = new Set(visitedIds);
  const safeTotal = Math.max(1, totalNodes);
  const visitedCount = Math.min(safeTotal, unique.size);
  return {
    visitedCount,
    total: safeTotal,
    pct: Math.round((visitedCount / safeTotal) * 100),
  };
}
