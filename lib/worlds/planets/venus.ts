import type { WorldProfile } from "../schema.ts";

export const VENUS_WORLD: WorldProfile = {
  id: "venus",
  slug: "venus",
  namePt: "Vênus",
  surfaceMode: "solid-surface",
  surfaceModeLabelPt: "Superfície sólida · Pressão e calor extremos",
  recommendedMinigameId: "fato-ou-fake",
  environment: {
    skyHex: "#45230A",
    horizonHex: "#D97706",
    groundHex: "#9A5B2A",
    craterHex: "#6B3816",
    rockHex: "#E8A458",
    accentHex: "#FEF08A",
    lightingTintHex: "#FFD280",
    lightingIntensity: 1.55,
    atmosphereLabel: "96,5% CO₂ + nuvens de ácido sulfúrico",
    temperatureRangePt: "~464 °C constante (dia e noite)",
    gravityMs2: 8.87,
    gravityRatio: 0.9,
    terrainStyle: "volcanic-clouds",
    hasLava: true,
    hasDustStorm: true,
  },
  hazard: {
    id: "venus-pressao-calor",
    namePt: "Pressão esmagadora e efeito estufa descontrolado",
    severity: "extremo",
    metricLabel: "~92 bar (~900 m debaixo d'água na Terra)",
    descriptionPt:
      "A atmosfera espessa de CO₂ retém calor suficiente para derreter chumbo e esmagar sondas sem casco de titânio.",
    mitigationTipPt:
      "As sondas soviéticas Venera foram projetadas como batiscafos espaciais e sobreviveram no máximo cerca de 2 horas.",
    sourceName: "NASA NSSDC — Venus Fact Sheet",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html",
  },
  uniqueCard: {
    headlinePt: "Planeta mais quente do Sistema Solar e rotação retrógrada",
    summaryPt:
      "Mesmo sendo mais distante do Sol que Mercúrio, Vênus é mais quente e gira no sentido oposto ao da maioria dos planetas.",
    highlightsPt: [
      "Em Vênus, o Sol nasce no oeste e se põe no leste.",
      "A camada superior das nuvens circula o planeta em ~4 dias (super-rotação).",
      "Planícies vulcânicas cobrem a maior parte da superfície.",
    ],
    sourceName: "NASA Science — Venus Facts",
    sourceUrl: "https://science.nasa.gov/venus/facts/",
  },
  missions: [
    {
      id: "ven-m1",
      titlePt: "Descida por camadas de nuvens",
      objectivePt:
        "Atravessar o manto de nuvens de ácido sulfúrico entre 50 e 70 km.",
      actionLabelPt: "Atravessar nuvens",
      xpReward: 25,
      factUnlockedPt:
        "A ~50 km de altitude, a pressão e a temperatura em Vênus ficam próximas às do nível do mar na Terra.",
      sourceName: "NASA Science — Venus",
      sourceUrl: "https://science.nasa.gov/venus/",
    },
    {
      id: "ven-m2",
      titlePt: "Transmitir antes da falha térmica",
      objectivePt:
        "Enviar foto panorâmica como a Venera 13 (127 min de operação).",
      actionLabelPt: "Transmitir telemetria",
      xpReward: 30,
      factUnlockedPt:
        "Em 1982, a Venera 13 registrou as primeiras fotografias coloridas da superfície de outro planeta.",
      sourceName: "NASA NSSDC — Venera 13",
      sourceUrl:
        "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1981-106A",
    },
    {
      id: "ven-m3",
      titlePt: "Registrar rotação retrógrada",
      objectivePt:
        "Confirmar que o dia sideral venusiano supera seu ano orbital.",
      actionLabelPt: "Medir rotação",
      xpReward: 25,
      factUnlockedPt:
        "Vênus leva 243 dias terrestres para girar uma vez sobre si e apenas 224,7 dias para orbitar o Sol.",
      sourceName: "NASA NSSDC — Venus",
      sourceUrl:
        "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html",
    },
  ],
  collectible: {
    id: "ven-col-basalto",
    namePt: "Placa de Basalto Venusiano",
    descriptionPt:
      "Amostra vulcânica endurecida sob 92 vezes a pressão da Terra.",
    scientificNotePt:
      "Mais de 80% da superfície de Vênus é formada por planícies lisas de lava basáltica.",
    sourceName: "NASA Magellan",
    sourceUrl: "https://science.nasa.gov/mission/magellan/",
  },
  easterEgg: {
    id: "ven-egg-venera",
    titlePt: "O recorde de sobrevivência no inferno",
    hintPt: "Quanto tempo resistiu a sonda que durou mais no solo de Vênus?",
    revealPt:
      "A Venera 13 (1982) foi projetada para durar 32 minutos, mas resistiu heroicos 127 minutos transmitindo som e cor.",
    sourceName: "NASA NSSDC — Venera 13",
    sourceUrl:
      "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1981-106A",
  },
  timeline: [
    {
      year: 1970,
      missionName: "Venera 7",
      agency: "URSS",
      milestonePt:
        "Primeiro pouso controlado e transmissão de dados da superfície de outro planeta.",
      sourceName: "NASA NSSDC — Venera 7",
      sourceUrl:
        "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1970-060A",
    },
    {
      year: 1990,
      missionName: "Magellan",
      agency: "NASA",
      milestonePt:
        "Mapeou por radar ~98% da superfície sob as nuvens espessas.",
      sourceName: "NASA Magellan",
      sourceUrl: "https://science.nasa.gov/mission/magellan/",
    },
    {
      year: 2015,
      missionName: "Akatsuki",
      agency: "JAXA",
      milestonePt:
        "Estudou a meteorologia e as ondas atmosféricas globais de Vênus.",
      sourceName: "JAXA Akatsuki",
      sourceUrl: "https://global.jaxa.jp/projects/sas/planet_c/",
    },
  ],
};
