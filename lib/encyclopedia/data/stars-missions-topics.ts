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

const ON_SOURCE = {
  name: "Observatório Nacional (ON/MCTI)",
  url: "https://www.gov.br/observatorio/",
};

const LNA_SOURCE = {
  name: "Laboratório Nacional de Astrofísica (LNA/MCTI)",
  url: "https://www.gov.br/lna/",
};

const SIRIUS_SOURCE = {
  name: "CNPEM / LNLS — Acelerador Sirius",
  url: "https://lnls.cnpem.br/sirius/",
};

const MUSEU_NACIONAL_SOURCE = {
  name: "Museu Nacional / UFRJ — Coleção de Meteorítica",
  url: "https://www.museunacional.ufrj.br/",
};

const CBPF_SOURCE = {
  name: "Centro Brasileiro de Pesquisas Físicas (CBPF)",
  url: "https://www.gov.br/cbpf/",
};

export const BRAZIL_SPACE_ENTRIES: readonly EncyclopediaEntry[] = [
  {
    id: "br-agencia-espacial-brasileira-aeb",
    slug: "brasil-agencia-espacial-brasileira-aeb",
    titlePt: "Agência Espacial Brasileira (AEB)",
    subtitle: "Brasil no Espaço · Instituição civil",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Autarquia civil criada em 10 de fevereiro de 1994, vinculada ao MCTI, responsável por formular, coordenar e executar a política espacial brasileira e o Programa Nacional de Atividades Espaciais (PNAE), além de acordos internacionais como o programa Artemis.",
    keyMetric: "Criada em 10/02/1994",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-inpe",
    slug: "brasil-inpe",
    titlePt: "Instituto Nacional de Pesquisas Espaciais (INPE)",
    subtitle: "Brasil no Espaço · Pesquisa espacial",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Fundado em 1961 em São José dos Campos (SP), conduz engenharia de satélites, testes no Laboratório de Integração e Testes (LIT), monitoramento orbital ambiental, previsão numérica do tempo e estudos de clima espacial sob influência do vento solar.",
    keyMetric: "Fundado em 1961 · SJC/SP",
    source: INPE_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-centro-de-lancamento-de-alcantara-cla",
    slug: "brasil-centro-de-lancamento-de-alcantara-cla",
    titlePt: "Centro de Lançamento de Alcântara (CLA)",
    subtitle: "Brasil no Espaço · Base de lançamento",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Instalado no Maranhão a 2°18′ de latitude sul, aproveita a maior velocidade tangencial de rotação da Terra próxima ao Equador para reduzir o propelente necessário na inserção em órbita equatorial e permite múltiplos azimutes sobre o Atlântico.",
    keyMetric: "Latitude 2°18′ S · MA",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-centro-de-lancamento-da-barreira-do-inferno",
    slug: "brasil-centro-de-lancamento-da-barreira-do-inferno",
    titlePt: "Centro de Lançamento da Barreira do Inferno (CLBI)",
    subtitle: "Brasil no Espaço · Base histórica",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Inaugurado em 12 de outubro de 1965 em Parnamirim (RN), foi a primeira base sul-americana para foguetes de sondagem em órbita suborbital e atua como estação estratégica de rastreio e telemetria para lançamentos europeus da família Ariane.",
    keyMetric: "Inaugurado em 12/10/1965 · RN",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-scd-1",
    slug: "brasil-scd-1",
    titlePt: "Satélite SCD-1",
    subtitle: "Brasil no Espaço · Satélite nacional",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Primeiro satélite desenvolvido integralmente no Brasil pelo INPE e lançado em 9 de fevereiro de 1993 em órbita baixa terrestre para coleta de dados meteorológicos e ambientais, superando amplamente sua vida útil prevista de um ano.",
    keyMetric: "Lançado em 09/02/1993",
    source: INPE_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-programa-cbers",
    slug: "brasil-programa-cbers",
    titlePt: "Programa CBERS",
    subtitle: "Brasil no Espaço · Cooperação internacional",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Parceria sino-brasileira iniciada em 1988 entre INPE e CAST para sensoriamento remoto em órbita heliossíncrona, reconhecida internacionalmente pela política de distribuição gratuita e aberta de imagens de monitoramento florestal, agrícola e hídrico.",
    keyMetric: "Cooperação desde 1988",
    source: INPE_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-amazonia-1",
    slug: "brasil-amazonia-1",
    titlePt: "Satélite Amazônia-1",
    subtitle: "Brasil no Espaço · Satélite nacional",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Primeiro satélite de observação da Terra 100% projetado, integrado, testado e operado pelo Brasil na Plataforma Multimissão (PMM). Lançado em 28 de fevereiro de 2021 com 637 kg, gera imagens óticas globais a cada 5 dias para acompanhamento do desmatamento.",
    keyMetric: "Lançado em 28/02/2021 · 637 kg",
    source: INPE_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-marcos-pontes",
    slug: "brasil-marcos-pontes",
    titlePt: "Marcos Pontes e a Missão Centenário",
    subtitle: "Brasil no Espaço · Voo tripulado",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "De 30 de março a 8 de abril de 2006, o engenheiro aeronáutico Marcos Pontes tornou-se o primeiro astronauta brasileiro em órbita a bordo da nave Soyuz TMA-8 rumo à Estação Espacial Internacional, executando oito experimentos nacionais em microgravidade.",
    keyMetric: "Mar–Abr 2006 · Soyuz TMA-8 / ISS",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-meteorito-do-bendego",
    slug: "brasil-meteorito-do-bendego",
    titlePt: "Meteorito do Bendegó",
    subtitle: "Brasil no Espaço · Meteorítica",
    category: "brasil-no-espaco",
    contentClass: "fato-observado",
    summaryPt:
      "Maior siderito já encontrado no Brasil, com massa medida de 5.360 kg composta majoritariamente por ferro e níquel. Localizado em 1784 em Monte Santo (BA) e transportado ao Rio de Janeiro em 1888, resistiu ao incêndio do Museu Nacional/UFRJ em 2018.",
    keyMetric: "5.360 kg · Ferro-níquel",
    source: MUSEU_NACIONAL_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-observatorio-nacional",
    slug: "brasil-observatorio-nacional",
    titlePt: "Observatório Nacional (ON)",
    subtitle: "Brasil no Espaço · Astronomia e metrologia",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Fundado em 15 de outubro de 1827 no Rio de Janeiro, é a instituição científica mais antiga do país. Mantém a Hora Legal Brasileira por relógios atômicos e desenvolve pesquisas em astronomia, astrofísica, cosmologia e geofísica.",
    keyMetric: "Fundado em 15/10/1827 · RJ",
    source: ON_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-observatorio-do-pico-dos-dias",
    slug: "brasil-observatorio-do-pico-dos-dias",
    titlePt: "Observatório do Pico dos Dias (OPD / LNA)",
    subtitle: "Brasil no Espaço · Observatório óptico",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Localizado a 1.864 metros de altitude em Brazópolis (MG) e operado pelo Laboratório Nacional de Astrofísica desde 1980, abriga o telescópio Perkin-Elmer de 1,60 m voltado a espectroscopia, polarimetria e detecção de exoplanetas.",
    keyMetric: "Altitude 1.864 m · Telescópio 1,60 m",
    source: LNA_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-laboratorio-sirius-lnls",
    slug: "brasil-laboratorio-sirius-lnls",
    titlePt: "Acelerador Sirius (LNLS / CNPEM)",
    subtitle: "Brasil no Espaço · Infraestrutura científica",
    category: "brasil-no-espaco",
    contentClass: "fato-observado",
    summaryPt:
      "Fonte de luz síncrotron de 4ª geração com 518 metros de circunferência em Campinas (SP). Seu feixe de alto brilho permite investigar a química de amostras extraterrestres, meteoritos e novos materiais aeroespaciais em escala nanométrica.",
    keyMetric: "Circunferência 518 m · Campinas/SP",
    source: SIRIUS_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-foguete-de-sondagem-vsb-30",
    slug: "brasil-foguete-de-sondagem-vsb-30",
    titlePt: "Foguete de Sondagem VSB-30",
    subtitle: "Brasil no Espaço · Acesso ao espaço",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Veículo suborbital bipropelente sólido desenvolvido pelo IAE/CTA em parceria com o centro aeroespacial alemão (DLR). Atinge apogeu próximo de 270 km e proporciona cerca de 6 minutos de microgravidade em campanhas europeias TEXUS em Esrange.",
    keyMetric: "Apogeu ~270 km · ~6 min microgravidade",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-itasat-1-cubesats",
    slug: "brasil-itasat-1-cubesats",
    titlePt: "ITASAT-1 e Nanossatélites Universitários",
    subtitle: "Brasil no Espaço · Educação espacial",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Nanossatélite padrão CubeSat 6U liderado pelo ITA com apoio da AEB, INPE e universidades federais, lançado em 3 de dezembro de 2018 em órbita polar para formação de engenheiros e validação em voo de computadores de bordo e transponders.",
    keyMetric: "Lançado em 03/12/2018 · CubeSat 6U",
    source: AEB_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-cesar-lattes-mesons-pi",
    slug: "brasil-cesar-lattes-mesons-pi",
    titlePt: "César Lattes e a Detecção do Méson Pi",
    subtitle: "Brasil no Espaço · Física de raios cósmicos",
    category: "brasil-no-espaco",
    contentClass: "historia-espacial",
    summaryPt:
      "Em 1947, no monte Chacaltaya (Andes bolivianos), o físico brasileiro César Lattes analisou emulsões nucleares expostas a raios cósmicos, confirmando experimentalmente a existência do méson pi (píon) e impulsionando a fundação do CBPF em 1949.",
    keyMetric: "Chacaltaya, 1947 · Raios cósmicos",
    source: CBPF_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
  {
    id: "br-duilia-de-mello-bolhas-azuis",
    slug: "brasil-duilia-de-mello-bolhas-azuis",
    titlePt: "Duília de Mello e as Bolhas Azuis Extragalácticas",
    subtitle: "Brasil no Espaço · Astrofísica observacional",
    category: "brasil-no-espaco",
    contentClass: "fato-observado",
    summaryPt:
      "Astrofísica brasileira e pesquisadora colaboradora do Goddard Space Flight Center da NASA. Em 2008 liderou a identificação de aglomerados jovens fora de galáxias — apelidados de bolhas azuis — com dados dos telescópios Hubble e GALEX, além de descobrir a supernova SN 1997D.",
    keyMetric: "2008 · Hubble / GALEX / SN 1997D",
    source: NASA_SCI_SOURCE,
    accessedAt: M4_ACCESS_DATE,
  },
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
  ...BRAZIL_SPACE_ENTRIES,
];
