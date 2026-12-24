import type { WorldProfile } from "../schema.ts";

export const TITA_WORLD: WorldProfile = {
  id: "tita",
  slug: "tita",
  namePt: "Titã",
  parentWorldId: "saturno",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Saturno · Lagos de metano",
  recommendedMinigameId: "qual-e-maior",
  environment: {
    skyHex: "#3E2610",
    horizonHex: "#C97D32",
    groundHex: "#A86D38",
    craterHex: "#4D321D",
    rockHex: "#E3A76A",
    accentHex: "#FFB830",
    lightingTintHex: "#FFD49E",
    lightingIntensity: 1.5,
    atmosphereLabel: "~95% nitrogênio, ~5% metano (1,45 bar)",
    temperatureRangePt: "~-179 °C na superfície",
    gravityMs2: 1.35,
    gravityRatio: 0.138,
    terrainStyle: "methane-lakes",
    hasMethaneLakes: true,
    hasRingsInSky: true,
    parentPlanetInSkyHex: "#DEC48E",
  },
  hazard: {
    id: "tita-frio-metano",
    namePt: "Frio extremo e neblina alaranjada densa",
    severity: "alto",
    metricLabel: "~-179 °C · pressão 1,45x a da Terra",
    descriptionPt:
      "A atmosfera espessa bloqueia a luz visível, e o frio congela a água como rocha dura enquanto o metano vira líquido.",
    mitigationTipPt:
      "A baixa gravidade (1/7 g) e o ar denso tornam o voo de aeronaves como o octocóptero Dragonfly muito eficiente.",
    sourceName: "NASA Science — Titan",
    sourceUrl: "https://science.nasa.gov/saturn/moons/titan/",
  },
  uniqueCard: {
    headlinePt:
      "Única lua com atmosfera espessa e rios, chuvas e lagos líquidos",
    summaryPt:
      "Maior que Mercúrio, Titã tem um ciclo completo de chuva, rios e mares — mas de metano e etano líquidos em vez de água.",
    highlightsPt: [
      "A sonda europeia Huygens realizou o pouso mais distante da história (2005).",
      "Mares como Kraken Mare e Ligeia Mare ficam no hemisfério norte.",
      "A futura missão Dragonfly (NASA) voará sobre dunas de hidrocarbonetos.",
    ],
    sourceName: "ESA Huygens / NASA Titan",
    sourceUrl: "https://science.nasa.gov/saturn/moons/titan/",
  },
  missions: [
    {
      id: "tit-m1",
      titlePt: "Localizar pouso da sonda Huygens",
      objectivePt: "Registrar imagens das pedras arredondadas de gelo de água.",
      actionLabelPt: "Visitar sítio Huygens",
      xpReward: 25,
      factUnlockedPt:
        "A Huygens desceu de paraquedas por mais de 2 horas e enviou fotos reais do solo de Titã em janeiro de 2005.",
      sourceName: "ESA Huygens",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens/Huygens_probe",
    },
    {
      id: "tit-m2",
      titlePt: "Medir margem do Kraken Mare",
      objectivePt:
        "Analisar a superfície escura e lisa do maior mar de metano de Titã.",
      actionLabelPt: "Amostrar metano",
      xpReward: 25,
      factUnlockedPt: "Kraken Mare tem área maior que o Mar Cáspio da Terra.",
      sourceName: "NASA Cassini",
      sourceUrl: "https://science.nasa.gov/mission/cassini/",
    },
    {
      id: "tit-m3",
      titlePt: "Simular decolagem da Dragonfly",
      objectivePt: "Testar sustentação no ar denso e baixa gravidade de Titã.",
      actionLabelPt: "Testar rotores",
      xpReward: 30,
      factUnlockedPt:
        "Por causa da combinação de ar 4x mais denso e baixa gravidade, seria muito mais fácil voar em Titã do que na Terra.",
      sourceName: "NASA Dragonfly",
      sourceUrl: "https://science.nasa.gov/mission/dragonfly/",
    },
  ],
  collectible: {
    id: "tit-col-huygens",
    namePt: "Seixo de Gelo de Titã",
    descriptionPt:
      "Bloco de gelo de água polido por antigas enchentes de metano líquido.",
    scientificNotePt:
      "A -179 °C, o gelo de água se comporta mecanicamente como pedra granítica.",
    sourceName: "ESA Huygens",
    sourceUrl:
      "https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens",
  },
  easterEgg: {
    id: "tit-egg-fly",
    titlePt: "Voando com asas de papelão",
    hintPt: "Seria possível um ser humano voar em Titã batendo asas?",
    revealPt:
      "Físicos estimam que, com asas presas aos braços e dentro de um traje aquecido, a gravidade fraca e o ar denso permitiriam voar.",
    sourceName: "NASA Science — Titan",
    sourceUrl: "https://science.nasa.gov/saturn/moons/titan/",
  },
  timeline: [
    {
      year: 2005,
      missionName: "Huygens (Cassini-Huygens)",
      agency: "ESA/NASA",
      milestonePt: "Primeiro pouso em uma lua do Sistema Solar externo.",
      sourceName: "ESA Huygens",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens",
    },
    {
      year: 2028,
      missionName: "Dragonfly (prevista)",
      agency: "NASA",
      milestonePt:
        "Drone nuclear planejado para explorar dunas e crateras de Titã.",
      sourceName: "NASA Dragonfly",
      sourceUrl: "https://science.nasa.gov/mission/dragonfly/",
    },
  ],
};
