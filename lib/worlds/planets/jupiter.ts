import type { WorldProfile } from "../schema.ts";

export const JUPITER_WORLD: WorldProfile = {
  id: "jupiter",
  slug: "jupiter",
  namePt: "Júpiter",
  surfaceMode: "atmospheric-descent",
  surfaceModeLabelPt: "Sem superfície sólida · Descida atmosférica",
  landingMoons: ["io", "europa", "ganimedes"],
  recommendedMinigameId: "qual-e-maior",
  environment: {
    skyHex: "#3A2218",
    horizonHex: "#D98A5C",
    groundHex: "#C98F63",
    craterHex: "#9A5233",
    rockHex: "#F3D3AC",
    accentHex: "#FFB830",
    lightingTintHex: "#FFE4C2",
    lightingIntensity: 1.75,
    atmosphereLabel: "~90% hidrogênio, ~10% hélio (sem chão sólido)",
    temperatureRangePt:
      "~-110 °C no topo das nuvens (cresce com a profundidade)",
    gravityMs2: 24.79,
    gravityRatio: 2.53,
    terrainStyle: "gas-descent",
  },
  hazard: {
    id: "jupiter-radiacao",
    namePt: "Radiação extrema e ausência de superfície sólida",
    severity: "extremo",
    metricLabel: "Cinturões de radiação mais intensos do Sistema Solar",
    descriptionPt:
      "Não existe solo para pousar: uma sonda que desce é lentamente esmagada e vaporizada pela pressão crescente.",
    mitigationTipPt:
      "A Juno usa um cofre de titânio de ~1 cm para proteger a eletrônica da radiação intensa durante passagens rápidas.",
    sourceName: "NASA Juno",
    sourceUrl: "https://science.nasa.gov/mission/juno/",
  },
  uniqueCard: {
    headlinePt:
      "O maior planeta — sem solo firme, com a Grande Mancha Vermelha",
    summaryPt:
      "Mais de duas vezes mais massivo que todos os outros planetas juntos, com o dia mais curto (~9h56) e luas oceânicas fascinantes.",
    highlightsPt: [
      "Sem superfície sólida: a exploração ocorre por descida atmosférica ou pouso nas luas.",
      "A Grande Mancha Vermelha é um anticiclone maior que a Terra observado há séculos.",
      "As luas Io, Europa e Ganimedes formam um destino completo de pouso.",
    ],
    sourceName: "NASA Science — Jupiter Facts",
    sourceUrl: "https://science.nasa.gov/jupiter/facts/",
  },
  missions: [
    {
      id: "jup-m1",
      titlePt: "Simular descida atmosférica Galileo",
      objectivePt:
        "Atravessar faixas de amônia registrando pressão e temperatura.",
      actionLabelPt: "Soltar sonda atmosférica",
      xpReward: 30,
      factUnlockedPt:
        "Em dezembro de 1995, a sonda atmosférica Galileo transmitiu por ~58 minutos descendo pelas nuvens até perder contato sob pressão extrema.",
      sourceName: "NASA Galileo Probe",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      id: "jup-m2",
      titlePt: "Medir a Grande Mancha Vermelha",
      objectivePt: "Estimar ventos de borda do anticiclone gigante.",
      actionLabelPt: "Analisar vórtice",
      xpReward: 25,
      factUnlockedPt:
        "A tempestade tem ventos de mais de 430 km/h e profundidade de centenas de quilômetros, segundo dados da Juno.",
      sourceName: "NASA Juno",
      sourceUrl: "https://science.nasa.gov/mission/juno/",
    },
    {
      id: "jup-m3",
      titlePt: "Mapear cinturões de radiação",
      objectivePt: "Traçar rota segura para sobrevoar Io, Europa e Ganimedes.",
      actionLabelPt: "Calibrar escudo",
      xpReward: 25,
      factUnlockedPt:
        "O campo magnético de Júpiter é cerca de 20.000 vezes mais forte que o da Terra no momento dipolar.",
      sourceName: "NASA Science — Jupiter",
      sourceUrl: "https://science.nasa.gov/jupiter/",
    },
  ],
  collectible: {
    id: "jup-col-sonda",
    namePt: "Cápsula Barométrica Galileo",
    descriptionPt:
      "Registro simbólico da histórica descida de 58 min nas nuvens de Júpiter.",
    scientificNotePt:
      "Os dados da sonda Galileo mostraram ventos mais fortes e menos água local do que previsto antes da entrada.",
    sourceName: "NASA Galileo",
    sourceUrl: "https://science.nasa.gov/mission/galileo/",
  },
  easterEgg: {
    id: "jup-egg-juno",
    titlePt: "Três passageiros de alumínio na Juno",
    hintPt: "Quais figuras históricas viajaram a bordo da sonda Juno em 2011?",
    revealPt:
      "A Juno levou três miniaturas LEGO de alumínio representando Galileu Galilei, o deus romano Júpiter e a deusa Juno.",
    sourceName: "NASA/JPL — Juno Spacecraft",
    sourceUrl: "https://www.jpl.nasa.gov/missions/juno/",
  },
  timeline: [
    {
      year: 1979,
      missionName: "Voyager 1 & 2",
      agency: "NASA/JPL",
      milestonePt:
        "Descobriram os anéis tênues de Júpiter e vulcanismo ativo em Io.",
      sourceName: "NASA Voyager",
      sourceUrl: "https://science.nasa.gov/mission/voyager/",
    },
    {
      year: 1995,
      missionName: "Galileo",
      agency: "NASA",
      milestonePt:
        "Primeiro orbitador joviano e histórica sonda atmosférica de descida.",
      sourceName: "NASA Galileo",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      year: 2016,
      missionName: "Juno",
      agency: "NASA",
      milestonePt:
        "Estuda os polos, o interior profundo e as luas galileanas de perto.",
      sourceName: "NASA Juno",
      sourceUrl: "https://science.nasa.gov/mission/juno/",
    },
  ],
};
