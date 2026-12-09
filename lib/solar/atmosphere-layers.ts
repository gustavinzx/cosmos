/**
 * Camadas verificadas da atmosfera da Terra para a jornada de subida do Home.
 * Fontes oficiais: NASA Earth Science ("Earth's Atmosphere: A Multi-layered Cake")
 * e NOAA SciJinks ("Layers of the Atmosphere").
 */

export interface AtmosphereLayer {
  id: string;
  order: string;
  name: string;
  subtitle: string;
  altitudeRange: string;
  altitudeKm: number;
  temperature: string;
  highlightBadge: string;
  description: string;
  keyPhenomena: readonly string[];
  skyColorHex: string;
  accentHex: string;
  sourceName: string;
  sourceUrl: string;
}

export const EARTH_ATMOSPHERE_LAYERS: readonly AtmosphereLayer[] = [
  {
    id: "troposfera",
    order: "01",
    name: "Troposfera",
    subtitle: "Onde a vida respira e o clima acontece",
    altitudeRange: "0 a 12 km",
    altitudeKm: 6,
    temperature: "+15 °C até −55 °C",
    highlightBadge: "~75% da massa do ar",
    description:
      "A camada mais baixa e densa da atmosfera terrestre. Concentra praticamente todo o vapor d'água, forma nuvens, chuvas, ventos e abriga o ar que respiramos.",
    keyPhenomena: [
      "Nuvens, chuvas e tempestades",
      "Voos comerciais de cruzeiro (~10–12 km)",
      "Monte Everest atinge 8,85 km dentro desta camada",
    ],
    skyColorHex: "#153666",
    accentHex: "#5CE1E6",
    sourceName: "NASA Science — Earth's Atmosphere",
    sourceUrl:
      "https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/",
  },
  {
    id: "estratosfera",
    order: "02",
    name: "Estratosfera & Camada de Ozônio",
    subtitle: "O escudo invisível contra radiação ultravioleta",
    altitudeRange: "12 a 50 km",
    altitudeKm: 30,
    temperature: "−55 °C até 0 °C",
    highlightBadge: "Camada de Ozônio (15–35 km)",
    description:
      "Acima das tempestades, o ar é seco e estratificado. Entre 15 e 35 km concentra-se a Camada de Ozônio (O₃), que absorve a maior parte da radiação UV solar e aquece esta região.",
    keyPhenomena: [
      "Absorção de radiação ultravioleta pela Camada de Ozônio",
      "Balões meteorológicos atingem ~30–40 km",
      "Ar extremamente estável com quase nenhuma nuvem",
    ],
    skyColorHex: "#0E254D",
    accentHex: "#5CE1E6",
    sourceName: "NASA Science — Earth's Atmosphere",
    sourceUrl:
      "https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/",
  },
  {
    id: "mesosfera",
    order: "03",
    name: "Mesosfera",
    subtitle: "A camada mais fria e o escudo contra meteoros",
    altitudeRange: "50 a 85 km",
    altitudeKm: 68,
    temperature: "0 °C até −90 °C",
    highlightBadge: "Estrelas cadentes",
    description:
      "Aqui a temperatura volta a despencar até cerca de −90 °C no topo. O atrito com o ar desta camada vaporiza a maioria dos pequenos meteoroides antes que atinjam o solo.",
    keyPhenomena: [
      "Meteoros queimam criando trilhas luminosas no céu",
      "Nuvens noctilucentes — as mais altas da Terra",
      "Alta demais para aviões e baixa demais para satélites",
    ],
    skyColorHex: "#0A1836",
    accentHex: "#7AA8FF",
    sourceName: "NOAA SciJinks — Layers of the Atmosphere",
    sourceUrl: "https://scijinks.gov/atmosphere-layers/",
  },
  {
    id: "termosfera",
    order: "04",
    name: "Termosfera & Auroras",
    subtitle: "Linha de Kármán, auroras e órbita da ISS",
    altitudeRange: "85 a 600 km",
    altitudeKm: 408,
    temperature: "Alta energia cinética solar",
    highlightBadge: "ISS a ~400 km · Linha de Kármán (100 km)",
    description:
      "A partir de 100 km (Linha de Kármán) inicia-se a fronteira convencional do espaço. Partículas solares interagem com o campo magnético formando auroras, enquanto a Estação Espacial Internacional orbita a ~400 km.",
    keyPhenomena: [
      "Linha de Kármán (100 km): fronteira reconhecida do espaço",
      "Auroras boreais e austrais causadas pelo vento solar",
      "Órbita da Estação Espacial Internacional (~400 km)",
    ],
    skyColorHex: "#071024",
    accentHex: "#4CE0A8",
    sourceName: "NASA Science — Earth's Atmosphere",
    sourceUrl:
      "https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/",
  },
  {
    id: "exosfera",
    order: "05",
    name: "Exosfera",
    subtitle: "A fronteira tênue onde a atmosfera se dissolve no vácuo",
    altitudeRange: "600 a 10 000 km",
    altitudeKm: 3200,
    temperature: "Gás extremamente rarefeito",
    highlightBadge: "Transição para o vácuo",
    description:
      "A última fronteira da Terra. As moléculas de hidrogênio e hélio ficam tão distantes entre si que raramente colidem, escapando gradualmente para o espaço interplanetário.",
    keyPhenomena: [
      "Átomos leves escapam lentamente da gravidade terrestre",
      "Órbitas de satélites de navegação e observação",
      "Céu permanentemente negro mesmo sob luz solar direta",
    ],
    skyColorHex: "#060B18",
    accentHex: "#F4B860",
    sourceName: "NASA Science — Earth's Atmosphere",
    sourceUrl:
      "https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/",
  },
  {
    id: "espaco-profundo",
    order: "06",
    name: "Espaço Profundo",
    subtitle: "Da Terra ao Sistema Solar, constelações e galáxias",
    altitudeRange: "Acima de 10 000 km",
    altitudeKm: 384400,
    temperature: "Radiação cósmica e vácuo espacial",
    highlightBadge: "Portal aberto para o Cosmos 3D",
    description:
      "Você deixou a atmosfera terrestre para trás. Agora pode navegar livremente pelo Sistema Solar em 3D, abrir camadas internas dos planetas, observar constelações reais e explorar exoplanetas.",
    keyPhenomena: [
      "Sistema Solar 3D com Sol clicável e corte de camadas planetárias",
      "Mapa de constelações reais e vizinhança estelar em 3D",
      "Astronauta 3D interativo para navegar entre destinos",
    ],
    skyColorHex: "#060A14",
    accentHex: "#F4B860",
    sourceName: "NASA Solar System Exploration",
    sourceUrl: "https://science.nasa.gov/solar-system/",
  },
] as const;
