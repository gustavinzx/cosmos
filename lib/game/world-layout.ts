import type { NaveStationId } from "@/lib/nave/ship-graph";

export type GameWingId = "central" | "norte" | "leste" | "oeste" | "sul";

export type GameCameraMode = "third-person" | "first-person" | "top-down";

export type GameToyId =
  | "toy-zerog"
  | "toy-rocket"
  | "toy-gravity-scale"
  | "toy-hydroponics"
  | "toy-telescope"
  | "toy-beacon"
  | "toy-earth-layers"
  | "toy-meteor"
  | "toy-moon-rock"
  | "toy-golden-record"
  | "toy-blackhole"
  | "toy-jukebox"
  | "toy-wow-signal"
  | "toy-sputnik-laika"
  | "toy-space-coffee";

export interface ObservatoryStationNode {
  id: NaveStationId;
  wing: GameWingId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  route: string;
  accentHex: string;
  /** Posição do pedestal/console 3D no mapa */
  pos: [number, number];
  /** Raio de proximidade para exibir o prompt [E] */
  interactRadius: number;
  /** Ponto seguro onde o teleporte/autopiloto para */
  spawnPos: [number, number];
  /** Direção (rad) que o astronauta olha ao chegar */
  spawnYaw: number;
}

export interface ObservatoryToyNode {
  id: GameToyId;
  wing: GameWingId;
  label: string;
  actionHint: string;
  categoryTag: string;
  scienceFact: string;
  sourceLabel: string;
  pos: [number, number];
  accentHex: string;
  interactRadius: number;
}

export interface CosmicStarCollectible {
  id: string;
  location: "ship" | "space";
  wingLabel: string;
  title: string;
  pos: [number, number, number];
}

export interface WingDoorSpec {
  id: "door-norte" | "door-leste" | "door-oeste" | "door-sul";
  wing: Exclude<GameWingId, "central">;
  label: string;
  accentHex: string;
  pos: [number, number];
  /** "z" = atravessa ao longo do eixo Z (Norte/Sul); "x" = eixo X (Leste/Oeste) */
  axis: "x" | "z";
}

export const PLANET_WEIGHT_SAMPLES = [
  { name: "Lua", gravityRatio: 0.165, kg70: "11,6 kg", color: "#CBD5E1" },
  { name: "Mercúrio", gravityRatio: 0.378, kg70: "26,5 kg", color: "#A8A29E" },
  { name: "Marte", gravityRatio: 0.379, kg70: "26,5 kg", color: "#FF7A4D" },
  { name: "Terra", gravityRatio: 1.0, kg70: "70,0 kg", color: "#38BDF8" },
  { name: "Saturno", gravityRatio: 1.065, kg70: "74,6 kg", color: "#FDE68A" },
  { name: "Júpiter", gravityRatio: 2.528, kg70: "177,0 kg", color: "#FFB830" },
] as const;

export const EARTH_CUTAWAY_LAYERS = [
  {
    name: "Crosta Terrestre",
    depth: "0 a 70 km",
    temp: "~20 °C a 400 °C",
    detail:
      "Camada rochosa fina onde vivem os oceanos, continentes e toda a biosfera.",
  },
  {
    name: "Manto Rochoso",
    depth: "70 a 2.900 km",
    temp: "~1.000 °C a 3.700 °C",
    detail:
      "Rocha quente em convecção lenta que move as placas tectônicas da Terra.",
  },
  {
    name: "Núcleo Externo Líquido",
    depth: "2.900 a 5.150 km",
    temp: "~4.500 °C",
    detail:
      "Ferro e níquel fundidos em movimento — gera o campo magnético que nos protege!",
  },
  {
    name: "Núcleo Interno Sólido",
    depth: "5.150 a 6.371 km",
    temp: "~5.400 °C",
    detail:
      "Esfera sólida de ferro-níquel tão quente quanto a superfície do Sol, comprimida pela pressão.",
  },
] as const;

/**
 * Planta MK-II da Nave-Observatório Cosmos:
 * - Ponte Central Octogonal: raio caminhável 9.0
 * - 4 Vestíbulos estanques nas anteparas (±9.4) garantindo passagem somente pelas portas reais
 * - 4 Alas temáticas com dimensões distintas (Hangar Oeste mais amplo e alto)
 */
