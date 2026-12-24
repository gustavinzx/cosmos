import type { WorldProfile } from "../schema.ts";

export const EUROPA_WORLD: WorldProfile = {
  id: "europa",
  slug: "europa",
  namePt: "Europa",
  parentWorldId: "jupiter",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Júpiter · Crosta de gelo oceânica",
  recommendedMinigameId: "memoria-cosmica",
  environment: {
    skyHex: "#0B162C",
    horizonHex: "#4FA8D9",
    groundHex: "#CBE9F7",
    craterHex: "#7A5B47",
    rockHex: "#F0F9FF",
    accentHex: "#7DD3FC",
    lightingTintHex: "#E0F2FE",
    lightingIntensity: 1.85,
    atmosphereLabel: "Exosfera muito tênue de oxigênio",
    temperatureRangePt: "~-160 °C no equador · -220 °C nos polos",
    gravityMs2: 1.31,
    gravityRatio: 0.134,
    terrainStyle: "cryo-ice-fractures",
    hasIceCrystals: true,
    parentPlanetInSkyHex: "#C98F63",
  },
  hazard: {
    id: "europa-radiacao-gelo",
    namePt: "Radiação severa e fendas tectônicas de gelo",
    severity: "extremo",
    metricLabel: "Crosta estimada em ~15 a 25 km de espessura",
    descriptionPt:
      "Europa orbita dentro do cinturão de radiação joviano, exigindo eletrônica blindada e operações curtas em superfície.",
    mitigationTipPt:
      "A sonda Europa Clipper faz múltiplos sobrevoos mergulhando e saindo rapidamente da zona crítica de radiação.",
    sourceName: "NASA Europa Clipper",
    sourceUrl: "https://science.nasa.gov/mission/europa-clipper/",
  },
  uniqueCard: {
    headlinePt: "Oceano salgado global sob uma casca de gelo fraturada",
    summaryPt:
      "Um dos lugares mais promissores do Sistema Solar para investigar ambientes potencialmente habitáveis fora da Terra.",
    highlightsPt: [
      "Pode conter cerca do dobro do volume de água de todos os oceanos da Terra.",
      "As linhas avermelhadas (lineae) são fraturas preenchidas por sais irradiados.",
      "Alvo direto das missões Europa Clipper (NASA) e JUICE (ESA).",
    ],
    sourceName: "NASA Science — Europa",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/europa/",
  },
  missions: [
    {
      id: "eur-m1",
      titlePt: "Sondar espessura do gelo",
      objectivePt:
        "Usar radar de penetração para mapear o limite até o oceano.",
      actionLabelPt: "Disparar radar",
      xpReward: 25,
      factUnlockedPt:
        "Dados magnéticos da Galileo indicaram uma camada condutora salgada líquida sob a superfície gelada.",
      sourceName: "NASA Europa Clipper",
      sourceUrl: "https://science.nasa.gov/mission/europa-clipper/",
    },
    {
      id: "eur-m2",
      titlePt: "Analisar sais nas fraturas",
      objectivePt:
        "Investigar compostos escuros depositados ao longo das lineae.",
      actionLabelPt: "Ler espectro",
      xpReward: 25,
      factUnlockedPt:
        "A cor marrom-avermelhada das rachaduras pode vir de sais marinhos alterados pela radiação de Júpiter.",
      sourceName: "NASA Science — Europa",
      sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/europa/",
    },
    {
      id: "eur-m3",
      titlePt: "Procurar sinais de plumas",
      objectivePt:
        "Verificar se jatos tênues de vapor escapam do oceano oculto.",
      actionLabelPt: "Varrer horizonte",
      xpReward: 25,
      factUnlockedPt:
        "O Hubble e análises da Galileo sugeriram possíveis erupções esporádicas de vapor d'água.",
      sourceName: "NASA Hubble",
      sourceUrl: "https://science.nasa.gov/mission/hubble/",
    },
  ],
  collectible: {
    id: "eur-col-gelo",
    namePt: "Lâmina de Gelo Fraturado",
    descriptionPt:
      "Amostra da crosta externa salgada que sela o oceano subterrâneo.",
    scientificNotePt:
      "A superfície de Europa é uma das mais lisas e jovens do Sistema Solar.",
    sourceName: "NASA Science — Europa",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/europa/",
  },
  easterEgg: {
    id: "eur-egg-poem",
    titlePt: "Uma mensagem poética em metal",
    hintPt: "Que texto da Terra foi gravado na placa da Europa Clipper?",
    revealPt:
      "A Europa Clipper carrega uma placa de tântalo com o poema 'In Praise of Mystery', da poeta Ada Limón, e a palavra 'água' em mais de 100 línguas.",
    sourceName: "NASA Europa Clipper",
    sourceUrl: "https://science.nasa.gov/mission/europa-clipper/",
  },
  timeline: [
    {
      year: 1996,
      missionName: "Galileo",
      agency: "NASA",
      milestonePt:
        "Forneceu fortes evidências magnéticas do oceano salgado global.",
      sourceName: "NASA Galileo",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      year: 2023,
      missionName: "JUICE",
      agency: "ESA",
      milestonePt:
        "Lançada para estudar as luas geladas de Júpiter com sobrevoos em Europa.",
      sourceName: "ESA JUICE",
      sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    },
    {
      year: 2024,
      missionName: "Europa Clipper",
      agency: "NASA",
      milestonePt:
        "Lançada para investigar em detalhe se Europa tem condições de habitabilidade.",
      sourceName: "NASA Europa Clipper",
      sourceUrl: "https://science.nasa.gov/mission/europa-clipper/",
    },
  ],
};
