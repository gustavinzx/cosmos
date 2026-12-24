import type { WorldProfile } from "../schema.ts";

export const IO_WORLD: WorldProfile = {
  id: "io",
  slug: "io",
  namePt: "Io",
  parentWorldId: "jupiter",
  surfaceMode: "moon-surface",
  surfaceModeLabelPt: "Lua de Júpiter · Mundo vulcânico",
  recommendedMinigameId: "qual-e-maior",
  environment: {
    skyHex: "#1A120A",
    horizonHex: "#C98C2B",
    groundHex: "#D4A73A",
    craterHex: "#7A3412",
    rockHex: "#FDE68A",
    accentHex: "#FF5E2B",
    lightingTintHex: "#FFF0C2",
    lightingIntensity: 1.9,
    atmosphereLabel: "Exosfera tênue de dióxido de enxofre (SO₂)",
    temperatureRangePt: "~-143 °C (média) · >1.200 °C em caldeiras de lava",
    gravityMs2: 1.8,
    gravityRatio: 0.183,
    terrainStyle: "sulfur-volcanoes",
    hasLava: true,
    hasPlumes: true,
    parentPlanetInSkyHex: "#D98A5C",
  },
  hazard: {
    id: "io-vulcoes-radiacao",
    namePt: "Vulcanismo extremo e radiação joviana",
    severity: "extremo",
    metricLabel: "Mais de 400 vulcões ativos identificados",
    descriptionPt:
      "O puxa-e-empurra gravitacional de Júpiter, Europa e Ganimedes aquece o interior de Io por flexão de maré.",
    mitigationTipPt:
      "Sobrevoos curtos e pouso distante das plumas vulcânicas de enxofre.",
    sourceName: "NASA Science — Io",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/io/",
  },
  uniqueCard: {
    headlinePt: "O corpo geologicamente mais ativo do Sistema Solar",
    summaryPt:
      "Suas cores amarelas, alaranjadas e negras vêm de compostos de enxofre renovados continuamente por erupções.",
    highlightsPt: [
      "Plumas vulcânicas sobem centenas de quilômetros no espaço.",
      "Não possui quase nenhuma cratera de impacto visível por se renovar rápido.",
      "Júpiter ocupa uma fatia imensa do céu sobre Io.",
    ],
    sourceName: "NASA Science — Io",
    sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/io/",
  },
  missions: [
    {
      id: "io-m1",
      titlePt: "Mapear pluma de Pele",
      objectivePt: "Registrar altura e composição de uma erupção de enxofre.",
      actionLabelPt: "Escanear pluma",
      xpReward: 25,
      factUnlockedPt:
        "As maiores plumas de Io superam 300 km de altitude devido à baixa gravidade e quase vácuo.",
      sourceName: "NASA Science — Io",
      sourceUrl: "https://science.nasa.gov/jupiter/jupiter-moons/io/",
    },
    {
      id: "io-m2",
      titlePt: "Medir aquecimento de maré",
      objectivePt: "Conferir a ressonância 4:2:1 entre Io, Europa e Ganimedes.",
      actionLabelPt: "Medir marés",
      xpReward: 25,
      factUnlockedPt:
        "Essa ressonância orbital impede que a órbita de Io se torne perfeitamente circular, mantendo seu interior fundido.",
      sourceName: "NASA Galileo",
      sourceUrl: "https://science.nasa.gov/mission/galileo/",
    },
    {
      id: "io-m3",
      titlePt: "Catalogar lago de lava Loki Patera",
      objectivePt:
        "Registrar variação térmica na maior depressão vulcânica de Io.",
      actionLabelPt: "Ler infravermelho",
      xpReward: 25,
      factUnlockedPt:
        "Loki Patera tem mais de 200 km de diâmetro, muito maior que qualquer lago de lava na Terra.",
      sourceName: "NASA Juno",
      sourceUrl: "https://science.nasa.gov/mission/juno/",
    },
  ],
  collectible: {
    id: "io-col-enxofre",
    namePt: "Cristal de Enxofre de Pele",
    descriptionPt: "Mineral formado pela condensação fria de gases vulcânicos.",
    scientificNotePt:
      "O vulcanismo de Io foi previsto teoricamente dias antes de a Voyager 1 confirmá-lo em 1979.",
    sourceName: "NASA Voyager",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
  },
  easterEgg: {
    id: "io-egg-morabito",
    titlePt: "Descoberta numa revisão de navegação",
    hintPt: "Como Linda Morabito descobriu os vulcões de Io em 1979?",
    revealPt:
      "Ao ajustar o brilho de uma foto da Voyager 1 para enxergar estrelas de fundo, ela notou um arco brilhante gigante saindo da borda de Io.",
    sourceName: "NASA/JPL — Io Discovery",
    sourceUrl: "https://www.jpl.nasa.gov/",
  },
  timeline: [
    {
      year: 1979,
      missionName: "Voyager 1",
      agency: "NASA/JPL",
      milestonePt: "Registrou os primeiros vulcões ativos fora da Terra.",
      sourceName: "NASA Voyager",
      sourceUrl: "https://science.nasa.gov/mission/voyager/",
    },
    {
      year: 2023,
      missionName: "Juno (Sobrevoo de Io)",
      agency: "NASA",
      milestonePt:
        "Realizou passagens rasantes revelando lagos de lava e plumas polares.",
      sourceName: "NASA Juno",
      sourceUrl: "https://science.nasa.gov/mission/juno/",
    },
  ],
};