export const OBSERVATORY_BOUNDS = {
  plazaRadius: 9.0,
  north: { minX: -4.6, maxX: 4.6, minZ: -23.2, maxZ: -10.1 },
  south: { minX: -5.4, maxX: 5.4, minZ: 10.1, maxZ: 25.4 },
  east: { minX: 10.1, maxX: 26.8, minZ: -5.4, maxZ: 5.4 },
  west: { minX: -27.2, maxX: -10.1, minZ: -5.8, maxZ: 5.8 },
  northDoor: { minX: -1.9, maxX: 1.9, minZ: -10.4, maxZ: -7.8 },
  southDoor: { minX: -1.9, maxX: 1.9, minZ: 7.8, maxZ: 10.4 },
  eastDoor: { minX: 7.8, maxX: 10.4, minZ: -1.9, maxZ: 1.9 },
  westDoor: { minX: -10.4, maxX: -7.8, minZ: -2.1, maxZ: 2.1 },
  warpGatePos: [0, -21.8] as readonly [number, number],
  warpGateRadius: 3.0,
  walkSpeed: 7.4,
  sprintSpeed: 12.2,
  /** Gravidade espacial leve dentro da nave (~0,55g) para sensação autêntica de estação orbital */
  jumpVelocity: 7.4,
  zeroGJumpVelocity: 8.6,
  gravity: 12.4,
  zeroGGravity: 4.8,
  jetpackThrust: 21.0,
  maxJumpHeight: 5.4,
} as const;

export function worldToRadarSvg(v: number): number {
  return 60 + (v / 30) * 50;
}

export interface CircleObstacle {
  x: number;
  z: number;
  radius: number;
}

/**
 * Obstáculos físicos reais (pedestais das 10 estações e consoles centrais) para
 * deslizamento suave sem paredes invisíveis e sem atravessar objetos 3D.
 */
export const OBSERVATORY_OBSTACLES: readonly CircleObstacle[] = [
  // Ponte Central: console holográfico em (0, -1.2), alavanca Zero-G e bancada do foguete
  { x: 0, z: -1.2, radius: 1.55 },
  { x: 5.6, z: -5.2, radius: 0.6 },
  { x: -5.6, z: -5.2, radius: 0.65 },
  // Ala Leste
  { x: 16.4, z: -4.0, radius: 1.1 },
  { x: 16.4, z: 4.0, radius: 1.1 },
  { x: 24.6, z: 0, radius: 1.4 },
  // Ala Oeste — Hangar NASA 3D
  { x: -24.4, z: 0, radius: 2.0 },
  { x: -16.6, z: -4.2, radius: 1.1 },
  { x: -16.6, z: 4.2, radius: 1.1 },
  // Ala Sul
  { x: -4.0, z: 16.4, radius: 1.1 },
  { x: 4.0, z: 16.4, radius: 1.1 },
  { x: 0, z: 23.4, radius: 1.2 },
];

/**
 * Obstáculos físicos na superfície planetária pousada (Nave, Rover, Beacon e Viking Lander).
 */
export const SURFACE_OBSTACLES: readonly CircleObstacle[] = [
  { x: 5.4, z: -2.5, radius: 2.35 },
  { x: -4.6, z: -1.6, radius: 1.4 },
  { x: 0, z: -5.2, radius: 1.7 },
  { x: -2.6, z: -5.0, radius: 1.35 },
];

export function resolveCircleObstacles(
  x: number,
  z: number,
  obstacles: readonly CircleObstacle[],
  playerRadius = 0.48
): { x: number; z: number } {
  let outX = x;
  let outZ = z;
  for (const obs of obstacles) {
    const dx = outX - obs.x;
    const dz = outZ - obs.z;
    const minD = obs.radius + playerRadius;
    const d2 = dx * dx + dz * dz;
    if (d2 < minD * minD) {
      const d = Math.sqrt(d2) || 0.001;
      outX = obs.x + (dx / d) * minD;
      outZ = obs.z + (dz / d) * minD;
    }
  }
  return { x: outX, z: outZ };
}

