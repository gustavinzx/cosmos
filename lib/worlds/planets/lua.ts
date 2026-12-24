import type { WorldProfile } from "../schema.ts";

export const LUA_WORLD: WorldProfile = {
  id: "lua",
  slug: "lua",
  namePt: "Lua",
  parentWorldId: "terra",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Superfície lunar · Gravidade 1/6",
  recommendedMinigameId: "pouso-lunar",
  environment: {
    skyHex: "#070614",
    horizonHex: "#262540",
    groundHex: "#9A9FA8",
    craterHex: "#555B66",
    rockHex: "#D4D7DD",
    accentHex: "#F7F0DF",
    lightingTintHex: "#FFFDF5",
    lightingIntensity: 2.15,
    atmosphereLabel: "Exosfera praticamente nula (vácuo)",
    temperatureRangePt: "-173 °C (noite) a +127 °C (dia)",
    gravityMs2: 1.62,
    gravityRatio: 0.165,
    terrainStyle: "apollo-mare",
    hasLaserReflector: true,
    parentPlanetInSkyHex: "#38BDF8",
  },
  hazard: {
    id: "lua-regolito",
    namePt: "Poeira abrasiva (regolito) e radiação sem atmosfera",
    severity: "alto",
    metricLabel: "Sem escudo atmosférico nem magnetosfera global",
    descriptionPt:
      "Grãos finos e pontiagudos de regolito grudam nos trajes e equipamentos, enquanto o vácuo expõe astronautas a radiação solar.",
    mitigationTipPt:
      "Caminhadas lunares planejadas em janelas de clima solar calmo e trajes vedados contra poeira.",
    sourceName: "NASA Science — Moon Facts",
    sourceUrl: "https://science.nasa.gov/moon/facts/",
  },
  uniqueCard: {
    headlinePt: "Único astro fora da Terra já pisado por seres humanos",
    summaryPt:
      "Gravidade de 1/6 da terrestre, pegadas que duram milhões de anos e refletores laser usados até hoje para medir a órbita lunar.",
    highlightsPt: [
      "As missões Apollo 11, 12, 14, 15, 16 e 17 levaram 12 astronautas à Lua.",
      "A Lua se afasta da Terra cerca de 3,8 cm por ano (medido por laser).",
      "Os mares lunares são antigas bacias preenchidas por basaltos vulcânicos.",
    ],
    sourceName: "NASA Science — Moon",
    sourceUrl: "https://science.nasa.gov/moon/",
  },
  missions: [
    {
      id: "lua-m1",
      titlePt: "Alinhar refletor laser LRRR",
      objectivePt:
        "Testar o espelho retrorrefletor deixado pelas missões Apollo.",
      actionLabelPt: "Disparar pulso laser",
      xpReward: 25,
      factUnlockedPt:
        "O pulso de laser leva cerca de 2,5 segundos para ir à Lua e voltar, medindo a distância com precisão milimétrica.",
      sourceName: "NASA LRRR",
      sourceUrl: "https://science.nasa.gov/moon/",
    },
    {
      id: "lua-m2",
      titlePt: "Testar saltos em 1/6 g",
      objectivePt: "Experimentar a gravidade reduzida de 1,62 m/s² no solo.",
      actionLabelPt: "Registrar salto",
      xpReward: 20,
      factUnlockedPt:
        "Na Apollo 14 (1971), Alan Shepard levou uma cabeça de taco improvisada e deu duas tacadas de golfe na Lua.",
      sourceName: "NASA Apollo 14",
      sourceUrl: "https://www.nasa.gov/mission/apollo-14/",
    },
    {
      id: "lua-m3",
      titlePt: "Documentar pegadas intactas",
      objectivePt: "Catalogar como o vácuo preserva rastros humanos.",
      actionLabelPt: "Fotografar rastro",
      xpReward: 20,
      factUnlockedPt:
        "Sem vento nem chuva para erodir o regolito, as pegadas das missões Apollo podem permanecer por milhões de anos.",
      sourceName: "NASA LRO",
      sourceUrl: "https://science.nasa.gov/mission/lro/",
    },
  ],
  collectible: {
    id: "lua-col-refletor",
    namePt: "Prisma Retrorrefletor Lunar",
    descriptionPt:
      "Miniatura didática dos espelhos instalados pelas missões Apollo 11, 14 e 15.",
    scientificNotePt:
      "Esses refletores são o único experimento Apollo que continua fornecendo medições científicas ativas.",
    sourceName: "NASA Science — Moon",
    sourceUrl: "https://science.nasa.gov/moon/",
  },
  easterEgg: {
    id: "lua-egg-golfe",
    titlePt: "Por quilômetros e quilômetros",
    hintPt: "O que Alan Shepard exclamou ao dar a tacada em 1971?",
    revealPt:
      "Ao acertar a bola na gravidade lunar com o braço limitado pelo traje, ele brincou que ela voou 'miles and miles and miles'.",
    sourceName: "NASA Apollo 14",
    sourceUrl: "https://www.nasa.gov/mission/apollo-14/",
  },
  timeline: [
    {
      year: 1969,
      missionName: "Apollo 11",
      agency: "NASA",
      milestonePt:
        "Neil Armstrong e Buzz Aldrin realizam o primeiro pouso humano no Mar da Tranquilidade.",
      sourceName: "NASA Apollo 11",
      sourceUrl: "https://www.nasa.gov/mission/apollo-11/",
    },
    {
      year: 2009,
      missionName: "Lunar Reconnaissance Orbiter (LRO)",
      agency: "NASA",
      milestonePt:
        "Fotografou em alta resolução os locais Apollo e mapeou o polo sul lunar.",
      sourceName: "NASA LRO",
      sourceUrl: "https://science.nasa.gov/mission/lro/",
    },
    {
      year: 2024,
      missionName: "SLIM",
      agency: "JAXA",
      milestonePt:
        "Alcançou pouso de precisão na superfície lunar para o Japão.",
      sourceName: "JAXA SLIM",
      sourceUrl: "https://global.jaxa.jp/projects/sas/slim/",
    },
  ],
};
