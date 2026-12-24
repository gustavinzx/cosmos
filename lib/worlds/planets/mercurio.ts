import type { WorldProfile } from "../schema.ts";

export const MERCURIO_WORLD: WorldProfile = {
  id: "mercurio",
  slug: "mercurio",
  namePt: "Mercúrio",
  surfaceMode: "solid-surface",
  surfaceModeLabelPt: "Superfície sólida rochosa",
  recommendedMinigameId: "ordenar-planetas",
  environment: {
    skyHex: "#0B0920",
    horizonHex: "#312E59",
    groundHex: "#9CA3AF",
    craterHex: "#4B5563",
    rockHex: "#D1D5DB",
    accentHex: "#7DD3FC",
    lightingTintHex: "#FFF4D6",
    lightingIntensity: 2.25,
    atmosphereLabel: "Exosfera tênue (não retém calor)",
    temperatureRangePt: "-180 °C (noite/crateras) a +430 °C (dia)",
    gravityMs2: 3.7,
    gravityRatio: 0.38,
    terrainStyle: "cratered-polar-ice",
    hasIceCrystals: true,
  },
  hazard: {
    id: "mercurio-termico",
    namePt: "Choque térmico extremo entre dia e noite",
    severity: "extremo",
    metricLabel: "Amplitude de ~610 °C",
    descriptionPt:
      "Sem atmosfera densa para redistribuir o calor, o lado iluminado ferve enquanto o lado noturno congela.",
    mitigationTipPt:
      "Mantenha o rover no terminador (faixa crepuscular) ou desça em crateras polares permanentemente sombreadas.",
    sourceName: "NASA NSSDC — Mercury Fact Sheet",
    sourceUrl:
      "https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html",
  },
  uniqueCard: {
    headlinePt: "Gelo de água no planeta mais próximo do Sol",
    summaryPt:
      "Menor planeta do Sistema Solar e com o maior núcleo metálico proporcional (cerca de 85% do seu raio).",
    highlightsPt: [
      "Crateras polares nunca recebem luz solar e preservam gelo de água.",
      "Ano mais curto do Sistema Solar: ~88 dias terrestres.",
      "Dia solar completo dura ~176 dias terrestres (ressonância 3:2).",
    ],
    sourceName: "NASA Science — Mercury Facts",
    sourceUrl: "https://science.nasa.gov/mercury/facts/",
  },
  missions: [
    {
      id: "merc-m1",
      titlePt: "Gerenciar calor do traje",
      objectivePt:
        "Atravessar a fronteira entre sol escaldante e sombra polar.",
      actionLabelPt: "Equilibrar radiadores",
      xpReward: 25,
      factUnlockedPt:
        "No periélio, o Sol visto de Mercúrio parece cerca de três vezes maior no céu do que visto da Terra.",
      sourceName: "NASA Science — Mercury",
      sourceUrl: "https://science.nasa.gov/mercury/",
    },
    {
      id: "merc-m2",
      titlePt: "Confirmar gelo em cratera polar",
      objectivePt:
        "Medir hidrogênio no fundo sombreado de uma cratera no polo norte.",
      actionLabelPt: "Medir gelo polar",
      xpReward: 30,
      factUnlockedPt:
        "A sonda MESSENGER confirmou depósitos de gelo de água isolados sob material escuro rico em carbono.",
      sourceName: "NASA MESSENGER",
      sourceUrl: "https://science.nasa.gov/mission/messenger/",
    },
    {
      id: "merc-m3",
      titlePt: "Inspecionar escarpa de contração",
      objectivePt:
        "Estudar falhas criadas pelo resfriamento e encolhimento do planeta.",
      actionLabelPt: "Escanear escarpa",
      xpReward: 25,
      factUnlockedPt:
        "À medida que seu enorme núcleo de ferro esfriou, Mercúrio encolheu cerca de 7 km em raio.",
      sourceName: "NASA Science — Mercury",
      sourceUrl: "https://science.nasa.gov/mercury/facts/",
    },
  ],
  collectible: {
    id: "merc-col-gelo",
    namePt: "Núcleo de Gelo Polar",
    descriptionPt:
      "Amostra protegida do fundo permanentemente sombreado de Mercúrio.",
    scientificNotePt:
      "Mesmo a 0,39 UA do Sol, a ausência de atmosfera permite que áreas sem luz direta fiquem abaixo de -170 °C.",
    sourceName: "NASA MESSENGER",
    sourceUrl: "https://science.nasa.gov/mission/messenger/",
  },
  easterEgg: {
    id: "merc-egg-orbit",
    titlePt: "Um ano menor que o dia solar",
    hintPt:
      "Quantos dias terrestres dura um nascer a nascer do Sol em Mercúrio?",
    revealPt:
      "Por causa da ressonância orbital 3:2, um dia solar em Mercúrio (176 dias terrestres) é exatamente o dobro do seu ano (88 dias).",
    sourceName: "NASA NSSDC — Mercury",
    sourceUrl:
      "https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html",
  },
  timeline: [
    {
      year: 1974,
      missionName: "Mariner 10",
      agency: "NASA",
      milestonePt:
        "Primeiro sobrevoo, mapeando ~45% da superfície com crateras.",
      sourceName: "NASA Mariner 10",
      sourceUrl: "https://science.nasa.gov/mission/mariner-10/",
    },
    {
      year: 2011,
      missionName: "MESSENGER",
      agency: "NASA",
      milestonePt:
        "Primeira sonda em órbita de Mercúrio; confirmou gelo polar.",
      sourceName: "NASA MESSENGER",
      sourceUrl: "https://science.nasa.gov/mission/messenger/",
    },
    {
      year: 2018,
      missionName: "BepiColombo",
      agency: "ESA/JAXA",
      milestonePt:
        "Missão conjunta com dois orbitadores para estudar campo magnético e superfície.",
      sourceName: "ESA BepiColombo",
      sourceUrl:
        "https://www.esa.int/Science_Exploration/Space_Science/BepiColombo",
    },
  ],
};
