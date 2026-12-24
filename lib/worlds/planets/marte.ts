import type { WorldProfile } from "../schema.ts";

export const MARTE_WORLD: WorldProfile = {
  id: "marte",
  slug: "marte",
  namePt: "Marte",
  surfaceMode: "solid-surface",
  surfaceModeLabelPt: "Superfície sólida · Deserto frio de poeira",
  recommendedMinigameId: "radar-asteroides",
  environment: {
    skyHex: "#3B1822",
    horizonHex: "#C2593E",
    groundHex: "#C95E3E",
    craterHex: "#87331C",
    rockHex: "#E89272",
    accentHex: "#FFB830",
    lightingTintHex: "#FFDCC2",
    lightingIntensity: 1.9,
    atmosphereLabel: "95% CO₂ (~0,6% da pressão terrestre)",
    temperatureRangePt: "-125 °C a +20 °C (média ~-65 °C)",
    gravityMs2: 3.72,
    gravityRatio: 0.38,
    terrainStyle: "martian-canyon",
    hasDustStorm: true,
  },
  hazard: {
    id: "marte-poeira",
    namePt: "Tempestades globais de poeira e baixa pressão",
    severity: "alto",
    metricLabel: "~6 mbar de pressão · nuvens finas de óxido de ferro",
    descriptionPt:
      "Tempestades sazonais podem cobrir o planeta inteiro e reduzir drasticamente a luz solar sobre painéis.",
    mitigationTipPt:
      "Rovers nucleares (Curiosity/Perseverance) operam mesmo durante tempestades que encerrem missões solares.",
    sourceName: "NASA Science — Mars Facts",
    sourceUrl: "https://science.nasa.gov/mars/facts/",
  },
  uniqueCard: {
    headlinePt:
      "Olympus Mons, Valles Marineris e o primeiro voo em outro planeta",
    summaryPt:
      "Lar do maior vulcão e de um dos maiores cânions do Sistema Solar, além do histórico helicóptero Ingenuity (72 voos).",
    highlightsPt: [
      "Olympus Mons tem ~21,9 km de altura — quase 2,5 vezes o Everest.",
      "Valles Marineris se estende por ~4.000 km.",
      "O helicóptero Ingenuity provou que é possível voar na atmosfera rarefeita marciana.",
    ],
    sourceName: "NASA Science — Mars",
    sourceUrl: "https://science.nasa.gov/mars/",
  },
  missions: [
    {
      id: "mar-m1",
      titlePt: "Planejar voo do drone Ingenuity",
      objectivePt:
        "Realizar reconhecimento aéreo de uma encosta antes do rover.",
      actionLabelPt: "Decolar drone",
      xpReward: 30,
      factUnlockedPt:
        "Projetado para apenas 5 voos de teste, o Ingenuity completou 72 voos entre 2021 e 2024.",
      sourceName: "NASA Ingenuity",
      sourceUrl:
        "https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/",
    },
    {
      id: "mar-m2",
      titlePt: "Selar tubo de amostra em Jezero",
      objectivePt:
        "Coletar rocha sedimentar de um antigo delta de rio marciano.",
      actionLabelPt: "Coletar amostra",
      xpReward: 25,
      factUnlockedPt:
        "A cratera Jezero abrigou um lago há mais de 3,5 bilhões de anos, tornando-se alvo de astrobiologia.",
      sourceName: "NASA Perseverance",
      sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    },
    {
      id: "mar-m3",
      titlePt: "Medir altura do Olympus Mons",
      objectivePt:
        "Comparar a escala do vulcão-escudo com montanhas terrestres.",
      actionLabelPt: "Altimetria orbital",
      xpReward: 25,
      factUnlockedPt:
        "A base do Olympus Mons tem cerca de 600 km de diâmetro — comparável à largura de um país médio.",
      sourceName: "NASA Science — Mars",
      sourceUrl: "https://science.nasa.gov/mars/facts/",
    },
  ],
  collectible: {
    id: "mar-col-tubo",
    namePt: "Tubo de Titânio de Jezero",
    descriptionPt:
      "Cápsula de amostra mineral semelhante às depositadas pelo Perseverance.",
    scientificNotePt:
      "Cada tubo é selado hermeticamente para preservar possíveis assinaturas químicas antigas.",
    sourceName: "NASA Perseverance",
    sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
  },
  easterEgg: {
    id: "mar-egg-ingenuity",
    titlePt: "Um pedaço do avião dos irmãos Wright",
    hintPt: "Que relíquia histórica da aviação viajou dentro do Ingenuity?",
    revealPt:
      "Sob o painel solar do Ingenuity havia um pequeno pedaço de tecido original da asa do Flyer I de 1903 dos irmãos Wright.",
    sourceName: "NASA/JPL — Ingenuity",
    sourceUrl: "https://www.jpl.nasa.gov/missions/ingenuity/",
  },
  timeline: [
    {
      year: 1976,
      missionName: "Viking 1 & 2",
      agency: "NASA",
      milestonePt:
        "Primeiros pousadores bem-sucedidos de longa duração em Marte.",
      sourceName: "NASA Viking",
      sourceUrl: "https://science.nasa.gov/mission/viking/",
    },
    {
      year: 2012,
      missionName: "Curiosity",
      agency: "NASA/JPL",
      milestonePt:
        "Confirmou que a cratera Gale teve condições antigas favoráveis à vida microbiana.",
      sourceName: "NASA Curiosity",
      sourceUrl: "https://science.nasa.gov/mission/msl-curiosity/",
    },
    {
      year: 2021,
      missionName: "Perseverance & Ingenuity",
      agency: "NASA/JPL",
      milestonePt:
        "Coletou amostras em Jezero e realizou o primeiro voo motorizado em outro mundo.",
      sourceName: "NASA Perseverance",
      sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    },
  ],
};