export const WING_META: Record<
  GameWingId,
  { name: string; badge: string; accentHex: string }
> = {
  central: {
    name: "Praça Central · Ponte",
    badge: "CONVÉS 00",
    accentHex: "#FFB830",
  },
  norte: {
    name: "Ala Norte · Portal de Dobra",
    badge: "ALA NORTE",
    accentHex: "#FFB830",
  },
  leste: {
    name: "Ala Leste · Lab Terra & Hoje",
    badge: "ALA LESTE",
    accentHex: "#FF7A4D",
  },
  oeste: {
    name: "Ala Oeste · Hangar NASA 3D",
    badge: "ALA OESTE",
    accentHex: "#38BDF8",
  },
  sul: {
    name: "Ala Sul · Exoplanetas & Quiz",
    badge: "ALA SUL",
    accentHex: "#4ADE80",
  },
};

export const WING_DOORS: readonly WingDoorSpec[] = [
  {
    id: "door-norte",
    wing: "norte",
    label: "Portal · Sistema Solar",
    accentHex: "#F5B84B",
    pos: [0, -9.4],
    axis: "z",
  },
  {
    id: "door-leste",
    wing: "leste",
    label: "Lab Terra & Hoje",
    accentHex: "#56B4FF",
    pos: [9.4, 0],
    axis: "x",
  },
  {
    id: "door-oeste",
    wing: "oeste",
    label: "Hangar NASA 3D",
    accentHex: "#42D9E8",
    pos: [-9.4, 0],
    axis: "x",
  },
  {
    id: "door-sul",
    wing: "sul",
    label: "Observatório & Quiz",
    accentHex: "#34D399",
    pos: [0, 9.4],
    axis: "z",
  },
];

