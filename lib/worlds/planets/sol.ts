import type { WorldProfile } from "../schema.ts";

export const SOL_WORLD: WorldProfile = {
  id: "sol",
  slug: "sol",
  namePt: "Sol",
  surfaceMode: "solar-flyby",
  surfaceModeLabelPt: "Sem superfície sólida · Sobrevoo da coroa",
  recommendedMinigameId: "qual-e-maior",
  environment: {
    skyHex: "#2B1108",
    horizonHex: "#FF7A4D",
    groundHex: "#FFB830",
    craterHex: "#FF6B3D",
    rockHex: "#FFF3B0",
    accentHex: "#FFFDF5",
    lightingTintHex: "#FFE4B5",
    lightingIntensity: 2.3,
    atmosphereLabel: "Fotosfera, cromosfera e coroa de plasma",
    temperatureRangePt: "~5.500 °C (fotosfera) · >1 milhão °C (coroa)",
    gravityMs2: 274,
    gravityRatio: 27.9,
    terrainStyle: "solar-corona",
    hasLava: true,
  },
  hazard: {
    id: "sol-calor-plasma",
    namePt: "Calor extremo e radiação da coroa solar",
    severity: "extremo",
    metricLabel: "~1.400 °C no escudo térmico da Parker Probe",
    descriptionPt:
      "O Sol não possui chão sólido: é uma esfera de plasma incandescente com vento solar, erupções e ejeções de massa coronal.",
    mitigationTipPt:
      "A Parker Solar Probe usa um escudo de carbono composto de 11,4 cm de espessura mantido sempre voltado ao Sol.",
    sourceName: "NASA Parker Solar Probe",
    sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
  },
  uniqueCard: {
    headlinePt: "99,86% da massa de todo o Sistema Solar",
    summaryPt:
      "Uma estrela anã amarela (G2V) que funde ~600 milhões de toneladas de hidrogênio por segundo em seu núcleo.",
    highlightsPt: [
      "Sem superfície sólida: sobrevoo apenas em órbita protegida.",
      "A luz solar leva cerca de 8 min 20 s para chegar à Terra.",
      "A coroa solar é centenas de vezes mais quente que a fotosfera.",
    ],
    sourceName: "NASA Science — Sun Facts",
    sourceUrl: "https://science.nasa.gov/sun/facts/",
  },
  missions: [
    {
      id: "sol-m1",
      titlePt: "Medir temperatura coronal",
      objectivePt: "Registrar dados de plasma de alta energia no sobrevoo.",
      actionLabelPt: "Coletar leitura coronal",
      xpReward: 25,
      factUnlockedPt:
        "A sonda Parker já mergulhou dentro da atmosfera externa solar (superfície de Alfvén).",
      sourceName: "NASA Parker Solar Probe",
      sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
    },
    {
      id: "sol-m2",
      titlePt: "Monitorar erupções solares",
      objectivePt: "Classificar rajadas de raios X nas classes C, M e X.",
      actionLabelPt: "Analisar espectro",
      xpReward: 25,
      factUnlockedPt:
        "Erupções classe X são as mais intensas e podem perturbar satélites e comunicações de rádio na Terra.",
      sourceName: "NASA Solar Dynamics Observatory",
      sourceUrl: "https://science.nasa.gov/mission/sdo/",
    },
    {
      id: "sol-m3",
      titlePt: "Mapear polos solares",
      objectivePt:
        "Observar regiões polares inclinadas com a órbita do Solar Orbiter.",
      actionLabelPt: "Capturar polos",
      xpReward: 25,
      factUnlockedPt:
        "Os polos do Sol governam o ciclo magnético de aproximadamente 11 anos que inverte a polaridade solar.",
      sourceName: "ESA Solar Orbiter",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/Solar_Orbiter",
    },
  ],
  collectible: {
    id: "sol-col-espectro",
    namePt: "Prisma de Fraunhofer (Espectro Solar)",
    descriptionPt:
      "Registro das linhas escuras de absorção química da luz solar.",
    scientificNotePt:
      "O hélio foi identificado pela primeira vez no espectro solar (1868) antes de ser isolado na Terra.",
    sourceName: "NASA Science — Sun",
    sourceUrl: "https://science.nasa.gov/sun/",
  },
  easterEgg: {
    id: "sol-egg-hubble",
    titlePt: "A estrela mais próxima vista de perto",
    hintPt: "Que sonda foi desenhada para 'tocar o Sol'?",
    revealPt:
      "A Parker Solar Probe é o objeto mais rápido já construído pela humanidade, superando 635.000 km/h nos periélios solares.",
    sourceName: "NASA/JPL — Parker Records",
    sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
  },
  timeline: [
    {
      year: 1995,
      missionName: "SOHO",
      agency: "ESA/NASA",
      milestonePt:
        "Passou a vigiar continuamente o Sol e descobriu milhares de cometas rasantes.",
      sourceName: "ESA SOHO",
      sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/SOHO",
    },
    {
      year: 2018,
      missionName: "Parker Solar Probe",
      agency: "NASA",
      milestonePt:
        "Lançada para atravessar repetidamente a coroa solar em alta velocidade.",
      sourceName: "NASA Parker",
      sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
    },
    {
      year: 2020,
      missionName: "Solar Orbiter",
      agency: "ESA/NASA",
      milestonePt:
        "Enviou as primeiras imagens de perto dos polos e 'fogueiras' solares.",
      sourceName: "ESA Solar Orbiter",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/Solar_Orbiter",
    },
  ],
};
