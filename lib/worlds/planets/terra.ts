import type { WorldProfile } from "../schema.ts";

export const TERRA_WORLD: WorldProfile = {
  id: "terra",
  slug: "terra",
  namePt: "Terra",
  surfaceMode: "solid-surface",
  surfaceModeLabelPt: "Superfície sólida · Biosfera protegida",
  landingMoons: ["lua"],
  recommendedMinigameId: "satelite-orbita",
  environment: {
    skyHex: "#1B4B9C",
    horizonHex: "#60A5FA",
    groundHex: "#2E8B57",
    craterHex: "#1E6F9F",
    rockHex: "#78909C",
    accentHex: "#4ADE80",
    lightingTintHex: "#FFF8EB",
    lightingIntensity: 2.0,
    atmosphereLabel: "78% nitrogênio, 21% oxigênio",
    temperatureRangePt: "-89 °C a +56 °C (média global ~15 °C)",
    gravityMs2: 9.81,
    gravityRatio: 1.0,
    terrainStyle: "biosphere-aurora",
    hasWater: true,
    hasAurora: true,
  },
  hazard: {
    id: "terra-clima-espacial",
    namePt: "Tempestades geomagnéticas no espaço próximo",
    severity: "moderado",
    metricLabel: "Magnetosfera e camada de ozônio nos protegem",
    descriptionPt:
      "Embora a superfície seja habitável, satélites e astronautas em órbita precisam de abrigo contra erupções solares.",
    mitigationTipPt:
      "Acompanhe o índice Kp e as erupções do GOES/NOAA no painel Hoje no Espaço.",
    sourceName: "NASA Science — Earth",
    sourceUrl: "https://science.nasa.gov/earth/",
  },
  uniqueCard: {
    headlinePt: "Único mundo conhecido com biosfera e água líquida superficial",
    summaryPt:
      "Placas tectônicas ativas, campo magnético global e atmosfera de oxigênio criam um equilíbrio singular no Sistema Solar.",
    highlightsPt: [
      "~71% da superfície é coberta por oceanos líquidos.",
      "Auroras polares brilham onde o vento solar encontra a magnetosfera.",
      "A Estação Espacial Internacional orbita a ~408 km a ~27.600 km/h.",
    ],
    sourceName: "NASA Science — Earth Facts",
    sourceUrl: "https://science.nasa.gov/earth/facts/",
  },
  missions: [
    {
      id: "ter-m1",
      titlePt: "Observar passagem da ISS",
      objectivePt:
        "Acompanhar o sobrevoo da Estação Espacial Internacional no céu.",
      actionLabelPt: "Rastrear ISS",
      xpReward: 20,
      factUnlockedPt:
        "A ISS completa cerca de 16 voltas ao redor da Terra por dia, com tripulação contínua desde novembro de 2000.",
      sourceName: "NASA ISS",
      sourceUrl: "https://www.nasa.gov/international-space-station/",
    },
    {
      id: "ter-m2",
      titlePt: "Registrar aurora boreal",
      objectivePt: "Fotografar cortinas verdes e violetas na alta atmosfera.",
      actionLabelPt: "Capturar aurora",
      xpReward: 20,
      factUnlockedPt:
        "O tom verde das auroras surge quando partículas solares excitam átomos de oxigênio a ~100–300 km.",
      sourceName: "NASA Science — Auroras",
      sourceUrl: "https://science.nasa.gov/sun/auroras/",
    },
    {
      id: "ter-m3",
      titlePt: "Medir proteção da biosfera",
      objectivePt: "Comparar o albedo de oceanos, nuvens e florestas.",
      actionLabelPt: "Ler albedo",
      xpReward: 20,
      factUnlockedPt:
        "A Terra reflete cerca de 30% da luz solar incidente de volta ao espaço (albedo ~0,30).",
      sourceName: "NASA Earth Observatory",
      sourceUrl: "https://science.nasa.gov/earth/facts/",
    },
  ],
  collectible: {
    id: "ter-col-emblema-iss",
    namePt: "Selo Orbital da Biosfera",
    descriptionPt: "Registro simbólico da Terra vista de ~400 km de altitude.",
    scientificNotePt:
      "A atmosfera inteira onde vivemos é uma película finíssima comparada ao diâmetro de 12.742 km do planeta.",
    sourceName: "NASA Earth",
    sourceUrl: "https://science.nasa.gov/earth/",
  },
  easterEgg: {
    id: "ter-egg-pbd",
    titlePt: "Pálido Ponto Azul (1990)",
    hintPt:
      "A que distância real a Voyager 1 tirou a foto mais famosa da Terra?",
    revealPt:
      "Em 14/02/1990, a Voyager 1 registrou a Terra como menos de 1 pixel a cerca de 40 UA (~6 bilhões de km) — antes de cruzar a heliopausa em 2012 (~122 UA).",
    sourceName: "NASA/JPL — Pale Blue Dot",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
  },
  timeline: [
    {
      year: 1968,
      missionName: "Apollo 8 (Earthrise)",
      agency: "NASA",
      milestonePt:
        "Primeira fotografia humana da Terra nascendo sobre o horizonte lunar.",
      sourceName: "NASA Apollo 8",
      sourceUrl: "https://www.nasa.gov/mission/apollo-8/",
    },
    {
      year: 1998,
      missionName: "Estação Espacial Internacional",
      agency: "NASA/ESA/JAXA/CSA/Roscosmos",
      milestonePt: "Início da montagem do maior laboratório orbital humano.",
      sourceName: "NASA ISS",
      sourceUrl: "https://www.nasa.gov/international-space-station/",
    },
    {
      year: 2006,
      missionName: "Marcos Pontes (Missão Centenário)",
      agency: "AEB/INPE",
      milestonePt:
        "Primeiro astronauta brasileiro a ir ao espaço e operar experimentos na ISS.",
      sourceName: "NASA / AEB",
      sourceUrl: "https://www.nasa.gov/international-space-station/",
    },
  ],
};