export const OBSERVATORY_STATIONS: readonly ObservatoryStationNode[] = [
  {
    id: "ponte",
    wing: "central",
    code: "00",
    label: "Ponte Central",
    shortLabel: "Ponte",
    subtitle: "Mesa Holográfica · Sonda Voyager NASA",
    route: "/",
    accentHex: "#F5B84B",
    pos: [0, -1.2],
    interactRadius: 3.6,
    spawnPos: [0, 3.8],
    spawnYaw: 0,
  },
  {
    id: "hoje",
    wing: "leste",
    code: "01",
    label: "Hoje no Espaço",
    shortLabel: "Hoje",
    subtitle: "APOD, NeoWs, Clima Solar + Asteroide Bennu GLB",
    route: "/hoje",
    accentHex: "#56B4FF",
    pos: [16.4, -4.0],
    interactRadius: 3.8,
    spawnPos: [16.4, -1.2],
    spawnYaw: 0,
  },
  {
    id: "universo",
    wing: "leste",
    code: "02",
    label: "Enciclopédia do Universo",
    shortLabel: "Universo",
    subtitle: "46 objetos verificados + Sonda Juno GLB",
    route: "/universo",
    accentHex: "#56B4FF",
    pos: [16.4, 4.0],
    interactRadius: 3.8,
    spawnPos: [16.4, 1.2],
    spawnYaw: Math.PI,
  },
  {
    id: "orrery",
    wing: "leste",
    code: "03",
    label: "Orrery · Data Real",
    shortLabel: "Orrery",
    subtitle: "Órbitas JPL 1800–2050 + Sonda Cassini GLB",
    route: "/universo/orrery",
    accentHex: "#F5B84B",
    pos: [24.6, 0],
    interactRadius: 4.0,
    spawnPos: [21.2, 0],
    spawnYaw: -Math.PI / 2,
  },
  {
    id: "missoes",
    wing: "oeste",
    code: "04",
    label: "Hangar · Missões 3D",
    shortLabel: "Hangar NASA",
    subtitle: "JWST, ISS, Saturn V e Apollo LM em 3D real",
    route: "/universo/missoes",
    accentHex: "#42D9E8",
    pos: [-24.4, 0],
    interactRadius: 4.6,
    spawnPos: [-20.0, 0],
    spawnYaw: Math.PI / 2,
  },
  {
    id: "vizinhanca",
    wing: "oeste",
    code: "05",
    label: "Vizinhança Estelar",
    shortLabel: "Estrelas",
    subtitle: "Mapa 3D ICRS + Telescópio Hubble GLB",
    route: "/universo/vizinhanca",
    accentHex: "#42D9E8",
    pos: [-16.6, -4.2],
    interactRadius: 3.8,
    spawnPos: [-16.6, -1.2],
    spawnYaw: 0,
  },
  {
    id: "galaxias",
    wing: "oeste",
    code: "06",
    label: "Galáxias & Grupo Local",
    shortLabel: "Galáxias",
    subtitle: "12 galáxias reais + Supernova Cas A GLB",
    route: "/universo/galaxias",
    accentHex: "#73BFFF",
    pos: [-16.6, 4.2],
    interactRadius: 3.8,
    spawnPos: [-16.6, 1.2],
    spawnYaw: Math.PI,
  },
  {
    id: "exoplanetas",
    wing: "sul",
    code: "07",
    label: "Exoplanetas",
    shortLabel: "Exoplanetas",
    subtitle: "Catálogo NASA 5.896 mundos + TESS GLB",
    route: "/exoplanetas",
    accentHex: "#34D399",
    pos: [-4.0, 16.4],
    interactRadius: 3.8,
    spawnPos: [-1.2, 16.4],
    spawnYaw: Math.PI / 2,
  },
  {
    id: "quiz",
    wing: "sul",
    code: "08",
    label: "Arena Quiz 3D",
    shortLabel: "Quiz 3D",
    subtitle: "Desafio interativo com ranking Supabase",
    route: "/quiz",
    accentHex: "#F5B84B",
    pos: [4.0, 16.4],
    interactRadius: 3.8,
    spawnPos: [1.2, 16.4],
    spawnYaw: -Math.PI / 2,
  },
  {
    id: "sobre",
    wing: "sul",
    code: "09",
    label: "Diário de Bordo",
    shortLabel: "Sobre",
    subtitle: "Traje NASA EMU GLB · Fontes e licenças",
    route: "/sobre",
    accentHex: "#42D9E8",
    pos: [0, 23.4],
    interactRadius: 3.8,
    spawnPos: [0, 20.0],
    spawnYaw: Math.PI,
  },
];

/**
 * 12 Experimentos & Brinquedos Espaciais Interativos espalhados pela Praça Central e 4 Alas!
 */
