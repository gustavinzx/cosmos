import {
  M4_ACCESS_DATE,
  slugifyTerm,
  type EncyclopediaEntry,
} from "../schema.ts";

const GAIA_SOURCE = {
  name: "ESA Gaia Mission — Stellar Catalog",
  url: "https://www.cosmos.esa.int/web/gaia",
};

const NSSDCA_SOURCE = {
  name: "NASA NSSDCA Master Catalog",
  url: "https://nssdc.gsfc.nasa.gov/",
};

const NASA_SCI_SOURCE = {
  name: "NASA Science — Universe & Heliophysics",
  url: "https://science.nasa.gov/",
};

const AEB_SOURCE = {
  name: "Agência Espacial Brasileira (AEB)",
  url: "https://www.gov.br/aeb/",
};

const INPE_SOURCE = {
  name: "Instituto Nacional de Pesquisas Espaciais (INPE)",
  url: "https://www.gov.br/inpe/",
};

const RAW_STARS: readonly [string, string, string, string][] = [
  [
    "Sirius (Alpha CMa)",
    "A1V · Branca-azulada",
    "8,6 al",
    "Estrela mais brilhante do céu noturno",
  ],
  [
    "Canopus (Alpha Car)",
    "A9II · Supergigante branca",
    "310 al",
    "Segunda estrela mais brilhante do céu",
  ],
  [
    "Alpha Centauri A/B",
    "G2V / K1V · Sistema estelar",
    "4,37 al",
    "Sistema estelar vizinho mais próximo",
  ],
  [
    "Proxima Centauri",
    "M5.5Ve · Anã vermelha",
    "4,24 al",
    "Estrela mais próxima do Sol; abriga Proxima b",
  ],
  [
    "Arcturus (Alpha Boo)",
    "K1.5III · Gigante laranja",
    "36,7 al",
    "Estrela mais brilhante do hemisfério norte celeste",
  ],
  [
    "Vega (Alpha Lyr)",
    "A0Va · Branca-azulada",
    "25 al",
    "Referência clássica de magnitude zero",
  ],
  [
    "Capella (Alpha Aur)",
    "G8III/G0III · Sistema quádruplo",
    "42,9 al",
    "Duas gigantes amarelas em órbita próxima",
  ],
  [
    "Rigel (Beta Ori)",
    "B8Ia · Supergigante azul",
    "860 al",
    "Estrela mais luminosa da constelação de Órion",
  ],
  [
    "Procyon (Alpha CMi)",
    "F5IV-V · Subgigante branca",
    "11,5 al",
    "Uma das vizinhas mais brilhantes com anã branca companheira",
  ],
  [
    "Betelgeuse (Alpha Ori)",
    "M1-2Ia · Supergigante vermelha",
    "~550 al",
    "Estrela variável evoluída no ombro de Órion",
  ],
  [
    "Achernar (Alpha Eri)",
    "B6Vep · Anã azul achatada",
    "139 al",
    "Rotação ultrarrápida achata seus polos",
  ],
  [
    "Antares (Alpha Sco)",
    "M1.5Iab · Supergigante vermelha",
    "550 al",
    "Nome significa 'rival de Marte' pela cor avermelhada",
  ],
  [
    "Altair (Alpha Aql)",
    "A7V · Branca de rotação rápida",
    "16,7 al",
    "Completa uma volta no eixo em ~9 horas",
  ],
  [
    "Spica (Alpha Vir)",
    "B1III-IV · Binária azul",
    "250 al",
    "Duas estrelas azuis orbitando muito próximas",
  ],
  [
    "Aldebaran (Alpha Tau)",
    "K5III · Gigante laranja",
    "65 al",
    "Parece parte das Híades, mas está bem mais perto",
  ],
  [
    "Fomalhaut (Alpha PsA)",
    "A3V · Branca com disco de detritos",
    "25 al",
    "Estrela jovem cercada por poeira observada pelo Webb",
  ],
  [
    "Deneb (Alpha Cyg)",
    "A2Ia · Supergigante branca",
    "~2.600 al",
    "Uma das estrelas mais intrinsecamente luminosas visíveis",
  ],
  [
    "Pollux (Beta Gem)",
    "K0III · Gigante laranja",
    "33,8 al",
    "Estrela mais brilhante de Gêmeos; possui exoplaneta",
  ],
  [
    "Regulus (Alpha Leo)",
    "B8IVn · Sistema quádruplo",
    "79 al",
    "Marca o 'coração' da constelação de Leão",
  ],
  [
    "Polaris (Alpha UMi)",
    "F7Ib · Cefeida supergigante",
    "~433 al",
    "Próxima ao polo norte celeste atual",
  ],
  [
    "Acrux (Alpha Cru)",
    "B0.5IV · Estrela múltipla",
    "321 al",
    "Mais brilhante do Cruzeiro do Sul (presente na bandeira do Brasil)",
  ],
  [
    "Mimosa (Beta Cru)",
    "B0.5III · Gigante azul",
    "280 al",
    "Segunda estrela mais brilhante do Cruzeiro do Sul",
  ],
  [
    "Estrela de Barnard",
    "M4Ve · Anã vermelha",
    "5,96 al",
    "Maior movimento próprio conhecido no céu",
  ],
  [
    "TRAPPIST-1",
    "M8V · Anã ultrafria",
    "40,7 al",
    "Abriga 7 exoplanetas rochosos conhecidos",
  ],
  [
    "Classe espectral O",
    "30.000+ K · Azul",
    "Rara",
    "Estrelas massivas, quentes e de vida muito curta",
  ],
  [
    "Classe espectral B",
    "10.000–30.000 K · Azul-branca",
    "Luminosa",
    "Inclui Rigel, Spica e estrelas das Plêiades",
  ],
  [
    "Classe espectral A",
    "7.500–10.000 K · Branca",
    "Comum",
    "Inclui Sirius, Vega e Altair",
  ],
  [
    "Classe espectral F",
    "6.000–7.500 K · Branco-amarelada",
    "Intermediária",
    "Inclui Procyon e Polaris",
  ],
  [
    "Classe espectral G",
    "5.200–6.000 K · Amarela",
    "Estável",
    "Inclui o Sol (G2V) e Alpha Centauri A",
  ],
  [
    "Classe espectral K",
    "3.700–5.200 K · Laranja",
    "Longeva",
    "Excelente foco na busca de exoplanetas estáveis",
  ],
  [
    "Classe espectral M",
    "2.400–3.700 K · Vermelha",
    "Mais comum",
    "Representa cerca de 75% das estrelas da Via Láctea",
  ],
];

