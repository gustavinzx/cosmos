import type { NaveStationId } from "./ship-graph.ts";

export interface StationPreviewSpec {
  id: NaveStationId;
  title: string;
  fact: string;
  sourceLabel: string;
  activity: string;
  actionLabel: string;
  panelRoute: string;
}

/**
 * Prévias exibidas no próprio mundo 3D ao se aproximar de uma estação da nave
 * (Estágio S1): título, 1 fato verificado e o que dá para fazer ali antes de abrir o painel.
 */
export const STATION_PREVIEWS: Record<NaveStationId, StationPreviewSpec> = {
  ponte: {
    id: "ponte",
    title: "Ponte Central · Voyager",
    fact: "A Voyager 1 cruzou a heliopausa em agosto de 2012, tornando-se o primeiro objeto humano no espaço interestelar.",
    sourceLabel: "NASA JPL Voyager",
    activity:
      "Acesse rapidamente qualquer estação, ferramenta ou painel da nave.",
    actionLabel: "Abrir console da Ponte",
    panelRoute: "/",
  },
  hoje: {
    id: "hoje",
    title: "Hoje no Espaço",
    fact: "O monitoramento NeoWs rastreia asteroides próximos à Terra e mede a distância mínima em distâncias lunares (1 LD ≈ 384.400 km).",
    sourceLabel: "NASA CNEOS / NOAA",
    activity: "Veja APOD, ISS ao vivo, lançamentos, asteroides e clima solar.",
    actionLabel: "Abrir painel Hoje",
    panelRoute: "/hoje",
  },
  universo: {
    id: "universo",
    title: "Enciclopédia do Universo",
    fact: "Nosso Sistema Solar orbita o centro da Via Láctea a cerca de 828.000 km/h, levando ~230 milhões de anos para uma volta.",
    sourceLabel: "NASA Science",
    activity:
      "Explore 46 fichas, 400+ verbetes, comparador e Brasil no Espaço.",
    actionLabel: "Abrir Enciclopédia",
    panelRoute: "/universo",
  },
  orrery: {
    id: "orrery",
    title: "Orrery · Efemérides JPL",
    fact: "A luz do Sol leva cerca de 8 min 20 s para chegar à Terra (1 UA ≈ 149,6 milhões de km).",
    sourceLabel: "NASA/JPL Ephemeris",
    activity:
      "Observe as posições orbitais aproximadas dos planetas entre 1800 e 2050.",
    actionLabel: "Abrir Orrery 3D",
    panelRoute: "/universo/orrery",
  },
  missoes: {
    id: "missoes",
    title: "Hangar · Missões 3D",
    fact: "O telescópio James Webb opera no ponto de Lagrange L2, a cerca de 1,5 milhão de km da Terra, protegido do calor solar.",
    sourceLabel: "NASA JWST",
    activity:
      "Inspecione modelos GLB oficiais da NASA com licenças e fichas técnicas.",
    actionLabel: "Abrir Missões 3D",
    panelRoute: "/universo/missoes",
  },
  vizinhanca: {
    id: "vizinhanca",
    title: "Vizinhança Estelar",
    fact: "Proxima Centauri é a estrela mais próxima do Sol, localizada a 4,24 anos-luz na constelação do Centauro.",
    sourceLabel: "NASA Exoplanet Archive",
    activity:
      "Consulte estrelas hospedeiras em coordenadas ICRS ao redor do Sol.",
    actionLabel: "Abrir Vizinhança",
    panelRoute: "/universo/vizinhanca",
  },
  galaxias: {
    id: "galaxias",
    title: "Galáxias & Grupo Local",
    fact: "Andrômeda (M31) é a maior galáxia espiral do Grupo Local, a cerca de 2,5 milhões de anos-luz da Terra.",
    sourceLabel: "NASA / ESA Hubble",
    activity:
      "Compare 12 galáxias documentadas e imagens reais de telescópios.",
    actionLabel: "Abrir Galáxias",
    panelRoute: "/universo/galaxias",
  },
  exoplanetas: {
    id: "exoplanetas",
    title: "Catálogo de Exoplanetas",
    fact: "Mais de 5.800 mundos fora do Sistema Solar já foram confirmados por métodos como trânsito e velocidade radial.",
    sourceLabel: "NASA Exoplanet Archive",
    activity:
      "Filtre mundos por tamanho, temperatura e distância com visor 3D.",
    actionLabel: "Abrir Exoplanetas",
    panelRoute: "/exoplanetas",
  },
  quiz: {
    id: "quiz",
    title: "Arena Quiz Espacial 3D",
    fact: "Vênus tem temperatura média de superfície de ~464 °C, superior à de Mercúrio, devido ao efeito estufa intenso.",
    sourceLabel: "NASA NSSDC",
    activity:
      "Responda rodadas sobre exoplanetas e astronomia com ranking opcional.",
    actionLabel: "Abrir Quiz 3D",
    panelRoute: "/quiz",
  },
  sobre: {
    id: "sobre",
    title: "Diário de Bordo · Fontes",
    fact: "O Cosmos usa apenas dados públicos e assets com licença verificada (NASA, JPL, ESA, NOAA e CC BY 4.0).",
    sourceLabel: "Cosmos · Transparência",
    activity:
      "Confira créditos, licenças, APIs usadas e informações de privacidade.",
    actionLabel: "Abrir Sobre",
    panelRoute: "/sobre",
  },
};