export const OBSERVATORY_TOYS: readonly ObservatoryToyNode[] = [
  {
    id: "toy-zerog",
    wing: "central",
    label: "Alavanca Gravidade Zero",
    actionHint: "Alternar Gravidade Zero",
    categoryTag: "FÍSICA ORBITAL",
    scienceFact:
      "Na Estação Espacial Internacional (a 400 km de altitude), a gravidade ainda é ~90% da superfície — astronautas flutuam porque estão em queda livre contínua em órbita!",
    sourceLabel: "NASA ISS Microgravity",
    pos: [5.6, -5.2],
    accentHex: "#42D9E8",
    interactRadius: 2.8,
  },
  {
    id: "toy-rocket",
    wing: "central",
    label: "Mini-Foguete de Bancada",
    actionHint: "Lançar Mini-Foguete!",
    categoryTag: "PROPULSÃO",
    scienceFact:
      "Para escapar da gravidade terrestre, um foguete precisa atingir ~11,2 km/s (mais de 40.000 km/h) — a chamada velocidade de escape, usando a 3ª Lei de Newton!",
    sourceLabel: "NASA Rocket Principles",
    pos: [-5.6, -5.2],
    accentHex: "#56B4FF",
    interactRadius: 2.8,
  },
  {
    id: "toy-gravity-scale",
    wing: "central",
    label: "Balança de Gravidade Planetária",
    actionHint: "Medir Peso em Outro Mundo",
    categoryTag: "GRAVIDADE",
    scienceFact:
      "Sua massa nunca muda, mas seu peso depende da gravidade local: alguém de 70 kg na Terra pesaria só 11,6 kg na Lua e incríveis 177 kg nas nuvens de Júpiter!",
    sourceLabel: "NASA Planetary Fact Sheet",
    pos: [-5.6, 5.2],
    accentHex: "#F5B84B",
    interactRadius: 2.8,
  },
  {
    id: "toy-hydroponics",
    wing: "central",
    label: "Estufa Hidropônica Espacial",
    actionHint: "Ativar Luz Veggie (ISS)",
    categoryTag: "ASTROBIOLOGIA",
    scienceFact:
      "A bordo da ISS, o experimento Veggie da NASA cultiva alfaces e flores usando LEDs vermelho-azulados (mais eficientes para a fotossíntese sem luz solar direta).",
    sourceLabel: "NASA Veggie Plant Growth",
    pos: [5.6, 5.2],
    accentHex: "#34D399",
    interactRadius: 2.8,
  },
  {
    id: "toy-telescope",
    wing: "norte",
    label: "Telescópio Infravermelho de Cúpula",
    actionHint: "Mirar Telescópio no Espaço",
    categoryTag: "OBSERVAÇÃO",
    scienceFact:
      "A luz viaja a 299.792 km/s — olhar galáxias a bilhões de anos-luz com o James Webb é literalmente observar o passado do Universo quando ele ainda era jovem!",
    sourceLabel: "NASA JWST Science",
    pos: [3.6, -15.4],
    accentHex: "#42D9E8",
    interactRadius: 2.8,
  },
  {
    id: "toy-beacon",
    wing: "leste",
    label: "Botão de Alerta Solar",
    actionHint: "Testar Sirene de Clima Solar",
    categoryTag: "CLIMA ESPACIAL",
    scienceFact:
      "Quando ejeções de massa coronal (CMEs) do Sol atingem a magnetosfera da Terra, partículas carregadas excitam oxigênio e nitrogênio criando as auroras polares!",
    sourceLabel: "NOAA SWPC / NASA DONKI",
    pos: [12.4, -4.4],
    accentHex: "#F87171",
    interactRadius: 2.6,
  },
  {
    id: "toy-earth-layers",
    wing: "leste",
    label: "Globo Cortado da Terra 3D",
    actionHint: "Explodir Camadas da Terra",
    categoryTag: "GEOFÍSICA",
    scienceFact:
      "O núcleo interno sólido da Terra atinge ~5.400 °C — quase a mesma temperatura da fotosfera do Sol — enquanto o núcleo externo líquido cria nosso escudo magnético.",
    sourceLabel: "USGS / NASA Earth Observatory",
    pos: [21.2, -4.4],
    accentHex: "#42D9E8",
    interactRadius: 2.8,
  },
  {
    id: "toy-meteor",
    wing: "leste",
    label: "Simulador de Impacto de Asteroides",
    actionHint: "Disparar Chuva de Meteoros",
    categoryTag: "DEFESA PLANETÁRIA",
    scienceFact:
      "Em 2022, a missão DART da NASA colidiu de propósito com o asteroide Dimorphos e provou pela primeira vez que podemos desviar a órbita de um corpo celeste!",
    sourceLabel: "NASA Planetary Defense (DART)",
    pos: [21.2, 4.4],
    accentHex: "#56B4FF",
    interactRadius: 2.8,
  },
  {
    id: "toy-moon-rock",
    wing: "oeste",
    label: "Scanner de Rocha Lunar Apollo",
    actionHint: "Escanear Amostra Lunar",
    categoryTag: "EXPLORAÇÃO LUNAR",
    scienceFact:
      "Entre 1969 e 1972, os astronautas das missões Apollo trouxeram 382 kg de rochas e solo lunar — provas decisivas de que a Lua nasceu de um impacto gigante na Terra jovem.",
    sourceLabel: "NASA Lunar Sample Laboratory",
    pos: [-12.4, -4.6],
    accentHex: "#73BFFF",
    interactRadius: 2.8,
  },
  {
    id: "toy-golden-record",
    wing: "oeste",
    label: "Disco de Ouro da Voyager (1977)",
    actionHint: "Tocar Mensagem Interestelar",
    categoryTag: "ESPAÇO INTERESTELAR",
    scienceFact:
      "As sondas Voyager 1 e 2 carregam discos de cobre banhados a ouro com saudações em 55 idiomas (incluindo português!), músicas de Bach a Chuck Berry e um mapa de pulsares.",
    sourceLabel: "NASA JPL Voyager Golden Record",
    pos: [-12.4, 4.6],
    accentHex: "#F5B84B",
    interactRadius: 2.8,
  },
  {
    id: "toy-blackhole",
    wing: "sul",
    label: "Simulador de Buraco Negro",
    actionHint: "Disparar Pulso Gravitacional",
    categoryTag: "RELATIVIDADE",
    scienceFact:
      "Além do horizonte de eventos de um buraco negro, nem a luz escapa! Em 2019 e 2022, o telescópio EHT fotografou a sombra de M87* e de Sagitário A*, no centro da Via Láctea.",
    sourceLabel: "NASA / Event Horizon Telescope",
    pos: [-4.2, 21.4],
    accentHex: "#73BFFF",
    interactRadius: 2.9,
  },
  {
    id: "toy-jukebox",
    wing: "sul",
    label: "Sintetizador de Sons Cósmicos",
    actionHint: "Tocar Sonificação Espacial",
    categoryTag: "SONIFICAÇÃO NASA",
    scienceFact:
      "O espaço é quase vácuo, mas a NASA converte ondas de plasma, campos magnéticos e luz de telescópios (Chandra, Hubble e JWST) em música científica chamada sonificação.",
    sourceLabel: "NASA Chandra Sonification",
    pos: [-4.2, 12.2],
    accentHex: "#34D399",
    interactRadius: 2.6,
  },
  {
    id: "toy-wow-signal",
    wing: "norte",
    label: "Terminal do Sinal 'Wow!' (1977)",
    actionHint: "Decodificar Sinal 6EQUJ5",
    categoryTag: "EASTER EGG · SETI",
    scienceFact:
      "Em 15 de agosto de 1977, o radiotelescópio Big Ear em Ohio captou um sinal de rádio de 72 segundos tão forte que o astrônomo Jerry Ehman circulou '6EQUJ5' e escreveu 'Wow!' na folha. A origem nunca foi confirmada.",
    sourceLabel: "Ohio State Radio Observatory / SETI",
    pos: [-3.6, -15.4],
    accentHex: "#34D399",
    interactRadius: 2.8,
  },
  {
    id: "toy-sputnik-laika",
    wing: "oeste",
    label: "Memorial Sputnik & Laika (1957)",
    actionHint: "Ouvir Bip-Bip Histórico",
    categoryTag: "EASTER EGG · HISTÓRIA",
    scienceFact:
      "Em 4 de outubro de 1957, o Sputnik 1 inaugurou a Era Espacial emitindo pulsos de rádio captados no mundo inteiro. Um mês depois, a cadelinha Laika tornou-se o primeiro ser vivo terrestre em órbita.",
    sourceLabel: "NASA History — Sputnik",
    pos: [-21.2, -4.6],
    accentHex: "#42D9E8",
    interactRadius: 2.8,
  },
  {
    id: "toy-space-coffee",
    wing: "sul",
    label: "Xícara de Café Zero-G (ISS)",
    actionHint: "Testar Xícara Capilar",
    categoryTag: "EASTER EGG · ISS",
    scienceFact:
      "Em microgravidade, líquidos viram esferas flutuantes e não descem de copos comuns. Engenheiros criaram uma xícara com geometria capilar real usada na ISS para que o café suba sozinho até a borda.",
    sourceLabel: "NASA ISS Capillary Beverage",
    pos: [4.2, 21.4],
    accentHex: "#F5B84B",
    interactRadius: 2.8,
  },
];

