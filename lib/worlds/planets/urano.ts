import type { WorldProfile } from "../schema.ts";

export const URANO_WORLD: WorldProfile = {
  id: "urano",
  slug: "urano",
  namePt: "Urano",
  surfaceMode: "atmospheric-descent",
  surfaceModeLabelPt: "Sem superfície sólida · Descida atmosférica",
  recommendedMinigameId: "ordenar-planetas",
  environment: {
    skyHex: "#0F2B46",
    horizonHex: "#38BDF8",
    groundHex: "#7DD3FC",
    craterHex: "#0284C7",
    rockHex: "#E0F2FE",
    accentHex: "#FFFDF5",
    lightingTintHex: "#D8F4FF",
    lightingIntensity: 1.65,
    atmosphereLabel: "Hidrogênio, hélio e ~2% metano (sem chão sólido)",
    temperatureRangePt: "~-195 °C (mínimas até ~-224 °C)",
    gravityMs2: 8.69,
    gravityRatio: 0.89,
    terrainStyle: "tilted-ice-giant",
    hasRingsInSky: true,
    hasIceCrystals: true,
  },
  hazard: {
    id: "urano-inclinacao-frio",
    namePt: "Frio extremo e estações de 21 anos sem Sol",
    severity: "extremo",
    metricLabel: "Inclinação axial de 97,8°",
    descriptionPt:
      "Urano não tem superfície sólida e gira praticamente deitado sobre o plano orbital, causando invernos e verões polares de duas décadas.",
    mitigationTipPt:
      "Sobrevoo ou sonda atmosférica alimentada por gerador termelétrico (RTG), pois a luz solar é ~1/370 da Terra.",
    sourceName: "NASA Science — Uranus Facts",
    sourceUrl: "https://science.nasa.gov/uranus/facts/",
  },
  uniqueCard: {
    headlinePt: "O planeta que rola de lado ao redor do Sol",
    summaryPt:
      "Gigante de gelo azul-esverdeado cuja inclinação de ~98° faz cada polo passar ~42 anos seguidos no escuro e ~42 anos iluminado.",
    highlightsPt: [
      "Sem superfície sólida: apenas descida atmosférica.",
      "Possui 13 anéis escuros estreitos e 28 luas conhecidas.",
      "Foi visitado de perto apenas uma vez: Voyager 2 (1986).",
    ],
    sourceName: "NASA Science — Uranus",
    sourceUrl: "https://science.nasa.gov/uranus/",
  },
  missions: [
    {
      id: "ura-m1",
      titlePt: "Simular inclinação de 97,8°",
      objectivePt:
        "Verificar como os anéis ficam quase verticais no céu de Urano.",
      actionLabelPt: "Medir eixo axial",
      xpReward: 25,
      factUnlockedPt:
        "Astrônomos suspeitam que uma ou mais colisões gigantes no passado inclinaram Urano quase de lado.",
      sourceName: "NASA Science — Uranus",
      sourceUrl: "https://science.nasa.gov/uranus/facts/",
    },
    {
      id: "ura-m2",
      titlePt: "Analisar cor de metano",
      objectivePt:
        "Medir como o gás metano absorve luz vermelha e devolve tom ciano.",
      actionLabelPt: "Escanear atmosfera",
      xpReward: 25,
      factUnlockedPt:
        "Em 2024, novos estudos confirmaram que Urano e Netuno têm tons azuis mais próximos entre si do que as fotos antigas sugeriam.",
      sourceName: "ESA / Hubble — Uranus",
      sourceUrl: "https://www.esa.int/",
    },
    {
      id: "ura-m3",
      titlePt: "Acompanhar estações de 21 anos",
      objectivePt: "Calcular o tempo de exposição solar de um polo uraniano.",
      actionLabelPt: "Simular órbita",
      xpReward: 25,
      factUnlockedPt:
        "Um ano em Urano dura cerca de 84 anos terrestres; por isso cada estação se estende por ~21 anos.",
      sourceName: "NASA NSSDC — Uranus",
      sourceUrl:
        "https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html",
    },
  ],
  collectible: {
    id: "ura-col-giroscopio",
    namePt: "Giroscópio de 98°",
    descriptionPt:
      "Modelo didático representando o eixo quase deitado de Urano.",
    scientificNotePt:
      "O campo magnético de Urano também é fortemente inclinado (~59°) e deslocado do centro do planeta.",
    sourceName: "NASA Voyager 2",
    sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
  },
  easterEgg: {
    id: "ura-egg-shakespeare",
    titlePt: "Luas com nomes literários",
    hintPt: "De que autor vêm nomes como Miranda, Titânia, Oberon e Ariel?",
    revealPt:
      "Em vez da mitologia greco-romana usada nos outros planetas, as luas de Urano recebem nomes de personagens de Shakespeare e Alexander Pope.",
    sourceName: "NASA Science — Uranus Moons",
    sourceUrl: "https://science.nasa.gov/uranus/moons/",
  },
  timeline: [
    {
      year: 1781,
      missionName: "Descoberta por telescópio",
      agency: "William Herschel",
      milestonePt:
        "Primeiro planeta descoberto com o uso de telescópio na história.",
      sourceName: "NASA Science — Uranus",
      sourceUrl: "https://science.nasa.gov/uranus/",
    },
    {
      year: 1986,
      missionName: "Voyager 2",
      agency: "NASA/JPL",
      milestonePt:
        "Única missão espacial a sobrevoar Urano, descobrindo novas luas e anéis.",
      sourceName: "NASA Voyager 2",
      sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
    },
  ],
};
