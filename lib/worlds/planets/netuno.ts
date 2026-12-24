import type { WorldProfile } from "../schema.ts";

export const NETUNO_WORLD: WorldProfile = {
  id: "netuno",
  slug: "netuno",
  namePt: "Netuno",
  surfaceMode: "atmospheric-descent",
  surfaceModeLabelPt: "Sem superfície sólida · Descida atmosférica",
  landingMoons: ["tritao"],
  recommendedMinigameId: "ordenar-planetas",
  environment: {
    skyHex: "#0B1640",
    horizonHex: "#2563EB",
    groundHex: "#3B6CE8",
    craterHex: "#1E3A8A",
    rockHex: "#93C5FD",
    accentHex: "#7DD3FC",
    lightingTintHex: "#CFE0FF",
    lightingIntensity: 1.55,
    atmosphereLabel: "Hidrogênio, hélio e metano (sem chão sólido)",
    temperatureRangePt: "~-200 °C no topo das nuvens",
    gravityMs2: 11.15,
    gravityRatio: 1.14,
    terrainStyle: "supersonic-blue-giant",
    hasIceCrystals: true,
    hasDustStorm: true,
  },
  hazard: {
    id: "netuno-ventos",
    namePt: "Ventos supersônicos mais rápidos do Sistema Solar",
    severity: "extremo",
    metricLabel: "Rajadas estimadas em até ~2.100 km/h",
    descriptionPt:
      "Mesmo recebendo pouquíssima luz solar (30 UA), o calor interno de Netuno alimenta tempestades supersônicas globais.",
    mitigationTipPt:
      "Apenas sondas de descida reforçadas ou pouso em sua lua gelada Tritão.",
    sourceName: "NASA Science — Neptune Facts",
    sourceUrl: "https://science.nasa.gov/neptune/facts/",
  },
  uniqueCard: {
    headlinePt: "Descoberto pela matemática antes de ser visto no telescópio",
    summaryPt:
      "Planeta mais distante conhecido do Sol (30,1 UA), com ventos supersônicos e uma lua retrógrada capturada: Tritão.",
    highlightsPt: [
      "Sem superfície sólida: apenas descida atmosférica ou pouso em Tritão.",
      "Previsão orbital de Le Verrier e Adams levou à descoberta em 1846.",
      "Um ano em Netuno dura cerca de 164,8 anos terrestres.",
    ],
    sourceName: "NASA Science — Neptune",
    sourceUrl: "https://science.nasa.gov/neptune/",
  },
  missions: [
    {
      id: "net-m1",
      titlePt: "Medir ventos supersônicos",
      objectivePt:
        "Acompanhar nuvens de metano rasgando a atmosfera em alta velocidade.",
      actionLabelPt: "Ler anemômetro",
      xpReward: 25,
      factUnlockedPt:
        "Netuno irradia mais que o dobro da energia que recebe do Sol, impulsionando tempestades violentas.",
      sourceName: "NASA Science — Neptune",
      sourceUrl: "https://science.nasa.gov/neptune/facts/",
    },
    {
      id: "net-m2",
      titlePt: "Rever sobrevoo da Voyager 2",
      objectivePt: "Estudar a Grande Mancha Escura fotografada em 1989.",
      actionLabelPt: "Abrir registro 1989",
      xpReward: 25,
      factUnlockedPt:
        "A Voyager 2 é até hoje a única espaçonave que já visitou Netuno de perto.",
      sourceName: "NASA Voyager 2",
      sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
    },
    {
      id: "net-m3",
      titlePt: "Preparar visita à lua Tritão",
      objectivePt:
        "Traçar rota de observação para os gêiseres de nitrogênio de Tritão.",
      actionLabelPt: "Traçar rota Tritão",
      xpReward: 25,
      factUnlockedPt:
        "Tritão gira ao contrário da rotação de Netuno, indicando que é um objeto capturado do Cinturão de Kuiper.",
      sourceName: "NASA Science — Triton",
      sourceUrl: "https://science.nasa.gov/neptune/moons/triton/",
    },
  ],
  collectible: {
    id: "net-col-efemeride",
    namePt: "Carta Orbital de 1846",
    descriptionPt:
      "Homenagem à previsão matemática que revelou a posição de Netuno.",
    scientificNotePt:
      "Netuno completou seu primeiro ano inteiro desde a descoberta em julho de 2011.",
    sourceName: "NASA Science — Neptune",
    sourceUrl: "https://science.nasa.gov/neptune/",
  },
  easterEgg: {
    id: "net-egg-birthday",
    titlePt: "O primeiro aniversário netuniano",
    hintPt:
      "Em que ano Netuno completou 1 volta completa após ser descoberto em 1846?",
    revealPt:
      "Em julho de 2011, Netuno retornou pela primeira vez ao mesmo ponto da órbita em que Johann Galle o observou em 1846.",
    sourceName: "NASA Science — Neptune",
    sourceUrl: "https://science.nasa.gov/neptune/facts/",
  },
  timeline: [
    {
      year: 1846,
      missionName: "Previsão matemática & observação",
      agency: "Observatório de Berlim / Le Verrier",
      milestonePt:
        "Primeiro planeta encontrado graças a cálculos gravitacionais.",
      sourceName: "NASA Science — Neptune",
      sourceUrl: "https://science.nasa.gov/neptune/",
    },
    {
      year: 1989,
      missionName: "Voyager 2",
      agency: "NASA/JPL",
      milestonePt:
        "Único sobrevoo de Netuno e descoberta dos gêiseres de Tritão.",
      sourceName: "NASA Voyager 2",
      sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-2/",
    },
  ],
};