export const COSMIC_STARS: readonly CosmicStarCollectible[] = [
  {
    id: "star-plaza-dome",
    location: "ship",
    wingLabel: "Praça Central",
    title: "Estrela da Ponte (use o Jetpack!)",
    pos: [-4.2, 2.2, -1.2],
  },
  {
    id: "star-plaza-east",
    location: "ship",
    wingLabel: "Praça Central",
    title: "Estrela do Capitão",
    pos: [6.4, 1.35, 0.8],
  },
  {
    id: "star-north-gate",
    location: "ship",
    wingLabel: "Ala Norte",
    title: "Estrela do Portal de Dobra",
    pos: [2.4, 1.85, -18.2],
  },
  {
    id: "star-east-bennu",
    location: "ship",
    wingLabel: "Ala Leste",
    title: "Estrela do Asteroide Bennu",
    pos: [20.6, 1.5, 0],
  },
  {
    id: "star-east-orrery",
    location: "ship",
    wingLabel: "Ala Leste",
    title: "Estrela de Cassini (use o Jetpack!)",
    pos: [24.6, 2.8, 3.2],
  },
  {
    id: "star-west-hangar",
    location: "ship",
    wingLabel: "Ala Oeste",
    title: "Estrela do Hangar James Webb",
    pos: [-21.5, 2.8, 3.4],
  },
  {
    id: "star-west-hubble",
    location: "ship",
    wingLabel: "Ala Oeste",
    title: "Estrela do Telescópio Hubble",
    pos: [-16.6, 2.25, -2.8],
  },
  {
    id: "star-south-quiz",
    location: "ship",
    wingLabel: "Ala Sul",
    title: "Estrela da Arena Quiz",
    pos: [0, 2.3, 18.8],
  },
  {
    id: "star-space-earth",
    location: "space",
    wingLabel: "Sistema Solar",
    title: "Estrela da Órbita Terrestre",
    pos: [12.5, 2.2, -9.5],
  },
  {
    id: "star-space-saturn",
    location: "space",
    wingLabel: "Sistema Solar",
    title: "Estrela dos Anéis de Saturno",
    pos: [-26.5, 2.8, -19.0],
  },
];

