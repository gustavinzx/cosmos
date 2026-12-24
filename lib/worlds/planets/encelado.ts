import type { WorldProfile } from "../schema.ts";

export const ENCELADO_WORLD: WorldProfile = {
  id: "encelado",
  slug: "encelado",
  namePt: "Encélado",
  parentWorldId: "saturno",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Saturno · Plumas oceânicas",
  recommendedMinigameId: "memoria-cosmica",
  environment: {
    skyHex: "#091224",
    horizonHex: "#6BC4E8",
    groundHex: "#E8F6FF",
    craterHex: "#7FB9D6",
    rockHex: "#FFFFFF",
    accentHex: "#7DD3FC",
    lightingTintHex: "#F0FAFF",
    lightingIntensity: 2.0,
    atmosphereLabel: "Plumas locais de vapor d'água e gelo",
    temperatureRangePt: "~-201 °C (superfície média)",
    gravityMs2: 0.113,
    gravityRatio: 0.0115,
    terrainStyle: "cryo-plumes",
    hasIceCrystals: true,
    hasPlumes: true,
    hasRingsInSky: true,
    parentPlanetInSkyHex: "#DEC48E",
  },
  hazard: {
    id: "encelado-crio",
    namePt: "Frio extremo e gravidade quase nula (~0,01 g)",
    severity: "alto",
    metricLabel: "Microgravidade: 1% da gravidade terrestre",
    descriptionPt:
      "Pequenas fissuras no polo sul lançam jatos de gelo e água diretamente para o espaço, formando o anel E de Saturno.",
    mitigationTipPt:
      "Ancoragem firme na crosta para não flutuar para fora da superfície ao caminhar.",
    sourceName: "NASA Science — Enceladus",
    sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
  },
  uniqueCard: {
    headlinePt: "Jatos de água do oceano oculto alimentam um anel de Saturno",
    summaryPt:
      "Com apenas ~500 km de diâmetro, Encélado reflete quase toda a luz solar e expulsa amostras gratuitas do seu oceano interno.",
    highlightsPt: [
      "As 'listras de tigre' no polo sul expelem plumas de vapor, sais e orgânicos.",
      "A Cassini atravessou as plumas e confirmou hidrogênio molecular.",
      "É um dos mundos mais reflexivos (maior albedo) do Sistema Solar.",
    ],
    sourceName: "NASA Science — Enceladus",
    sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
  },
  missions: [
    {
      id: "enc-m1",
      titlePt: "Coletar amostra na pluma sul",
      objectivePt: "Atravessar o jato de gelo para registrar sais e sílica.",
      actionLabelPt: "Amostrar pluma",
      xpReward: 30,
      factUnlockedPt:
        "A Cassini detectou nanopartículas de sílica que sugerem atividade hidrotermal no fundo do oceano de Encélado.",
      sourceName: "NASA Cassini",
      sourceUrl: "https://science.nasa.gov/mission/cassini/",
    },
    {
      id: "enc-m2",
      titlePt: "Medir albedo da neve cósmica",
      objectivePt: "Registrar quanta luz solar é refletida pela crosta branca.",
      actionLabelPt: "Ler albedo",
      xpReward: 20,
      factUnlockedPt:
        "Por ser tão brilhante, Encélado permanece ainda mais frio do que outros corpos à mesma distância do Sol.",
      sourceName: "NASA Science — Enceladus",
      sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
    },
    {
      id: "enc-m3",
      titlePt: "Mapear as listras de tigre",
      objectivePt:
        "Localizar as quatro fraturas quentes principais do polo sul.",
      actionLabelPt: "Escanear fraturas",
      xpReward: 25,
      factUnlockedPt:
        "As quatro fraturas principais são apelidadas de Alexandria, Cairo, Bagdá e Damasco.",
      sourceName: "NASA/JPL — Enceladus",
      sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
    },
  ],
  collectible: {
    id: "enc-col-pluma",
    namePt: "Grão de Gelo do Anel E",
    descriptionPt: "Partícula lançada pelas listras de tigre ao espaço.",
    scientificNotePt:
      "Cada vez que a pluma entra em erupção, abastece diretamente o anel externo E de Saturno.",
    sourceName: "NASA Cassini",
    sourceUrl: "https://science.nasa.gov/mission/cassini/",
  },
  easterEgg: {
    id: "enc-egg-fountain",
    titlePt: "Neve eterna sobre si mesma",
    hintPt: "De onde vem o brilho impecável da superfície de Encélado?",
    revealPt:
      "Parte do gelo lançado pelas plumas escapa para o anel E, mas outra fração cai de volta como neve fresquíssima renovando o brilho da lua.",
    sourceName: "NASA Science — Enceladus",
    sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
  },
  timeline: [
    {
      year: 2005,
      missionName: "Cassini (Descoberta das plumas)",
      agency: "NASA/ESA",
      milestonePt:
        "Detectou o campo magnético perturbado e fotografou os jatos no polo sul.",
      sourceName: "NASA Cassini",
      sourceUrl: "https://science.nasa.gov/mission/cassini/",
    },
    {
      year: 2015,
      missionName: "Cassini (Mergulho E21)",
      agency: "NASA/ESA",
      milestonePt:
        "Passou a apenas ~49 km das plumas analisando a química do oceano oculto.",
      sourceName: "NASA/JPL — Cassini",
      sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
    },
  ],
};