const RAW_MISSIONS: readonly [string, string, string][] = [
  [
    "Sputnik 1",
    "1957 · URSS",
    "Primeiro satélite artificial colocado em órbita terrestre",
  ],
  [
    "Explorer 1",
    "1958 · EUA",
    "Primeiro satélite norte-americano; descobriu os cinturões de Van Allen",
  ],
  ["Vostok 1", "1961 · URSS", "Primeiro voo espacial humano (Yuri Gagarin)"],
  [
    "Mariner 2",
    "1962 · NASA",
    "Primeiro sobrevoo bem-sucedido de outro planeta (Vênus)",
  ],
  [
    "Apollo 11",
    "1969 · NASA",
    "Primeiro pouso humano na Lua (Neil Armstrong e Buzz Aldrin)",
  ],
  [
    "Apollo 13",
    "1970 · NASA",
    "Resgate histórico após falha no módulo de serviço",
  ],
  [
    "Venera 7",
    "1970 · URSS",
    "Primeira sonda a transmitir dados da superfície de Vênus",
  ],
  [
    "Pioneer 10",
    "1972 · NASA",
    "Primeira sonda a atravessar o cinturão de asteroides e visitar Júpiter",
  ],
  [
    "Viking 1 e 2",
    "1975 · NASA",
    "Primeiros pousos bem-sucedidos com dados longos em Marte",
  ],
  [
    "Voyager 1",
    "1977 · NASA",
    "Objeto humano mais distante da Terra, no espaço interestelar",
  ],
  [
    "Voyager 2",
    "1977 · NASA",
    "Única sonda que visitou os quatro gigantes gasosos/de gelo",
  ],
  [
    "Galileo",
    "1989 · NASA",
    "Orbiter dedicado a Júpiter; revelou indícios do oceano de Europa",
  ],
  [
    "Telescópio Espacial Hubble",
    "1990 · NASA/ESA",
    "Revolucionou a astronomia no óptico e ultravioleta",
  ],
  [
    "Cassini-Huygens",
    "1997 · NASA/ESA",
    "Estudou Saturno por 13 anos e pousou a sonda Huygens em Titã",
  ],
  [
    "Estação Espacial Internacional",
    "1998 · Multinacional",
    "Laboratório orbital continuamente habitado desde 2000",
  ],
  [
    "Kepler",
    "2009 · NASA",
    "Descobriu mais de 2.700 exoplanetas pelo método do trânsito",
  ],
  [
    "Curiosity (MSL)",
    "2011 · NASA",
    "Rover nuclear explorando a cratera Gale em Marte desde 2012",
  ],
  [
    "Gaia",
    "2013 · ESA",
    "Mapeou posição e distância de mais de 1 bilhão de estrelas",
  ],
  [
    "Rosetta & Philae",
    "2004 · ESA",
    "Primeira órbita e pouso em um cometa (67P)",
  ],
  [
    "TESS",
    "2018 · NASA",
    "Caça exoplanetas próximos em trânsito por estrelas brilhantes",
  ],
  [
    "InSight",
    "2018 · NASA",
    "Estudou sismos internos ('marsquakes') e estrutura de Marte",
  ],
  [
    "Perseverance & Ingenuity",
    "2020 · NASA",
    "Rover astrobiólogo e primeiro helicóptero a voar em outro planeta",
  ],
  [
    "Telescópio James Webb (JWST)",
    "2021 · NASA/ESA/CSA",
    "Observatório infravermelho no ponto L2",
  ],
  [
    "DART",
    "2021 · NASA",
    "Primeiro teste cinético bem-sucedido de defesa planetária",
  ],
  [
    "Euclid",
    "2023 · ESA",
    "Mapeia matéria escura e energia escura em bilhões de galáxias",
  ],
  [
    "Europa Clipper",
    "2024 · NASA",
    "Missão dedicada a investigar a habitabilidade de Europa",
  ],
  [
    "Saturn V",
    "1967–1973 · NASA",
    "Foguete superpesado que levou astronautas às missões Apollo",
  ],
  [
    "Space Shuttle",
    "1981–2011 · NASA",
    "Frota de ônibus espaciais reutilizáveis (135 missões)",
  ],
];