function isInsideRect(
  x: number,
  z: number,
  r: { minX: number; maxX: number; minZ: number; maxZ: number }
): boolean {
  return x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ;
}

/**
 * Garante que o astronauta caminhe livremente por toda a Praça Central e as 4 Alas
 * com deslizamento suave nas paredes (sem travar nem atravessar o casco).
 */
export function clampObservatoryPosition(
  x: number,
  z: number
): { x: number; z: number } {
  const {
    plazaRadius,
    north,
    south,
    east,
    west,
    northDoor,
    southDoor,
    eastDoor,
    westDoor,
  } = OBSERVATORY_BOUNDS;
  const zones = [
    north,
    south,
    east,
    west,
    northDoor,
    southDoor,
    eastDoor,
    westDoor,
  ];

  if (x * x + z * z <= plazaRadius * plazaRadius) return { x, z };
  for (const rect of zones) {
    if (isInsideRect(x, z, rect)) return { x, z };
  }

  const candidates: Array<{ x: number; z: number }> = [];
  const dist = Math.hypot(x, z) || 1;
  candidates.push({
    x: (x / dist) * plazaRadius,
    z: (z / dist) * plazaRadius,
  });

  for (const rect of zones) {
    candidates.push({
      x: Math.max(rect.minX, Math.min(rect.maxX, x)),
      z: Math.max(rect.minZ, Math.min(rect.maxZ, z)),
    });
  }

  let best = candidates[0];
  let bestD2 = Infinity;
  for (const c of candidates) {
    const dx = c.x - x;
    const dz = c.z - z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      best = c;
    }
  }
  return best;
}

/**
 * Resolve obstáculos e limites do casco em duas passadas para impedir que um
 * obstáculo próximo à parede empurre o personagem para fora dos limites.
 */
export function clampAndResolveObservatory(
  x: number,
  z: number,
  playerRadius = 0.48
): { x: number; z: number } {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return { x: 0, z: 3.8 };
  }
  const firstClamp = clampObservatoryPosition(x, z);
  const firstObs = resolveCircleObstacles(
    firstClamp.x,
    firstClamp.z,
    OBSERVATORY_OBSTACLES,
    playerRadius
  );
  const secondClamp = clampObservatoryPosition(firstObs.x, firstObs.z);
  const secondObs = resolveCircleObstacles(
    secondClamp.x,
    secondClamp.z,
    OBSERVATORY_OBSTACLES,
    playerRadius
  );
  return clampObservatoryPosition(secondObs.x, secondObs.z);
}

