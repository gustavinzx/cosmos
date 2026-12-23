export interface DeepZoomAnnotation {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  titlePt: string;
  descriptionPt: string;
}

export interface DeepZoomImage {
  id: string;
  titlePt: string;
  telescopePt: string;
  catalogId: string;
  imageUrl: string;
  creditPt: string;
  licensePt: string;
  sourceUrl: string;
  summaryPt: string;
  annotations: readonly DeepZoomAnnotation[];
}

export const DEEP_ZOOM_IMAGES: readonly DeepZoomImage[] = [
  {
    id: "carina-jwst",
    titlePt: "Penhascos Cósmicos na Nebulosa de Carina",
    telescopePt: "James Webb (JWST · NIRCam)",
    catalogId: "NGC 3324",
    imageUrl:
      "https://images-assets.nasa.gov/image/carina_nebula/carina_nebula~medium.jpg",
    creditPt: "NASA, ESA, CSA, STScI",
    licensePt: "Domínio público (NASA Media Guidelines)",
    sourceUrl: "https://images.nasa.gov/details/carina_nebula",
    summaryPt:
      "Borda de uma cavidade gasosa esculpida pela radiação ultravioleta de estrelas jovens e massivas a cerca de 7.600 anos-luz da Terra.",
    annotations: [
      {
        id: "carina-ridge",
        label: "1",
        xPct: 50,
        yPct: 48,
        titlePt: "Borda de poeira ionizada",
        descriptionPt:
          "A radiação intensa de estrelas quentes acima da borda erosiona e ilumina o topo da parede de gás frio.",
      },
      {
        id: "carina-nursery",
        label: "2",
        xPct: 26,
        yPct: 68,
        titlePt: "Berçário estelar oculto",
        descriptionPt:
          "No infravermelho próximo, o Webb revela centenas de estrelas recém-nascidas antes escondidas atrás da poeira densa.",
      },
      {
        id: "carina-stars",
        label: "3",
        xPct: 76,
        yPct: 24,
        titlePt: "Estrelas de primeiro plano e fundo",
        descriptionPt:
          "Os seis picos de difração característicos resultam do espelho primário hexagonal segmentado do JWST.",
      },
    ],
  },
  {
    id: "m51-hubble",
    titlePt: "Galáxia do Redemoinho (M51)",
    telescopePt: "Hubble Space Telescope",
    catalogId: "M51 / NGC 5194",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001925/GSFC_20171208_Archive_e001925~medium.jpg",
    creditPt: "NASA/ESA/Hubble (GSFC Archive)",
    licensePt: "Domínio público (NASA / ESA-Hubble)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e001925",
    summaryPt:
      "Galáxia espiral clássica em interação gravitacional com a companheira NGC 5195, a ~31 milhões de anos-luz.",
    annotations: [
      {
        id: "m51-core",
        label: "1",
        xPct: 48,
        yPct: 52,
        titlePt: "Bojo nuclear luminoso",
        descriptionPt:
          "Concentração de estrelas mais antigas e amareladas orbitando um buraco negro supermassivo central.",
      },
      {
        id: "m51-arms",
        label: "2",
        xPct: 30,
        yPct: 44,
        titlePt: "Braços espirais com poeira escura",
        descriptionPt:
          "Ondas de densidade comprimem gás molecular, disparando formação estelar azul e nebulosas rosadas.",
      },
      {
        id: "m51-companion",
        label: "3",
        xPct: 72,
        yPct: 26,
        titlePt: "Companheira em interação (NGC 5195)",
        descriptionPt:
          "A atração de maré da galáxia vizinha reforça a simetria marcante dos braços espirais de M51.",
      },
    ],
  },
  {
    id: "ngc1300-hubble",
    titlePt: "Galáxia Espiral Barrada (NGC 1300)",
    telescopePt: "Hubble Heritage Team",
    catalogId: "NGC 1300",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e002154/GSFC_20171208_Archive_e002154~medium.jpg",
    creditPt: "NASA/ESA/The Hubble Heritage Team (STScI/AURA)",
    licensePt: "Domínio público (NASA / ESA-Hubble)",
    sourceUrl: "https://images.nasa.gov/details/GSFC_20171208_Archive_e002154",
    summaryPt:
      "Um dos exemplos mais nítidos de galáxia espiral barrada, situada a ~61 milhões de anos-luz na constelação de Erídano.",
    annotations: [
      {
        id: "ngc1300-bar",
        label: "1",
        xPct: 50,
        yPct: 50,
        titlePt: "Barra central de estrelas",
        descriptionPt:
          "Estrutura alongada que canaliza gás dos braços externos em direção ao núcleo da galáxia.",
      },
      {
        id: "ngc1300-ring",
        label: "2",
        xPct: 68,
        yPct: 38,
        titlePt: "Extremidade da barra",
        descriptionPt:
          "Ponto de ancoragem dos braços espirais repletos de supergigantes azuis jovens.",
      },
      {
        id: "ngc1300-dust",
        label: "3",
        xPct: 32,
        yPct: 60,
        titlePt: "Filamentos de poeira interestelar",
        descriptionPt:
          "Nuvens densas que absorvem luz visível e delineiam a geometria rotacional do disco.",
      },
    ],
  },
  {
    id: "m104-sombrero",
    titlePt: "Galáxia do Sombreiro (M104)",
    telescopePt: "Hubble + Spitzer",
    catalogId: "M104 / NGC 4594",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA15426/PIA15426~medium.jpg",
    creditPt: "NASA/JPL-Caltech",
    licensePt: "Domínio público (NASA/JPL)",
    sourceUrl: "https://images.nasa.gov/details/PIA15426",
    summaryPt:
      "Galáxia vista quase de perfil a cerca de 28 milhões de anos-luz, famosa pelo disco de poeira simétrico e bojo brilhante.",
    annotations: [
      {
        id: "m104-dust",
        label: "1",
        xPct: 34,
        yPct: 52,
        titlePt: "Anel externo de poeira",
        descriptionPt:
          "Brilha intensamente no infravermelho (Spitzer) por conter poeira fria e gás onde nascem novas estrelas.",
      },
      {
        id: "m104-bulge",
        label: "2",
        xPct: 50,
        yPct: 45,
        titlePt: "Bojo esférico antigo",
        descriptionPt:
          "Dominado por estrelas antigas distribuídas em halo espesso acima e abaixo do plano do disco.",
      },
      {
        id: "m104-halo",
        label: "3",
        xPct: 68,
        yPct: 36,
        titlePt: "População de aglomerados globulares",
        descriptionPt:
          "M104 abriga quase 2.000 aglomerados globulares — cerca de 10 vezes mais que a Via Láctea.",
      },
    ],
  },
  {
    id: "m87-eht",
    titlePt: "Sombra do Buraco Negro M87*",
    telescopePt: "Event Horizon Telescope (EHT)",
    catalogId: "M87* · Virgo A",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA23122/PIA23122~medium.jpg",
    creditPt: "NASA/JPL-Caltech/IPAC/EHT Collaboration",
    licensePt: "Domínio público / EHT (via NASA)",
    sourceUrl: "https://images.nasa.gov/details/PIA23122",
    summaryPt:
      "Primeira imagem direta em ondas de rádio da sombra de um buraco negro supermassivo (~6,5 bilhões de massas solares).",
    annotations: [
      {
        id: "m87-shadow",
        label: "1",
        xPct: 50,
        yPct: 50,
        titlePt: "Sombra central",
        descriptionPt:
          "Região escura moldada pela captura gravitacional de fótons ao redor do horizonte de eventos (não é a superfície do buraco negro).",
      },
      {
        id: "m87-ring",
        label: "2",
        xPct: 50,
        yPct: 72,
        titlePt: "Anel de emissão assimétrico",
        descriptionPt:
          "O lado inferior parece mais brilhante devido ao efeito Doppler relativístico do plasma que se aproxima de nós.",
      },
      {
        id: "m87-scale",
        label: "3",
        xPct: 70,
        yPct: 28,
        titlePt: "Escala de ~40 bilhões de km",
        descriptionPt:
          "Todo o Sistema Solar caberia com folga dentro do anel brilhante fotografado a 55 milhões de anos-luz.",
      },
    ],
  },
];