const RAW_ASTRO_TOPICS: readonly [string, string, string][] = [
  [
    "Big Bang",
    "Cosmologia",
    "Modelo observacional da expansão do universo há ~13,8 bilhões de anos",
  ],
  [
    "Radiação Cósmica de Fundo",
    "Cosmologia",
    "Eco luminoso primordial emitido ~380 mil anos após o Big Bang",
  ],
  [
    "Matéria Escura",
    "Astrofísica",
    "Componente não luminoso inferido por gravidade em galáxias e aglomerados",
  ],
  [
    "Energia Escura",
    "Cosmologia",
    "Fenômeno associado à expansão acelerada do universo",
  ],
  [
    "Buraco Negro",
    "Astrofísica",
    "Região cuja gravidade impede até a luz de escapar além do horizonte de eventos",
  ],
  [
    "Estrela de Nêutrons / Pulsar",
    "Astrofísica",
    "Remanescente ultradenso de supernova com rotação rápida e feixes de rádio",
  ],
  [
    "Ondas Gravitacionais",
    "Astrofísica",
    "Ondulações no espaço-tempo detectadas pelo LIGO/Virgo desde 2015",
  ],
  [
    "Supernova",
    "Astrofísica",
    "Explosão estelar catastrófica que dispersa elementos pesados pelo cosmos",
  ],
  [
    "Nebulosa Planetária",
    "Astrofísica",
    "Envelope de gás expulso por estrelas semelhantes ao Sol ao fim da vida",
  ],
  [
    "Efeito Doppler Astronômico",
    "Física do espaço",
    "Desvio para o vermelho/azul revela velocidade radial de astros",
  ],
  [
    "Zona Habitável",
    "Astrobiologia",
    "Faixa orbital onde água líquida poderia existir na superfície sob atmosfera adequada",
  ],
  [
    "Extremófilos",
    "Astrobiologia",
    "Organismos terrestres que sobrevivem em extremos, referência para outros mundos",
  ],
  [
    "Bioassinaturas",
    "Astrobiologia",
    "Padrões químicos/atmosféricos que poderiam indicar atividade biológica",
  ],
  [
    "Eclipse Solar",
    "Observação do céu",
    "Ocorre na Lua Nova quando a Lua oculta parcial ou totalmente o disco solar",
  ],
  [
    "Eclipse Lunar",
    "Observação do céu",
    "Ocorre na Lua Cheia quando a Terra projeta sua sombra sobre a Lua",
  ],
  [
    "Auroras Polares",
    "Clima espacial",
    "Partículas do vento solar excitando gases na alta atmosfera terrestre",
  ],
  [
    "Ejeção de Massa Coronal (CME)",
    "Clima espacial",
    "Nuvem de plasma solar capaz de gerar tempestades geomagnéticas",
  ],
  [
    "Ventos Solares",
    "Clima espacial",
    "Fluxo contínuo de partículas carregadas emitido pela coroa solar",
  ],
  [
    "Heliosfera",
    "Física do espaço",
    "Bolha magnética esculpida pelo vento solar que envolve o Sistema Solar",
  ],
  [
    "Unidade Astronômica (UA)",
    "Astronomia básica",
    "Valor exato de 149.597.870,7 km, referência no Sistema Solar",
  ],
  [
    "Ano-luz",
    "Astronomia básica",
    "Distância percorrida pela luz no vácuo em um ano juliano (~9,46 trilhões de km)",
  ],
  [
    "Parsec",
    "Astronomia básica",
    "Unidade de distância (~3,26 anos-luz) definida pela paralaxe anual",
  ],
  [
    "Marés Cósmicas",
    "Física do espaço",
    "Diferença gravitacional entre lados de um astro (gera marés na Terra e calor em Io)",
  ],
];