/**
 * Altura máxima caminhável/voadora (pés do astronauta) abaixo do teto real:
 * - Na cúpula central panorâmica: máximo 5.4 m
 * - No Hangar Oeste abobadado (teto em y = 5.6): máximo 4.2 m
 * - Nas demais alas (teto físico em y = 4.6): máximo 3.2 m
 */
export function getObservatoryCeilingHeight(x: number, z: number): number {
  const wing = detectCurrentWing(x, z);
  if (wing === "central") return 5.4;
  if (wing === "oeste") return 4.2;
  return 3.2;
}

/**
 * Mantém a câmera dentro do casco e abaixo do teto real da ala atual,
 * evitando atravessar paredes ou tetos em 3ª pessoa e Zero-G.
 */
export function clampObservatoryCameraPosition(
  rawX: number,
  rawY: number,
  rawZ: number,
  _playerX: number,
  _playerZ: number,
  wallMargin = 0.35
): { x: number; y: number; z: number } {
  const safeXZ = clampObservatoryPosition(rawX, rawZ);
  // Aplica pequeno recuo radial quando encosta no contorno
  const dx = safeXZ.x - rawX;
  const dz = safeXZ.z - rawZ;
  const dist = Math.hypot(dx, dz);
  let camX = safeXZ.x;
  let camZ = safeXZ.z;
  if (dist > 0.001) {
    camX += (dx / dist) * wallMargin;
    camZ += (dz / dist) * wallMargin;
    const reClamped = clampObservatoryPosition(camX, camZ);
    camX = reClamped.x;
    camZ = reClamped.z;
  }
  const wing = detectCurrentWing(camX, camZ);
  const maxCamY = wing === "central" ? 5.6 : wing === "oeste" ? 4.9 : 4.0;
  const minCamY = 0.65;
  const camY = Number.isFinite(rawY)
    ? Math.max(minCamY, Math.min(maxCamY, rawY))
    : 2.2;
  return { x: camX, y: camY, z: camZ };
}

export function detectCurrentWing(x: number, z: number): GameWingId {
  if (z < -9.4) return "norte";
  if (z > 9.4) return "sul";
  if (x > 9.4) return "leste";
  if (x < -9.4) return "oeste";
  return "central";
}

export type NearbyInteractable =
  | { kind: "station"; station: ObservatoryStationNode; distance: number }
  | { kind: "toy"; toy: ObservatoryToyNode; distance: number }
  | { kind: "warp"; distance: number }
  | null;

export function findNearestInteractable(
  x: number,
  z: number
): NearbyInteractable {
  let best: NearbyInteractable = null;

  const warpDist = Math.hypot(
    x - OBSERVATORY_BOUNDS.warpGatePos[0],
    z - OBSERVATORY_BOUNDS.warpGatePos[1]
  );
  if (warpDist <= OBSERVATORY_BOUNDS.warpGateRadius) {
    best = { kind: "warp", distance: warpDist };
  }

  for (const station of OBSERVATORY_STATIONS) {
    const d = Math.hypot(x - station.pos[0], z - station.pos[1]);
    if (d <= station.interactRadius && (!best || d < best.distance)) {
      best = { kind: "station", station, distance: d };
    }
  }

  for (const toy of OBSERVATORY_TOYS) {
    const d = Math.hypot(x - toy.pos[0], z - toy.pos[1]);
    if (d <= toy.interactRadius && (!best || d < best.distance)) {
      best = { kind: "toy", toy, distance: d };
    }
  }

  return best;
}

export function computeWingDoorOpening(
  door: WingDoorSpec,
  playerX: number,
  playerZ: number
): number {
  const dist = Math.hypot(playerX - door.pos[0], playerZ - door.pos[1]);
  if (dist < 3.6) return 1;
  if (dist > 5.8) return 0;
  return 1 - (dist - 3.6) / 2.2;
}
