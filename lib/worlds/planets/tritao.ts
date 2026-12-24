import type { WorldProfile } from "../schema.ts";

export const TRITAO_WORLD: WorldProfile = {
  id: "tritao",
  slug: "tritao",
  namePt: "Tritão",
  parentWorldId: "netuno",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Netuno · Gêiseres de nitrogênio",
  recommendedMinigameId: "memoria-cosmica",
  environment: {
    skyHex: "#0B1126",
    horizonHex: "#486CA8",
    groundHex: "#C7BAC4",
    craterHex: "#6F6478",
    rockHex: "#EAE2E8",
    accentHex: "#7DD3FC",
    lightingTintHex: "#DCEBFF",
    lightingIntensity: 1.7,
    atmosphereLabel: "Atmosfera muito fina de nitrogênio",
    temperatureRangePt: "~-235 °C na superfície",
    gravityMs2: 0.78,
    gravityRatio: 0.08,
    terrainStyle: "nitrogen-geysers",
    hasIceCrystals: true,
    hasPlumes: true,
    parentPlanetInSkyHex: "#3B6CE8",
  },
  hazard: {
    id: "tritao-frio-geiser",
    namePt: "Frio criogênico extremo e gêiseres escuros",
    severity: "alto",
    metricLabel: "~-235 °C · apenas 38 K acima do zero absoluto",
    descriptionPt:
      "Um dos lugares mais frios já medidos no Sistema Solar, com erupções escuras de gás nitrogênio e poeira congelada.",
    mitigationTipPt:
      "Isolamento criogênico máximo e monitoramento de jatos sazonais iluminados pelo Sol.",
    sourceName: "NASA Science — Triton",
    sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
  },
  uniqueCard: {
    headlinePt: "Lua retrógrada com gêiseres de nitrogênio líquido",
    summaryPt:
      "Maior lua de Netuno, quase certamente um antigo objeto do Cinturão de Kuiper capturado pela gravidade do planeta.",
    highlightsPt: [
      "Orbita no sentido oposto à rotação de Netuno.",
      "Plumas sobem até ~8 km de altitude e são levadas por ventos altos.",
      "Apresenta textura peculiar apelidada de 'casca de melão cantalupo'.",
    ],
    sourceName: "NASA Science — Triton",
    sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
  },
  missions: [
    {
      id: "tri-m1",
      titlePt: "Observar gêiser de nitrogênio",
      objectivePt: "Medir a altura e direção das faixas escuras no polo sul.",
      actionLabelPt: "Registrar gêiser",
      xpReward: 25,
      factUnlockedPt:
        "A Voyager 2 capturou duas plumas ativas subindo verticalmente em 1989.",
      sourceName: "NASA Voyager 2",
      sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
    },
    {
      id: "tri-m2",
      titlePt: "Confirmar órbita retrógrada",
      objectivePt:
        "Comparar a direção orbital de Tritão com a rotação de Netuno.",
      actionLabelPt: "Comparar órbitas",
      xpReward: 25,
      factUnlockedPt:
        "Por causa do arrasto de maré, Tritão está se aproximando lentamente de Netuno ao longo de bilhões de anos.",
      sourceName: "NASA Science — Triton",
      sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
    },
    {
      id: "tri-m3",
      titlePt: "Analisar gelo de nitrogênio",
      objectivePt: "Identificar o brilho superficial quase branco-rosado.",
      actionLabelPt: "Ler espectro",
      xpReward: 25,
      factUnlockedPt:
        "Mesmo a 30 UA do Sol, a fraca luz solar aquece bolsões sob o gelo translúcido disparando os gêiseres.",
      sourceName: "NASA Science — Triton",
      sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
    },
  ],
  collectible: {
    id: "tri-col-geiser",
    namePt: "Floco de Nitrogênio de Tritão",
    descriptionPt: "Amostra congelada sob temperatura média de -235 °C.",
    scientificNotePt:
      "O gelo de nitrogênio se renova por estações muito longas, apagando crateras antigas.",
    sourceName: "NASA Science — Triton",
    sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
  },
  easterEgg: {
    id: "tri-egg-cantaloupe",
    titlePt: "O terreno casca de melão",
    hintPt: "Que fruta os cientistas lembraram ao ver as ondulações de Tritão?",
    revealPt:
      "Regiões antigas cobertas por covas e cristas foram oficialmente apelidadas de 'cantaloupe terrain' (terreno de melão).",
    sourceName: "NASA/JPL — Triton",
    sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
  },
  timeline: [
    {
      year: 1846,
      missionName: "Descoberta por William Lassell",
      agency: "Observatório Starfield",
      milestonePt:
        "Descoberta apenas 17 dias depois do próprio planeta Netuno.",
      sourceName: "NASA Science — Triton",
      sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
    },
    {
      year: 1989,
      missionName: "Voyager 2",
      agency: "NASA/JPL",
      milestonePt: "Único sobrevoo próximo revelando gêiseres e gelos jovens.",
      sourceName: "NASA Voyager 2",
      sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
    },
  ],
};
