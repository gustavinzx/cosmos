/**
 * Estrutura interna e camadas atmosféricas verificadas do Sol e dos 8 planetas.
 * Fontes: NASA Solar System Exploration (science.nasa.gov) e NASA Earth Science.
 */

export type ExplorerBodyId =
  | "sol"
  | "mercurio"
  | "venus"
  | "terra"
  | "marte"
  | "jupiter"
  | "saturno"
  | "urano"
  | "netuno";

export interface PlanetaryLayer {
  id: string;
  name: string;
  kind: "interior" | "atmosfera";
  /** Raio normalizado para renderização 3D concêntrica (0.15 a 1.25). */
  radiusRatio: number;
  colorHex: string;
  emissiveHex?: string;
  thickness: string;
  composition: string;
  role: string;
}

export interface BodyLayersSpec {
  bodyId: ExplorerBodyId;
  namePt: string;
  subtitle: string;
  sourceName: string;
  sourceUrl: string;
  layers: readonly PlanetaryLayer[];
}

export const PLANET_LAYERS_CATALOG: Record<ExplorerBodyId, BodyLayersSpec> = {
  sol: {
    bodyId: "sol",
    namePt: "Sol",
    subtitle: "Estrela anã amarela (tipo G2V) — fusão nuclear no núcleo",
    sourceName: "NASA Science — Sun: Layers & Structure",
    sourceUrl: "https://science.nasa.gov/sun/facts/",
    layers: [
      {
        id: "sol-nucleo",
        name: "Núcleo",
        kind: "interior",
        radiusRatio: 0.28,
        colorHex: "#FFFCE8",
        emissiveHex: "#FFF3B0",
        thickness: "~150 000 km de raio",
        composition: "Plasma de hidrogênio e hélio a ~15 milhões °C",
        role: "Funde hidrogênio em hélio por fusão nuclear, gerando toda a energia que ilumina o Sistema Solar.",
      },
      {
        id: "sol-radiativa",
        name: "Zona Radiativa",
        kind: "interior",
        radiusRatio: 0.66,
        colorHex: "#FFD26A",
        emissiveHex: "#F4A438",
        thickness: "De ~25% a ~70% do raio solar",
        composition: "Plasma extremamente denso",
        role: "Transporta energia por radiação; um fóton pode levar dezenas a centenas de milhares de anos para atravessá-la.",
      },
      {
        id: "sol-convectiva",
        name: "Zona Convectiva",
        kind: "interior",
        radiusRatio: 0.94,
        colorHex: "#E87A24",
        emissiveHex: "#C94D12",
        thickness: "~200 000 km de espessura",
        composition: "Correntes ascendentes e descendentes de plasma",
        role: "Leva calor até a superfície em células de convecção que criam a granulação visível na fotosfera.",
      },
      {
        id: "sol-fotosfera",
        name: "Fotosfera",
        kind: "atmosfera",
        radiusRatio: 1.0,
        colorHex: "#F4B860",
        emissiveHex: "#E58B2B",
        thickness: "~500 km",
        composition: "Camada visível a ~5 500 °C",
        role: "Superfície aparente de onde a luz solar escapa para o espaço; abriga manchas solares.",
      },
      {
        id: "sol-coroa",
        name: "Cromosfera & Coroa",
        kind: "atmosfera",
        radiusRatio: 1.18,
        colorHex: "#5CE1E6",
        emissiveHex: "#F4B860",
        thickness: "Estende-se por milhões de km",
        composition: "Plasma magnetizado rarefeito (> 1 milhão °C)",
        role: "Atmosfera externa visível em eclipses totais; origina o vento solar e ejeções de massa coronal (CME).",
      },
    ],
  },
  terra: {
    bodyId: "terra",
    namePt: "Terra",
    subtitle: "Estrutura geológica interna + 5 camadas atmosféricas",
    sourceName: "NASA Science — Earth & Atmosphere",
    sourceUrl: "https://science.nasa.gov/earth/facts/",
    layers: [
      {
        id: "terra-nucleo-interno",
        name: "Núcleo Interno",
        kind: "interior",
        radiusRatio: 0.22,
        colorHex: "#FFF4C4",
        emissiveHex: "#F4B860",
        thickness: "~1 220 km de raio",
        composition: "Ferro e níquel sólidos (~5 400 °C)",
        role: "Permanece sólido pela pressão extrema e ajuda a estabilizar o dínamo magnético da Terra.",
      },
      {
        id: "terra-nucleo-externo",
        name: "Núcleo Externo",
        kind: "interior",
        radiusRatio: 0.48,
        colorHex: "#EB7B2D",
        emissiveHex: "#B84414",
        thickness: "~2 200 km",
        composition: "Ferro e níquel líquidos",
        role: "Suas correntes convectivas geram o campo magnético que protege o planeta do vento solar.",
      },
      {
        id: "terra-manto",
        name: "Manto",
        kind: "interior",
        radiusRatio: 0.92,
        colorHex: "#A63D24",
        thickness: "~2 900 km",
        composition: "Rochas silicatadas ricas em ferro e magnésio",
        role: "Movimenta as placas tectônicas, molda continentes, cadeias de montanhas e vulcanismo.",
      },
      {
        id: "terra-crosta",
        name: "Crosta & Oceanos",
        kind: "interior",
        radiusRatio: 1.0,
        colorHex: "#2466A6",
        thickness: "5 a 70 km",
        composition: "Basalto oceânico, granito continental e água líquida",
        role: "Camada sólida superficial onde existem oceanos, continentes e toda a biosfera conhecida.",
      },
      {
        id: "terra-troposfera",
        name: "Troposfera",
        kind: "atmosfera",
        radiusRatio: 1.05,
        colorHex: "#69C9FF",
        thickness: "0 a 12 km",
        composition: "78% nitrogênio, 21% oxigênio, vapor d'água",
        role: "Concentra o ar respirável, nuvens, chuvas e fenômenos meteorológicos.",
      },
      {
        id: "terra-ozonio",
        name: "Estratosfera & Ozônio",
        kind: "atmosfera",
        radiusRatio: 1.1,
        colorHex: "#5CE1E6",
        thickness: "12 a 50 km (Ozônio: 15–35 km)",
        composition: "Ar seco com concentração de ozônio (O₃)",
        role: "Filtra a maior parte da radiação ultravioleta solar nociva à vida na superfície.",
      },
      {
        id: "terra-mesosfera",
        name: "Mesosfera",
        kind: "atmosfera",
        radiusRatio: 1.15,
        colorHex: "#3C7DD9",
        thickness: "50 a 85 km",
        composition: "Ar rarefeito até −90 °C",
        role: "Desintegra a maioria dos meteoroides por atrito, formando estrelas cadentes.",
      },
      {
        id: "terra-termosfera",
        name: "Termosfera & Exosfera",
        kind: "atmosfera",
        radiusRatio: 1.22,
        colorHex: "#4CE0A8",
        thickness: "85 km até > 10 000 km",
        composition: "Átomos ionizados, hidrogênio e hélio rarefeitos",
        role: "Abriga a Linha de Kármán (100 km), auroras polares, a ISS (~400 km) e a transição ao espaço.",
      },
    ],
  },
  mercurio: {
    bodyId: "mercurio",
    namePt: "Mercúrio",
    subtitle: "Núcleo metálico gigantesco (~85% do raio do planeta)",
    sourceName: "NASA Science — Mercury Facts",
    sourceUrl: "https://science.nasa.gov/mercury/facts/",
    layers: [
      {
        id: "merc-nucleo",
        name: "Núcleo Metálico",
        kind: "interior",
        radiusRatio: 0.82,
        colorHex: "#E39B4B",
        emissiveHex: "#8C4A18",
        thickness: "~2 074 km de raio",
        composition: "Ferro e níquel (parte sólida interna e externa fluida)",
        role: "Ocupa cerca de 85% do raio de Mercúrio e gera um campo magnético fraco (~1% do terrestre).",
      },
      {
        id: "merc-manto",
        name: "Manto Silicatado",
        kind: "interior",
        radiusRatio: 0.94,
        colorHex: "#7A6A5B",
        thickness: "~400 km",
        composition: "Rochas silicatadas",
        role: "Camada relativamente fina comparada ao tamanho do núcleo metálico.",
      },
      {
        id: "merc-crosta",
        name: "Crosta & Exosfera",
        kind: "interior",
        radiusRatio: 1.0,
        colorHex: "#9A9A9A",
        thickness: "~35 km",
        composition: "Crosta coberta de crateras + exosfera tênue",
        role: "Sem atmosfera densa para reter calor, sofre oscilações extremas entre −180 °C e +430 °C.",
      },
    ],
  },
  venus: {
    bodyId: "venus",
    namePt: "Vênus",
    subtitle: "Interior semelhante à Terra sob atmosfera estufa extrema",
    sourceName: "NASA Science — Venus Facts",
    sourceUrl: "https://science.nasa.gov/venus/facts/",
    layers: [
      {
        id: "ven-nucleo",
        name: "Núcleo de Ferro",
        kind: "interior",
        radiusRatio: 0.52,
        colorHex: "#F09C42",
        emissiveHex: "#A84E14",
        thickness: "~3 200 km de raio (estimado)",
        composition: "Ferro e níquel",
        role: "Apesar do tamanho semelhante ao da Terra, a rotação lentíssima impede um campo magnético interno forte.",
      },
      {
        id: "ven-manto",
        name: "Manto Rochoso",
        kind: "interior",
        radiusRatio: 0.95,
        colorHex: "#9E4624",
        thickness: "~2 800 km",
        composition: "Silicatos quentes",
        role: "Alimenta vastas planícies vulcânicas que recobrem grande parte da superfície.",
      },
      {
        id: "ven-atmosfera",
        name: "Atmosfera Densa (CO₂)",
        kind: "atmosfera",
        radiusRatio: 1.08,
        colorHex: "#E3BC78",
        thickness: "Nuvens espessas até ~70 km",
        composition: "96,5% CO₂ + nuvens de ácido sulfúrico",
        role: "Gera efeito estufa extremo (~465 °C na superfície) e pressão ~90× superior à terrestre.",
      },
    ],
  },
  marte: {
    bodyId: "marte",
    namePt: "Marte",
    subtitle: "Planeta rochoso com núcleo parcialmente fluido e atmosfera fina",
    sourceName: "NASA Science — Mars Facts (InSight)",
    sourceUrl: "https://science.nasa.gov/mars/facts/",
    layers: [
      {
        id: "marte-nucleo",
        name: "Núcleo Rico em Ferro",
        kind: "interior",
        radiusRatio: 0.54,
        colorHex: "#E8883A",
        emissiveHex: "#9E3E12",
        thickness: "~1 830 km de raio (medições NASA InSight)",
        composition: "Ferro, níquel e elementos leves (enxofre, oxigênio)",
        role: "Dados sísmicos da missão InSight indicaram um núcleo líquido maior e menos denso do que se estimava.",
      },
      {
        id: "marte-manto",
        name: "Manto Silicatado",
        kind: "interior",
        radiusRatio: 0.95,
        colorHex: "#8C3B2B",
        thickness: "~1 500 km",
        composition: "Rochas silicatadas",
        role: "No passado geológico alimentou vulcões colossais como o Monte Olimpo.",
      },
      {
        id: "marte-crosta",
        name: "Crosta & Atmosfera Fina",
        kind: "atmosfera",
        radiusRatio: 1.04,
        colorHex: "#C96A42",
        thickness: "Crosta de 24 a 72 km · atmosfera ~1% da terrestre",
        composition: "Basalto rico em óxido de ferro + atmosfera de CO₂",
        role: "O óxido de ferro dá a cor avermelhada; a atmosfera fina gera tempestades de poeira globais.",
      },
    ],
  },
  jupiter: {
    bodyId: "jupiter",
    namePt: "Júpiter",
    subtitle:
      "Gigante gasoso sem superfície sólida, dominado por hidrogênio metálico",
    sourceName: "NASA Science — Jupiter Facts (Juno)",
    sourceUrl: "https://science.nasa.gov/jupiter/facts/",
    layers: [
      {
        id: "jup-nucleo",
        name: "Núcleo Difuso Denso",
        kind: "interior",
        radiusRatio: 0.25,
        colorHex: "#DCE8FF",
        emissiveHex: "#5CE1E6",
        thickness: "Núcleo diluído (dados da sonda Juno)",
        composition: "Elementos pesados misturados com hidrogênio",
        role: "A sonda Juno revelou um núcleo parcialmente diluído em vez de uma bola rochosa compacta bem definida.",
      },
      {
        id: "jup-metalico",
        name: "Hidrogênio Metálico Líquido",
        kind: "interior",
        radiusRatio: 0.78,
        colorHex: "#5B84B1",
        thickness: "Maior camada interna do planeta",
        composition: "Hidrogênio comprimido sob pressões extremas",
        role: "Conduz eletricidade como um metal e gera a magnetosfera planetária mais poderosa do Sistema Solar.",
      },
      {
        id: "jup-atmosfera",
        name: "Atmosfera Molecular & Nuvens",
        kind: "atmosfera",
        radiusRatio: 1.0,
        colorHex: "#D1A677",
        thickness: "Camada externa gasosa de hidrogênio e hélio",
        composition: "Hidrogênio, hélio e nuvens de amônia",
        role: "Forma faixas de ventos supersônicos e anticiclones duradouros como a Grande Mancha Vermelha.",
      },
    ],
  },
  saturno: {
    bodyId: "saturno",
    namePt: "Saturno",
    subtitle: "Gigante gasoso de baixíssima densidade média com anéis de gelo",
    sourceName: "NASA Science — Saturn Facts",
    sourceUrl: "https://science.nasa.gov/saturn/facts/",
    layers: [
      {
        id: "sat-nucleo",
        name: "Núcleo Denso",
        kind: "interior",
        radiusRatio: 0.28,
        colorHex: "#E8E0C8",
        thickness: "Núcleo rico em rocha, gelo e metais",
        composition: "Silicatos, ferro e compostos gelados sob alta pressão",
        role: "Concentra os elementos mais pesados no centro do gigante gasoso.",
      },
      {
        id: "sat-metalico",
        name: "Hidrogênio Metálico Líquido",
        kind: "interior",
        radiusRatio: 0.64,
        colorHex: "#7A8FA8",
        thickness: "Camada condutora intermediária",
        composition: "Hidrogênio líquido sob pressão extrema",
        role: "Sustenta o campo magnético quase perfeitamente alinhado ao eixo de rotação de Saturno.",
      },
      {
        id: "sat-atmosfera",
        name: "Envelope Gasoso & Anéis",
        kind: "atmosfera",
        radiusRatio: 1.0,
        colorHex: "#DFC48E",
        thickness: "Atmosfera de hidrogênio e hélio + anéis de gelo",
        composition:
          "Hidrogênio, hélio e anéis compostos majoritariamente por gelo de água",
        role: "Apresenta ventos equatoriais de até ~1 800 km/h e um hexágono atmosférico no polo norte.",
      },
    ],
  },
  urano: {
    bodyId: "urano",
    namePt: "Urano",
    subtitle: "Gigante de gelo com manto fluido de água, amônia e metano",
    sourceName: "NASA Science — Uranus Facts",
    sourceUrl: "https://science.nasa.gov/uranus/facts/",
    layers: [
      {
        id: "ura-nucleo",
        name: "Núcleo Rochoso Pequeno",
        kind: "interior",
        radiusRatio: 0.22,
        colorHex: "#9BA7B8",
        thickness: "Pequeno núcleo silicatado",
        composition: "Ferro e rochas silicatadas",
        role: "Centro sólido sob o profundo oceano iônico de gelos quentes.",
      },
      {
        id: "ura-manto",
        name: "Manto de Gelos Fluidos",
        kind: "interior",
        radiusRatio: 0.82,
        colorHex: "#3C8DA6",
        thickness: "Mais de 80% da massa do planeta",
        composition: "Fluido quente e denso de água, metano e amônia",
        role: "Gera um campo magnético fortemente inclinado e deslocado do centro do planeta.",
      },
      {
        id: "ura-atmosfera",
        name: "Atmosfera com Metano",
        kind: "atmosfera",
        radiusRatio: 1.0,
        colorHex: "#8FD3DE",
        thickness: "Envelope externo de H₂, He e ~2% de metano",
        composition: "Hidrogênio, hélio e metano",
        role: "O metano absorve a luz vermelha do Sol e reflete o tom azul-ciano característico.",
      },
    ],
  },
  netuno: {
    bodyId: "netuno",
    namePt: "Netuno",
    subtitle:
      "Gigante de gelo com os ventos sustentados mais rápidos do Sistema Solar",
    sourceName: "NASA Science — Neptune Facts",
    sourceUrl: "https://science.nasa.gov/neptune/facts/",
    layers: [
      {
        id: "net-nucleo",
        name: "Núcleo Rochoso",
        kind: "interior",
        radiusRatio: 0.26,
        colorHex: "#9AA5B8",
        thickness: "Massa comparável à da Terra",
        composition: "Ferro, níquel e silicatos",
        role: "Libera calor interno que impulsiona a forte dinâmica atmosférica de Netuno.",
      },
      {
        id: "net-manto",
        name: "Manto de Gelos Sob Pressão",
        kind: "interior",
        radiusRatio: 0.82,
        colorHex: "#2457A6",
        thickness: "Fluido denso condutor",
        composition: "Água, amônia e metano em altas temperaturas e pressões",
        role: "Responsável pela maior parte da massa e pela geração do campo magnético inclinado.",
      },
      {
        id: "net-atmosfera",
        name: "Atmosfera Dinâmica",
        kind: "atmosfera",
        radiusRatio: 1.0,
        colorHex: "#4D7EE0",
        thickness: "Nuvens de metano e ventos supersônicos",
        composition: "Hidrogênio, hélio e metano",
        role: "Registra ventos que ultrapassam 2 000 km/h — os mais velozes entre os planetas do Sistema Solar.",
      },
    ],
  },
};