const RAW_BRAZIL: readonly [string, string, string][] = [
  [
    "Agência Espacial Brasileira (AEB)",
    "Instituição",
    "Coordena o Programa Nacional de Atividades Espaciais (PNAE) desde 1994",
  ],
  [
    "INPE",
    "Pesquisa espacial",
    "Instituto Nacional de Pesquisas Espaciais (1961), referência em satélites e clima",
  ],
  [
    "Centro de Lançamento de Alcântara (CLA)",
    "Base de lançamento",
    "Base no Maranhão próxima à linha do Equador, vantagem econômica para órbitas",
  ],
  [
    "Centro de Lançamento da Barreira do Inferno",
    "Base de lançamento",
    "Base histórica no Rio Grande do Norte inaugurada em 1965",
  ],
  [
    "SCD-1",
    "Satélite nacional",
    "Primeiro satélite desenvolvido no Brasil, lançado em 1993",
  ],
  [
    "Programa CBERS",
    "Cooperação espacial",
    "Satélites sino-brasileiros de monitoramento ambiental da Terra",
  ],
  [
    "Amazônia-1",
    "Satélite nacional",
    "Primeiro satélite de observação da Terra totalmente projetado no Brasil (2021)",
  ],
  [
    "Marcos Pontes",
    "Missão Centenário",
    "Primeiro astronauta brasileiro no espaço, em missão à ISS em 2006",
  ],
  [
    "Observatório Nacional",
    "Astronomia no Brasil",
    "Fundado em 1827 no Rio de Janeiro, mantém a Hora Legal Brasileira",
  ],
  [
    "Observatório do Pico dos Dias",
    "Astronomia no Brasil",
    "Principal observatório óptico do Brasil, operado pelo LNA em Minas Gerais",
  ],
  [
    "VLS / Foguetes de Sondagem",
    "Acesso ao espaço",
    "Família brasileira de foguetes suborbitais (VSB-30) usada em experimentos",
  ],
  [
    "Itasat / CubeSats Brasileiros",
    "Educação espacial",
    "Nanossatélites universitários voltados a ensino e validação de tecnologia",
  ],
];

export const STARS_MISSIONS_TOPICS: readonly EncyclopediaEntry[] = [
  ...RAW_STARS.map(([title, spectral, metric, note]) => ({
    id: `star-${slugifyTerm(title)}`,
    slug: `estrela-${slugifyTerm(title)}`,
    titlePt: title,
    subtitle: `${spectral} · Distância/Ref.: ${metric}`,
    category: "estrelas" as const,
    contentClass: "catalogo-oficial" as const,
    summaryPt: `${note}. Classificação de referência: ${spectral}.`,
    keyMetric: metric,
    source: GAIA_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  })),
  ...RAW_MISSIONS.map(([title, meta, note]) => ({
    id: `mission-cat-${slugifyTerm(title)}`,
    slug: `missao-hist-${slugifyTerm(title)}`,
    titlePt: title,
    subtitle: meta,
    category: "missoes" as const,
    contentClass: "historia-espacial" as const,
    summaryPt: `${note} (${meta}).`,
    keyMetric: meta,
    source: NSSDCA_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  })),
  ...RAW_ASTRO_TOPICS.map(([title, sub, note]) => ({
    id: `topic-${slugifyTerm(title)}`,
    slug: `tema-${slugifyTerm(title)}`,
    titlePt: title,
    subtitle: sub,
    category: "astrofisica" as const,
    contentClass:
      sub === "Cosmologia"
        ? ("teoria-cientifica" as const)
        : ("fato-observado" as const),
    summaryPt: `${note}.`,
    keyMetric: sub,
    source: NASA_SCI_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  })),
  ...RAW_BRAZIL.map(([title, sub, note]) => ({
    id: `br-${slugifyTerm(title)}`,
    slug: `brasil-${slugifyTerm(title)}`,
    titlePt: title,
    subtitle: `Brasil no Espaço · ${sub}`,
    category: "brasil-no-espaco" as const,
    contentClass: "historia-espacial" as const,
    summaryPt: `${note}.`,
    keyMetric: sub,
    source:
      title.includes("INPE") ||
      title.includes("SCD") ||
      title.includes("CBERS") ||
      title.includes("Amazônia")
        ? INPE_SOURCE
        : AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  })),
];
