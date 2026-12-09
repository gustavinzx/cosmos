/**
 * Catálogo de constelações reais com coordenadas astronômicas J2000 (RA em horas, Dec em graus)
 * e magnitude visual aproximada das estrelas principais (IAU / Hipparcos).
 *
 * Fonte de referência: IAU (International Astronomical Union — The Constellations)
 * https://www.iau.org/public/themes/constellations/
 */

export interface ConstellationStar {
  id: string;
  name: string;
  /** Ascensão reta J2000 em horas [0, 24). */
  raHours: number;
  /** Declinação J2000 em graus [-90, +90]. */
  decDeg: number;
  /** Magnitude aparente (quanto menor, mais brilhante). */
  mag: number;
  colorHex: string;
}

export interface ConstellationData {
  id: string;
  namePt: string;
  latinName: string;
  hemisphere: "Sul" | "Norte" | "Equatorial (ambos)";
  bestSeasonBrazil: string;
  brightestStar: string;
  summary: string;
  stars: readonly ConstellationStar[];
  /** Pares de índices no array `stars` formando o asterismo oficial. */
  lines: readonly (readonly [number, number])[];
}

export const CONSTELLATIONS: readonly ConstellationData[] = [
  {
    id: "cruzeiro-do-sul",
    namePt: "Cruzeiro do Sul",
    latinName: "Crux",
    hemisphere: "Sul",
    bestSeasonBrazil: "Outono e Inverno (março a julho)",
    brightestStar: "Acrux (α Crucis)",
    summary:
      "A menor das 88 constelações oficiais, mas uma das mais reconhecíveis do hemisfério Sul. Seu eixo maior aponta diretamente em direção ao Polo Sul Celeste.",
    stars: [
      {
        id: "acrux",
        name: "Acrux",
        raHours: 12.443,
        decDeg: -63.099,
        mag: 0.77,
        colorHex: "#B5D8FF",
      },
      {
        id: "gacrux",
        name: "Gacrux",
        raHours: 12.519,
        decDeg: -57.113,
        mag: 1.63,
        colorHex: "#FFBF86",
      },
      {
        id: "mimosa",
        name: "Mimosa",
        raHours: 12.795,
        decDeg: -59.689,
        mag: 1.25,
        colorHex: "#A8D0FF",
      },
      {
        id: "imai",
        name: "Imai",
        raHours: 12.252,
        decDeg: -58.749,
        mag: 2.79,
        colorHex: "#C7E0FF",
      },
      {
        id: "ginan",
        name: "Intrometida (ε Cru)",
        raHours: 12.356,
        decDeg: -60.401,
        mag: 3.59,
        colorHex: "#FFC88C",
      },
    ],
    lines: [
      [0, 1],
      [2, 3],
    ],
  },
  {
    id: "orion",
    namePt: "Órion",
    latinName: "Orion",
    hemisphere: "Equatorial (ambos)",
    bestSeasonBrazil: "Verão (dezembro a março)",
    brightestStar: "Rigel (β Orionis)",
    summary:
      "Visível de praticamente toda a Terra, abriga as Três Marias (Cinturão de Órion), a supergigante vermelha Betelgeuse e a famosa Nebulosa de Órion (M42).",
    stars: [
      {
        id: "betelgeuse",
        name: "Betelgeuse",
        raHours: 5.919,
        decDeg: 7.407,
        mag: 0.5,
        colorHex: "#FF9F68",
      },
      {
        id: "bellatrix",
        name: "Bellatrix",
        raHours: 5.419,
        decDeg: 6.35,
        mag: 1.64,
        colorHex: "#B5D8FF",
      },
      {
        id: "alnitak",
        name: "Alnitak",
        raHours: 5.679,
        decDeg: -1.943,
        mag: 1.77,
        colorHex: "#A8D0FF",
      },
      {
        id: "alnilam",
        name: "Alnilam",
        raHours: 5.603,
        decDeg: -1.202,
        mag: 1.69,
        colorHex: "#A8D0FF",
      },
      {
        id: "mintaka",
        name: "Mintaka",
        raHours: 5.533,
        decDeg: -0.299,
        mag: 2.23,
        colorHex: "#B5D8FF",
      },
      {
        id: "saiph",
        name: "Saiph",
        raHours: 5.796,
        decDeg: -9.67,
        mag: 2.09,
        colorHex: "#B5D8FF",
      },
      {
        id: "rigel",
        name: "Rigel",
        raHours: 5.242,
        decDeg: -8.202,
        mag: 0.13,
        colorHex: "#A6D4FF",
      },
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    id: "escorpiao",
    namePt: "Escorpião",
    latinName: "Scorpius",
    hemisphere: "Sul",
    bestSeasonBrazil: "Inverno (junho a setembro)",
    brightestStar: "Antares (α Scorpii)",
    summary:
      "Uma das constelações mais marcantes do céu de inverno brasileiro, localizada na direção do centro da Via Láctea e liderada pela supergigante vermelha Antares.",
    stars: [
      {
        id: "acrab",
        name: "Acrab",
        raHours: 16.091,
        decDeg: -19.805,
        mag: 2.62,
        colorHex: "#B5D8FF",
      },
      {
        id: "dschubba",
        name: "Dschubba",
        raHours: 16.005,
        decDeg: -22.622,
        mag: 2.32,
        colorHex: "#B5D8FF",
      },
      {
        id: "antares",
        name: "Antares",
        raHours: 16.49,
        decDeg: -26.432,
        mag: 0.96,
        colorHex: "#FF8E5C",
      },
      {
        id: "larawag",
        name: "Larawag (ε Sco)",
        raHours: 16.836,
        decDeg: -34.293,
        mag: 2.29,
        colorHex: "#FFD196",
      },
      {
        id: "sargas",
        name: "Sargas",
        raHours: 17.622,
        decDeg: -42.998,
        mag: 1.87,
        colorHex: "#FFF2D4",
      },
      {
        id: "shaula",
        name: "Shaula",
        raHours: 17.56,
        decDeg: -37.104,
        mag: 1.63,
        colorHex: "#A8D0FF",
      },
      {
        id: "lesath",
        name: "Lesath",
        raHours: 17.513,
        decDeg: -37.296,
        mag: 2.69,
        colorHex: "#B5D8FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "cao-maior",
    namePt: "Cão Maior",
    latinName: "Canis Major",
    hemisphere: "Sul",
    bestSeasonBrazil: "Verão (janeiro a março)",
    brightestStar: "Sirius (α Canis Majoris)",
    summary:
      "Abriga Sirius, a estrela mais brilhante de todo o céu noturno (a cerca de 8,6 anos-luz da Terra), localizada logo abaixo do Cinturão de Órion.",
    stars: [
      {
        id: "sirius",
        name: "Sirius",
        raHours: 6.752,
        decDeg: -16.716,
        mag: -1.46,
        colorHex: "#DCEEFF",
      },
      {
        id: "mirzam",
        name: "Mirzam",
        raHours: 6.378,
        decDeg: -17.956,
        mag: 1.98,
        colorHex: "#B5D8FF",
      },
      {
        id: "wezen",
        name: "Wezen",
        raHours: 7.14,
        decDeg: -26.393,
        mag: 1.84,
        colorHex: "#FFF2CC",
      },
      {
        id: "adhara",
        name: "Adhara",
        raHours: 6.977,
        decDeg: -28.972,
        mag: 1.5,
        colorHex: "#A8D0FF",
      },
      {
        id: "aludra",
        name: "Aludra",
        raHours: 7.402,
        decDeg: -29.303,
        mag: 2.45,
        colorHex: "#B5D8FF",
      },
    ],
    lines: [
      [0, 1],
      [0, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    id: "centauro",
    namePt: "Centauro",
    latinName: "Centaurus",
    hemisphere: "Sul",
    bestSeasonBrazil: "Outono (abril a junho)",
    brightestStar: "Alpha Centauri (Rigil Kentaurus)",
    summary:
      "Contém o sistema estelar mais próximo do Sol — Alpha Centauri e Proxima Centauri (4,24 anos-luz), onde orbita o exoplaneta confirmado mais próximo da Terra.",
    stars: [
      {
        id: "alpha-cen",
        name: "Alpha Centauri",
        raHours: 14.66,
        decDeg: -60.834,
        mag: -0.01,
        colorHex: "#FFF1C4",
      },
      {
        id: "hadar",
        name: "Hadar (β Cen)",
        raHours: 14.064,
        decDeg: -60.373,
        mag: 0.61,
        colorHex: "#A8D0FF",
      },
      {
        id: "menkent",
        name: "Menkent",
        raHours: 14.111,
        decDeg: -36.37,
        mag: 2.06,
        colorHex: "#FFD296",
      },
      {
        id: "muhlifain",
        name: "Muhlifain (γ Cen)",
        raHours: 12.692,
        decDeg: -48.96,
        mag: 2.17,
        colorHex: "#E2EEFF",
      },
      {
        id: "epsilon-cen",
        name: "ε Centauri",
        raHours: 13.665,
        decDeg: -53.466,
        mag: 2.3,
        colorHex: "#B5D8FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 4],
      [4, 2],
      [4, 3],
    ],
  },
  {
    id: "touro",
    namePt: "Touro",
    latinName: "Taurus",
    hemisphere: "Equatorial (ambos)",
    bestSeasonBrazil: "Verão (novembro a fevereiro)",
    brightestStar: "Aldebarã (α Tauri)",
    summary:
      "Constelação zodiacal famosa pela gigante alaranjada Aldebarã, pelo aglomerado das Híades em formato de 'V' e pelas Plêiades (M45).",
    stars: [
      {
        id: "aldebaran",
        name: "Aldebarã",
        raHours: 4.599,
        decDeg: 16.509,
        mag: 0.85,
        colorHex: "#FFB070",
      },
      {
        id: "elnath",
        name: "Elnath",
        raHours: 5.438,
        decDeg: 28.607,
        mag: 1.65,
        colorHex: "#B8DBFF",
      },
      {
        id: "tianguan",
        name: "ζ Tauri",
        raHours: 5.627,
        decDeg: 21.143,
        mag: 3.0,
        colorHex: "#B8DBFF",
      },
      {
        id: "ain",
        name: "Ain (ε Tau)",
        raHours: 4.477,
        decDeg: 19.18,
        mag: 3.53,
        colorHex: "#FFD79E",
      },
      {
        id: "alcyone",
        name: "Alcyone (Plêiades)",
        raHours: 3.791,
        decDeg: 24.105,
        mag: 2.87,
        colorHex: "#A8D8FF",
      },
    ],
    lines: [
      [1, 3],
      [3, 0],
      [0, 2],
      [3, 4],
    ],
  },
  {
    id: "leao",
    namePt: "Leão",
    latinName: "Leo",
    hemisphere: "Equatorial (ambos)",
    bestSeasonBrazil: "Outono (março a maio)",
    brightestStar: "Regulus (α Leonis)",
    summary:
      "Fácil de identificar pelo arco em forma de foice ao redor de Regulus e pelo triângulo traseiro que termina em Denebola.",
    stars: [
      {
        id: "regulus",
        name: "Regulus",
        raHours: 10.139,
        decDeg: 11.967,
        mag: 1.35,
        colorHex: "#BDDFFF",
      },
      {
        id: "algieba",
        name: "Algieba",
        raHours: 10.333,
        decDeg: 19.841,
        mag: 2.08,
        colorHex: "#FFD99B",
      },
      {
        id: "adhaf",
        name: "Adhafera",
        raHours: 10.278,
        decDeg: 23.417,
        mag: 3.44,
        colorHex: "#FFF4D8",
      },
      {
        id: "zosma",
        name: "Zosma",
        raHours: 11.235,
        decDeg: 20.524,
        mag: 2.56,
        colorHex: "#E6F0FF",
      },
      {
        id: "denebola",
        name: "Denebola",
        raHours: 11.818,
        decDeg: 14.572,
        mag: 2.14,
        colorHex: "#E6F0FF",
      },
      {
        id: "chertan",
        name: "Chertan",
        raHours: 11.237,
        decDeg: 15.429,
        mag: 3.33,
        colorHex: "#E6F0FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 0],
    ],
  },
  {
    id: "ursa-maior",
    namePt: "Ursa Maior",
    latinName: "Ursa Major",
    hemisphere: "Norte",
    bestSeasonBrazil: "Outono (norte/nordeste do Brasil, abril a junho)",
    brightestStar: "Alioth (ε Ursae Majoris)",
    summary:
      "Abriga o famoso asterismo do Grande Carro (Big Dipper). As estrelas Dubhe e Merak apontam diretamente para Polaris, a Estrela Polar do Norte.",
    stars: [
      {
        id: "dubhe",
        name: "Dubhe",
        raHours: 11.062,
        decDeg: 61.751,
        mag: 1.79,
        colorHex: "#FFD394",
      },
      {
        id: "merak",
        name: "Merak",
        raHours: 11.031,
        decDeg: 56.382,
        mag: 2.37,
        colorHex: "#E4F0FF",
      },
      {
        id: "phecda",
        name: "Phecda",
        raHours: 11.897,
        decDeg: 53.695,
        mag: 2.44,
        colorHex: "#E4F0FF",
      },
      {
        id: "megrez",
        name: "Megrez",
        raHours: 12.257,
        decDeg: 57.033,
        mag: 3.31,
        colorHex: "#E4F0FF",
      },
      {
        id: "alioth",
        name: "Alioth",
        raHours: 12.901,
        decDeg: 55.96,
        mag: 1.77,
        colorHex: "#E4F0FF",
      },
      {
        id: "mizar",
        name: "Mizar",
        raHours: 13.399,
        decDeg: 54.925,
        mag: 2.23,
        colorHex: "#E4F0FF",
      },
      {
        id: "alkaid",
        name: "Alkaid",
        raHours: 13.792,
        decDeg: 49.313,
        mag: 1.86,
        colorHex: "#B5D8FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "cassiopeia",
    namePt: "Cassiopeia",
    latinName: "Cassiopeia",
    hemisphere: "Norte",
    bestSeasonBrazil: "Primavera (extremo norte do Brasil, outubro a dezembro)",
    brightestStar: "Schedar (α Cassiopeiae)",
    summary:
      "Reconhecível instantaneamente pelo desenho em 'W' ou 'M' no plano da Via Láctea boreal.",
    stars: [
      {
        id: "caph",
        name: "Caph",
        raHours: 0.153,
        decDeg: 59.15,
        mag: 2.27,
        colorHex: "#FFF2D2",
      },
      {
        id: "schedar",
        name: "Schedar",
        raHours: 0.675,
        decDeg: 56.537,
        mag: 2.23,
        colorHex: "#FFD094",
      },
      {
        id: "gamma-cas",
        name: "γ Cassiopeiae",
        raHours: 0.945,
        decDeg: 60.717,
        mag: 2.47,
        colorHex: "#B5D8FF",
      },
      {
        id: "ruchbah",
        name: "Ruchbah",
        raHours: 1.43,
        decDeg: 60.235,
        mag: 2.68,
        colorHex: "#E4F0FF",
      },
      {
        id: "segin",
        name: "Segin",
        raHours: 1.906,
        decDeg: 63.67,
        mag: 3.37,
        colorHex: "#B5D8FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: "cisne",
    namePt: "Cisne",
    latinName: "Cygnus",
    hemisphere: "Norte",
    bestSeasonBrazil: "Inverno e Primavera (julho a outubro)",
    brightestStar: "Deneb (α Cygni)",
    summary:
      "Conhecida como a Cruz do Norte, voa ao longo da faixa luminosa da Via Láctea. Na direção de Cisne e Lira está o campo original do telescópio Kepler, onde milhares de exoplanetas foram descobertos.",
    stars: [
      {
        id: "deneb",
        name: "Deneb",
        raHours: 20.69,
        decDeg: 45.28,
        mag: 1.25,
        colorHex: "#E6F2FF",
      },
      {
        id: "sadr",
        name: "Sadr",
        raHours: 20.37,
        decDeg: 40.257,
        mag: 2.2,
        colorHex: "#FFF0C8",
      },
      {
        id: "albireo",
        name: "Albireo",
        raHours: 19.512,
        decDeg: 27.96,
        mag: 3.08,
        colorHex: "#FFD08C",
      },
      {
        id: "gienah",
        name: "Gienah",
        raHours: 20.77,
        decDeg: 33.97,
        mag: 2.46,
        colorHex: "#FFD69B",
      },
      {
        id: "fawaris",
        name: "Fawaris (δ Cyg)",
        raHours: 19.75,
        decDeg: 45.131,
        mag: 2.87,
        colorHex: "#CCE3FF",
      },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
] as const;

/**
 * Converte coordenadas celestes J2000 (RA em horas, Dec em graus) em posição 3D
 * sobre uma esfera celeste de raio `sphereRadius` (referencial Y-up Three.js).
 */
export function celestialToSphere3D(
  raHours: number,
  decDeg: number,
  sphereRadius: number
): [number, number, number] {
  const raRad = (raHours / 24) * Math.PI * 2;
  const decRad = (decDeg * Math.PI) / 180;
  const cosDec = Math.cos(decRad);
  const x = sphereRadius * cosDec * Math.cos(raRad);
  const y = sphereRadius * Math.sin(decRad);
  const z = -sphereRadius * cosDec * Math.sin(raRad);
  return [x, y, z];
}
