import type { WorldProfile } from "../schema.ts";

export const GANIMEDES_WORLD: WorldProfile = {
  id: "ganimedes",
  slug: "ganimedes",
  namePt: "Ganimedes",
  parentWorldId: "jupiter",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Júpiter · Magnetosfera própria",
  recommendedMinigameId: "qual-e-maior",
  environment: {
    skyHex: "#101830",
    horizonHex: "#6282B8",
    groundHex: "#9DA3AD",
    craterHex: "#5B606E",
    rockHex: "#DCE2EC",
    accentHex: "#7DD3FC",
    lightingTintHex: "#E8F0FF",
    lightingIntensity: 1.85,
    atmosphereLabel: "Exosfera tênue de oxigênio",
    temperatureRangePt: "-203 °C a -113 °C",
    gravityMs2: 1.43,
    gravityRatio: 0.146,
    terrainStyle: "magnetosphere-ice",
    hasIceCrystals: true,
    hasAurora: true,
    parentPlanetInSkyHex: "#C98F63",
  },
  hazard: {
    id: "ganimedes-frio-rad",
    namePt: "Frio criogênico e radiação atenuada",
    severity: "alto",
    metricLabel: "Única lua conhecida com magnetosfera intrínseca",
    descriptionPt:
      "Embora sua magnetosfera desvie parte da radiação de Júpiter, as temperaturas seguem abaixo de -110 °C.",
    mitigationTipPt:
      "Aquecimento contínuo de baterias e eletrônica com isolamento multicamada.",
    sourceName: "NASA Science — Ganymede",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/",
  },
  uniqueCard: {
    headlinePt: "A maior lua do Sistema Solar — maior que o planeta Mercúrio",
    summaryPt:
      "Com ~5.268 km de diâmetro, Ganimedes também é o único satélite natural conhecido que gera seu próprio campo magnético.",
    highlightsPt: [
      "Possui auroras em faixas moldadas pela própria magnetosfera.",
      "Combina regiões escuras antigas com faixas claras mais jovens.",
      "Será a primeira lua fora da Terra a ser orbitada por uma nave (JUICE, ESA).",
    ],
    sourceName: "NASA Science — Ganymede",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/",
  },
  missions: [
    {
      id: "gan-m1",
      titlePt: "Mapear magnetosfera lunar",
      objectivePt:
        "Registrar linhas de campo magnético próprias dentro do campo de Júpiter.",
      actionLabelPt: "Ler magnetômetro",
      xpReward: 25,
      factUnlockedPt:
        "O campo magnético de Ganimedes sugere um núcleo metálico líquido ativo em seu interior.",
      sourceName: "NASA Galileo",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      id: "gan-m2",
      titlePt: "Observar auroras de oxigênio",
      objectivePt:
        "Acompanhar o deslocamento das faixas aurorais causadas pelo oceano salgado.",
      actionLabelPt: "Medir auroras",
      xpReward: 25,
      factUnlockedPt:
        "O Hubble usou o leve balanço das auroras de Ganimedes para confirmar evidências de um oceano subterrâneo.",
      sourceName: "NASA Hubble",
      sourceUrl: "https://science.nasa.gov/mission/hubble/",
    },
    {
      id: "gan-m3",
      titlePt: "Preparar órbita da JUICE",
      objectivePt:
        "Simular inserção orbital ao redor da maior lua do Sistema Solar.",
      actionLabelPt: "Validar rota JUICE",
      xpReward: 25,
      factUnlockedPt:
        "A missão europeia JUICE tem previsão de entrar em órbita de Ganimedes na década de 2030.",
      sourceName: "ESA JUICE",
      sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    },
  ],
  collectible: {
    id: "gan-col-bussola",
    namePt: "Bússola de Campo Joviano",
    descriptionPt:
      "Instrumento didático registrando a magnetosfera única de Ganimedes.",
    scientificNotePt:
      "Nenhuma outra lua conhecida no Sistema Solar produz campo magnético global próprio.",
    sourceName: "NASA Science — Ganymede",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/",
  },
  easterEgg: {
    id: "gan-egg-size",
    titlePt: "Se orbitasse o Sol sozinha",
    hintPt: "Que planeta rochoso é menor em diâmetro que Ganimedes?",
    revealPt:
      "Ganimedes (~5.268 km) supera Mercúrio (~4.879 km) em diâmetro, sendo classificada como lua apenas por orbitar Júpiter.",
    sourceName: "NASA NSSDC",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
  },
  timeline: [
    {
      year: 1996,
      missionName: "Galileo",
      agency: "NASA",
      milestonePt: "Descobriu a magnetosfera intrínseca de Ganimedes.",
      sourceName: "NASA Galileo",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      year: 2021,
      missionName: "Juno (Sobrevoo próximo)",
      agency: "NASA",
      milestonePt:
        "Registrou imagens de alta resolução do terreno sulcado e crateras.",
      sourceName: "NASA Juno",
      sourceUrl: "https://science.nasa.gov/mission/juno/",
    },
    {
      year: 2023,
      missionName: "JUICE",
      agency: "ESA",
      milestonePt:
        "Lançada rumo a Júpiter para orbitar Ganimedes no fim da missão.",
      sourceName: "ESA JUICE",
      sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    },
  ],
};
