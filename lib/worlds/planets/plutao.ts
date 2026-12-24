import type { WorldProfile } from "../schema.ts";

export const PLUTAO_WORLD: WorldProfile = {
  id: "plutao",
  slug: "plutao",
  namePt: "Plutão",
  surfaceMode: "solid-surface",
  surfaceModeLabelPt: "Planeta anão · Gelo de nitrogênio e água",
  recommendedMinigameId: "linha-do-tempo",
  environment: {
    skyHex: "#080B1A",
    horizonHex: "#5B7BB2",
    groundHex: "#C7A78B",
    craterHex: "#6A4331",
    rockHex: "#F4EFEA",
    accentHex: "#7DD3FC",
    lightingTintHex: "#E8F1FF",
    lightingIntensity: 1.75,
    atmosphereLabel: "Névoa tênue de nitrogênio, metano e CO",
    temperatureRangePt: "~-229 °C (média superficial)",
    gravityMs2: 0.62,
    gravityRatio: 0.063,
    terrainStyle: "nitrogen-heart",
    hasIceCrystals: true,
    hasNitrogenHeart: true,
  },
  hazard: {
    id: "plutao-tempo-frio",
    namePt: "Frio extremo e janela curta de sobrevoo",
    severity: "alto",
    metricLabel: "~39,5 UA · atraso de rádio ~4h30 só de ida",
    descriptionPt:
      "Qualquer missão rápida como a New Horizons tem poucas horas para apontar câmeras e gravar dados antes de passar direto.",
    mitigationTipPt:
      "Programação autônoma antecipada — não é possível comandar em tempo real com 9 horas de ida e volta de sinal.",
    sourceName: "NASA New Horizons",
    sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
  },
  uniqueCard: {
    headlinePt: "O famoso coração de gelo de nitrogênio (Sputnik Planitia)",
    summaryPt:
      "Plutão revelou montanhas de gelo de água tão duras quanto rocha, geleiras em movimento e uma fina névoa azulada.",
    highlightsPt: [
      "Sputnik Planitia é uma enorme bacia de gelo de nitrogênio sem crateras visíveis.",
      "Montanhas ao redor alcançam mais de 3.000 metros de altitude.",
      "Forma um sistema binário com sua grande lua Caronte.",
    ],
    sourceName: "NASA Science — Pluto Facts",
    sourceUrl: "https://science.nasa.gov/dwarf-planets/pluto/facts/",
  },
  missions: [
    {
      id: "plu-m1",
      titlePt: "Fotografar no tempo exato do sobrevoo",
      objectivePt: "Registrar o coração Sputnik Planitia na passagem rápida.",
      actionLabelPt: "Disparar câmera LORRI",
      xpReward: 30,
      factUnlockedPt:
        "A New Horizons cruzou Plutão a quase 50.000 km/h em 14 de julho de 2015 e levou ~16 meses para enviar todos os dados.",
      sourceName: "NASA New Horizons",
      sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
    },
    {
      id: "plu-m2",
      titlePt: "Estudar montanhas de gelo de água",
      objectivePt: "Analisar picos que funcionam como rocha dura a -229 °C.",
      actionLabelPt: "Medir relevo",
      xpReward: 25,
      factUnlockedPt:
        "O nitrogênio e o metano são moles o bastante para fluir como geleiras, enquanto o gelo de água sustenta montanhas altas.",
      sourceName: "NASA Science — Pluto",
      sourceUrl: "https://science.nasa.gov/dwarf-planets/pluto/",
    },
    {
      id: "plu-m3",
      titlePt: "Observar névoa azul de despedida",
      objectivePt:
        "Fotografar a atmosfera contra a luz do Sol após o sobrevoo.",
      actionLabelPt: "Capturar contre-jour",
      xpReward: 25,
      factUnlockedPt:
        "A fina atmosfera de Plutão cria camadas de névoa azul que se estendem por mais de 200 km acima do solo.",
      sourceName: "NASA New Horizons",
      sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
    },
  ],
  collectible: {
    id: "plu-col-coracao",
    namePt: "Mosaico de Sputnik Planitia",
    descriptionPt:
      "Registro de alta resolução da bacia poligonal de gelo de nitrogênio.",
    scientificNotePt:
      "Células de convecção lentas renovam constantemente o gelo liso no coração de Plutão.",
    sourceName: "NASA New Horizons",
    sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
  },
  easterEgg: {
    id: "plu-egg-tombaugh",
    titlePt: "As cinzas do descobridor a bordo",
    hintPt: "Que homenagem pessoal a New Horizons carregou até Plutão?",
    revealPt:
      "A sonda levou uma pequena cápsula com parte das cinzas de Clyde Tombaugh, que descobriu Plutão em 1930.",
    sourceName: "NASA New Horizons",
    sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
  },
  timeline: [
    {
      year: 1930,
      missionName: "Descoberta por Clyde Tombaugh",
      agency: "Observatório Lowell",
      milestonePt: "Identificado comparando placas fotográficas no céu.",
      sourceName: "NASA Science — Pluto",
      sourceUrl: "https://science.nasa.gov/dwarf-planets/pluto/",
    },
    {
      year: 2015,
      missionName: "New Horizons",
      agency: "NASA",
      milestonePt:
        "Primeiro e único sobrevoo revelando o coração de gelo e montanhas.",
      sourceName: "NASA New Horizons",
      sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
    },
  ],
};
