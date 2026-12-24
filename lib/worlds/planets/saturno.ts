import type { WorldProfile } from "../schema.ts";

export const SATURNO_WORLD: WorldProfile = {
  id: "saturno",
  slug: "saturno",
  namePt: "Saturno",
  surfaceMode: "atmospheric-descent",
  surfaceModeLabelPt: "Sem superfície sólida · Descida atmosférica",
  landingMoons: ["tita", "encelado"],
  recommendedMinigameId: "ordenar-planetas",
  environment: {
    skyHex: "#241E42",
    horizonHex: "#B89B6A",
    groundHex: "#DEC48E",
    craterHex: "#A68652",
    rockHex: "#F7E7C4",
    accentHex: "#7DD3FC",
    lightingTintHex: "#FFF0D1",
    lightingIntensity: 1.75,
    atmosphereLabel: "~96% hidrogênio, ~3% hélio (sem chão sólido)",
    temperatureRangePt: "~-140 °C no topo das nuvens",
    gravityMs2: 10.44,
    gravityRatio: 1.06,
    terrainStyle: "gas-descent",
    hasRingsInSky: true,
  },
  hazard: {
    id: "saturno-aneis-pressao",
    namePt: "Sem solo sólido e partículas velozes dos anéis",
    severity: "extremo",
    metricLabel: "Densidade média 0,687 g/cm³ (< água)",
    descriptionPt:
      "Saturno não tem superfície firme para pouso; ao entrar na atmosfera, a pressão cresce até desintegrar a sonda.",
    mitigationTipPt:
      "Use as luas Titã ou Encélado como destinos de pouso sólido.",
    sourceName: "NASA Science — Saturn Facts",
    sourceUrl: "https://science.nasa.gov/saturn/facts/",
  },
  uniqueCard: {
    headlinePt: "Anéis de gelo imensos, hexágono polar e luas oceânicas",
    summaryPt:
      "Famoso pelo sistema de anéis de gelo de água com dezenas de milhares de quilômetros de largura e apenas ~10 a 100 m de espessura.",
    highlightsPt: [
      "Sem superfície sólida: apenas descida atmosférica ou pouso em luas.",
      "Um jato hexagonal gigante gira permanentemente no polo norte.",
      "Cassini realizou 22 mergulhos entre o planeta e os anéis no Grand Finale (2017).",
    ],
    sourceName: "NASA Cassini",
    sourceUrl: "https://science.nasa.gov/mission/cassini/",
  },
  missions: [
    {
      id: "sat-m1",
      titlePt: "Atravessar vão entre anéis e nuvens",
      objectivePt: "Repetir a rota do Grand Finale da sonda Cassini.",
      actionLabelPt: "Executar mergulho orbital",
      xpReward: 30,
      factUnlockedPt:
        "No Grand Finale, a Cassini amostrou diretamente as camadas superiores da atmosfera antes de se desintegrar para proteger Titã e Encélado.",
      sourceName: "NASA Cassini",
      sourceUrl: "https://science.nasa.gov/mission/cassini/",
    },
    {
      id: "sat-m2",
      titlePt: "Estudar o hexágono polar",
      objectivePt:
        "Medir a corrente de jato de 6 lados no polo norte de Saturno.",
      actionLabelPt: "Mapear hexágono",
      xpReward: 25,
      factUnlockedPt:
        "O hexágono de Saturno tem cerca de 29.000 km de largura — caberiam mais de duas Terras lado a lado dentro dele.",
      sourceName: "NASA Science — Saturn",
      sourceUrl: "https://science.nasa.gov/saturn/",
    },
    {
      id: "sat-m3",
      titlePt: "Analisar partículas de gelo dos anéis",
      objectivePt: "Identificar a composição majoritária dos anéis principais.",
      actionLabelPt: "Escanear anéis",
      xpReward: 25,
      factUnlockedPt:
        "Mais de 90% dos anéis principais de Saturno são formados por gelo de água quase puro.",
      sourceName: "NASA Science — Saturn Rings",
      sourceUrl: "https://science.nasa.gov/saturn/facts/",
    },
  ],
  collectible: {
    id: "sat-col-anel",
    namePt: "Fragmento Cristalino dos Anéis",
    descriptionPt:
      "Representação do gelo de água fino que compõe os anéis de Saturno.",
    scientificNotePt:
      "Os anéis variam de grãos microscópicos a blocos do tamanho de casas e ônibus.",
    sourceName: "NASA Cassini",
    sourceUrl: "https://science.nasa.gov/mission/cassini/",
  },
  easterEgg: {
    id: "sat-egg-pbd",
    titlePt: "O Dia em que a Terra Sorriu",
    hintPt:
      "Que sonda fotografou a Terra através dos anéis de Saturno em 2013?",
    revealPt:
      "Em 19/07/2013, a Cassini fotografou a Terra como um pontinho azul pálido sob a luz traseira dos anéis de Saturno.",
    sourceName: "NASA/JPL — Cassini",
    sourceUrl: "https://www.jpl.nasa.gov/missions/cassini-huygens/",
  },
  timeline: [
    {
      year: 1980,
      missionName: "Voyager 1",
      agency: "NASA/JPL",
      milestonePt: "Mostrou detalhes finos dos anéis e a névoa densa de Titã.",
      sourceName: "NASA Voyager",
      sourceUrl: "https://science.nasa.gov/mission/voyager/",
    },
    {
      year: 2004,
      missionName: "Cassini-Huygens",
      agency: "NASA/ESA",
      milestonePt:
        "Orbitou Saturno por 13 anos e pousou a sonda Huygens em Titã.",
      sourceName: "NASA Cassini",
      sourceUrl: "https://science.nasa.gov/mission/cassini/",
    },
    {
      year: 2017,
      missionName: "Grand Finale da Cassini",
      agency: "NASA/ESA",
      milestonePt:
        "Encerrou a missão entrando na atmosfera para evitar contaminação das luas.",
      sourceName: "ESA Cassini-Huygens",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens",
    },
  ],
};
