export type ClassifiedVerdictClass =
  | "fato"
  | "teoria-cientifica"
  | "hipotese-debate"
  | "especulacao"
  | "mito-popular"
  | "boato-desmentido"
  | "ilusao"
  | "imagem-falsa";

export interface ClassifiedSourceRef {
  name: string;
  url: string;
  isPrimary?: boolean;
}

export interface ClassifiedFileDossier {
  id: string;
  code: string;
  title: string;
  claim: string;
  verdictClass: ClassifiedVerdictClass;
  choices: readonly [
    ClassifiedVerdictClass,
    ClassifiedVerdictClass,
    ClassifiedVerdictClass,
    ClassifiedVerdictClass,
  ];
  origin: string;
  evidence: string;
  howToVerify: string;
  sources: readonly [
    ClassifiedSourceRef,
    ClassifiedSourceRef,
    ...ClassifiedSourceRef[],
  ];
}

export const CLASSIFIED_CLASS_META: Record<
  ClassifiedVerdictClass,
  {
    label: string;
    shortLabel: string;
    tone: "info" | "action" | "reward" | "success" | "alert";
  }
> = {
  fato: { label: "Fato comprovado", shortLabel: "Fato", tone: "success" },
  "teoria-cientifica": {
    label: "Teoria científica consolidada",
    shortLabel: "Teoria",
    tone: "info",
  },
  "hipotese-debate": {
    label: "Hipótese em debate",
    shortLabel: "Hipótese",
    tone: "reward",
  },
  especulacao: {
    label: "Especulação teórica",
    shortLabel: "Especulação",
    tone: "info",
  },
  "mito-popular": {
    label: "Mito popular",
    shortLabel: "Mito",
    tone: "action",
  },
  "boato-desmentido": {
    label: "Boato desmentido",
    shortLabel: "Boato",
    tone: "alert",
  },
  ilusao: {
    label: "Ilusão / pareidolia",
    shortLabel: "Ilusão",
    tone: "reward",
  },
  "imagem-falsa": {
    label: "Imagem falsa / fora de contexto",
    shortLabel: "Imagem falsa",
    tone: "alert",
  },
};

export const ALL_CLASSIFIED_CLASSES: readonly ClassifiedVerdictClass[] = [
  "fato",
  "teoria-cientifica",
  "hipotese-debate",
  "especulacao",
  "mito-popular",
  "boato-desmentido",
  "ilusao",
  "imagem-falsa",
];

const S = {
  nasa: (name: string, path = "") => ({
    name,
    url: `https://science.nasa.gov/${path}`,
    isPrimary: true,
  }),
  nasaHome: (name = "NASA Earth Observatory") => ({
    name,
    url: "https://earthobservatory.nasa.gov/",
    isPrimary: true,
  }),
  nasaImages: (name: string, id: string) => ({
    name,
    url: `https://images.nasa.gov/details/${id}`,
    isPrimary: true,
  }),
  esa: (name = "ESA — European Space Agency", path = "") => ({
    name,
    url: `https://www.esa.int/${path}`,
    isPrimary: true,
  }),
  jpl: (name = "NASA/JPL", path = "") => ({
    name,
    url: `https://www.jpl.nasa.gov/${path}`,
    isPrimary: true,
  }),
  eso: (name = "ESO — European Southern Observatory") => ({
    name,
    url: "https://www.eso.org/",
    isPrimary: false,
  }),
  caltech: (name = "Caltech") => ({
    name,
    url: "https://www.caltech.edu/",
    isPrimary: true,
  }),
  iau: (name = "IAU — International Astronomical Union") => ({
    name,
    url: "https://www.iau.org/",
    isPrimary: true,
  }),
  noaa: (name = "NOAA SWPC") => ({
    name,
    url: "https://www.swpc.noaa.gov/",
    isPrimary: true,
  }),
  ligo: (name = "LIGO Lab (Caltech/MIT)") => ({
    name,
    url: "https://www.ligo.caltech.edu/",
    isPrimary: true,
  }),
  eht: (name = "Event Horizon Telescope") => ({
    name,
    url: "https://eventhorizontelescope.org/",
    isPrimary: true,
  }),
  seti: (name = "SETI Institute") => ({
    name,
    url: "https://www.seti.org/",
    isPrimary: false,
  }),
  nature: (name = "Nature Astronomy / Editorial") => ({
    name,
    url: "https://www.nature.com/",
    isPrimary: false,
  }),
  nist: (name = "NIST / SI Reference") => ({
    name,
    url: "https://www.nist.gov/",
    isPrimary: true,
  }),
  smithsonian: (name = "Smithsonian National Air and Space Museum") => ({
    name,
    url: "https://airandspace.si.edu/",
    isPrimary: false,
  }),
  nobel: (name = "Nobel Prize Official") => ({
    name,
    url: "https://www.nobelprize.org/",
    isPrimary: false,
  }),
};

/**
 * 30 Dossiês de Arquivos Classificados (Estágio M4).
 * Separa explicitamente hipóteses científicas legítimas (ex.: Planeta Nove)
 * de boatos desmentidos (ex.: Nibiru, Terra plana), ilusões e imagens falsas.
 */
export const CLASSIFIED_FILES: readonly ClassifiedFileDossier[] = [
  {
    id: "ac-01",
    code: "AC-01",
    title: "Um dia em Vênus dura mais que seu ano",
    claim:
      "A rotação completa de Vênus (243 dias terrestres) supera seu período orbital (224,7 dias).",
    verdictClass: "fato",
    choices: ["fato", "mito-popular", "boato-desmentido", "ilusao"],
    origin:
      "Observações por radar atravessando as nuvens espessas de Vênus nos anos 1960.",
    evidence:
      "Medidas por radar e sondas orbitais confirmam rotação retrógrada de 243,0 dias siderais contra ano de 224,7 dias.",
    howToVerify:
      "Consulte a tabela oficial Planetary Fact Sheet da NASA/GSFC e compare 'Rotation Period' com 'Orbital Period'.",
    sources: [
      S.nasa("NASA Science — Venus Facts", "venus/venus-facts/"),
      S.esa("ESA — Venus Express"),
    ],
  },
  {
    id: "ac-02",
    code: "AC-02",
    title: "Saturno tem densidade menor que a da água",
    claim:
      "A densidade média de Saturno (~0,687 g/cm³) é inferior à da água líquida (1,0 g/cm³).",
    verdictClass: "fato",
    choices: ["fato", "mito-popular", "hipotese-debate", "boato-desmentido"],
    origin:
      "Cálculo direto da massa (via órbitas de luas) dividida pelo volume do planeta gasoso.",
    evidence:
      "Composto sobretudo de hidrogênio e hélio, Saturno é o único planeta do Sistema Solar com densidade média abaixo de 1 g/cm³.",
    howToVerify:
      "Divida a massa de Saturno (5,68×10²⁶ kg) pelo volume médio da esfera planetária.",
    sources: [
      S.nasa("NASA Science — Saturn Facts", "saturn/facts/"),
      S.esa("ESA — Cassini-Huygens"),
    ],
  },
  {
    id: "ac-03",
    code: "AC-03",
    title: "Água no espaço: o rastro de ondas gravitacionais",
    claim:
      "Fusões de buracos negros e estrelas de nêutrons geram ondulações detectáveis no espaço-tempo.",
    verdictClass: "fato",
    choices: ["fato", "especulacao", "hipotese-debate", "mito-popular"],
    origin:
      "Previstas pela Relatividade Geral (1916) e detectadas diretamente pelo LIGO em 14/09/2015 (GW150914).",
    evidence:
      "Centenas de eventos já foram registrados em conjunto por interferômetros LIGO, Virgo e KAGRA.",
    howToVerify:
      "Acompanhe os catálogos públicos de detecções no portal oficial do LIGO.",
    sources: [
      S.ligo("LIGO Lab — GW150914"),
      S.nobel("Nobel Prize — Physics 2017"),
    ],
  },
  {
    id: "ac-04",
    code: "AC-04",
    title: "O buraco negro M87* foi fotografado",
    claim:
      "A colaboração Event Horizon Telescope produziu em 2019 a primeira imagem da sombra de um buraco negro.",
    verdictClass: "fato",
    choices: ["fato", "imagem-falsa", "especulacao", "hipotese-debate"],
    origin:
      "Interferometria de muito longa linha de base (VLBI) unindo radiotelescópios ao redor da Terra.",
    evidence:
      "A imagem em ondas de rádio (1,3 mm) revelou o anel assimétrico de plasma em volta de M87* (~6,5 bilhões M☉).",
    howToVerify:
      "Verifique a liberação pública de dados e a nota oficial da rede EHT e da ESO.",
    sources: [
      S.eht("Event Horizon Telescope — M87*"),
      S.eso("ESO — M87* Press Release"),
    ],
  },
  {
    id: "ac-05",
    code: "AC-05",
    title: "Espelhos na Lua refletem lasers da Terra",
    claim:
      "Retrorrefletores deixados pelas missões Apollo e Lunokhod permitem medir a distância Terra–Lua até hoje.",
    verdictClass: "fato",
    choices: ["fato", "boato-desmentido", "mito-popular", "ilusao"],
    origin: "Experimento Lunar Laser Ranging iniciado com a Apollo 11 em 1969.",
    evidence:
      "Observatórios no mundo inteiro disparam pulsos laser e medem o retorno em ~2,5 segundos, detectando que a Lua se afasta ~3,8 cm/ano.",
    howToVerify: "Consulte os relatórios de telemetria lunar do JPL e da NASA.",
    sources: [
      S.jpl("NASA/JPL — Lunar Laser Ranging"),
      S.smithsonian("Smithsonian — Apollo 11"),
    ],
  },
  {
    id: "ac-06",
    code: "AC-06",
    title: "Teoria do Big Bang",
    claim:
      "O universo se expande a partir de um estado extremamente quente e denso há cerca de 13,8 bilhões de anos.",
    verdictClass: "teoria-cientifica",
    choices: [
      "teoria-cientifica",
      "hipotese-debate",
      "especulacao",
      "mito-popular",
    ],
    origin:
      "Desenvolvida com base na expansão observada por Hubble/Lemaître e confirmada pela Radiação Cósmica de Fundo.",
    evidence:
      "Expansão cósmica, abundância de elementos leves (H/He/Li) e espectro térmico exato da CMB medida por COBE, WMAP e Planck.",
    howToVerify:
      "Compare as previsões teóricas com o mapa da radiação cósmica de fundo do telescópio ESA Planck.",
    sources: [
      S.nasa("NASA Science — Big Bang", "universe/"),
      S.esa("ESA — Planck CMB"),
    ],
  },
  {
    id: "ac-07",
    code: "AC-07",
    title: "Relatividade Geral e correção do GPS",
    claim:
      "A gravidade curva o espaço-tempo e faz o tempo passar ligeiramente mais rápido em órbita do que no solo.",
    verdictClass: "teoria-cientifica",
    choices: ["teoria-cientifica", "especulacao", "hipotese-debate", "fato"],
    origin:
      "Formulada por Albert Einstein em 1915; essencial para sincronização de satélites de navegação.",
    evidence:
      "Sem compensar ~38 microssegundos/dia de efeito relativístico, o posicionamento GPS acumularia erro de ~10 km por dia.",
    howToVerify:
      "Confira as notas técnicas de tempo atômico no NIST e no portal de física espacial da NASA.",
    sources: [
      S.nasa("NASA Science — General Relativity", "universe/"),
      S.nist("NIST — Time & Relativity"),
    ],
  },
  {
    id: "ac-08",
    code: "AC-08",
    title: "Matéria escura em galáxias",
    claim:
      "Cerca de 85% da matéria cósmica não emite nem absorve luz, mas atua gravitacionalmente.",
    verdictClass: "teoria-cientifica",
    choices: ["teoria-cientifica", "boato-desmentido", "especulacao", "ilusao"],
    origin:
      "Anomalias na rotação de galáxias estudadas por Vera Rubin e Fritz Zwicky.",
    evidence:
      "Curvas de rotação galáctica, lentes gravitacionais (Aglomerado Bullet) e picos acústicos da CMB.",
    howToVerify:
      "Veja os mapas de lentes gravitacionais liberados pelas missões Hubble e Euclid.",
    sources: [
      S.nasa("NASA Science — Dark Matter", "universe/"),
      S.esa("ESA — Euclid Dark Universe"),
    ],
  },
  {
    id: "ac-09",
    code: "AC-09",
    title: "Planeta Nove (hipótese orbital)",
    claim:
      "Um planeta gigante distante poderia explicar o agrupamento orbital de alguns objetos transnetunianos extremos.",
    verdictClass: "hipotese-debate",
    choices: ["hipotese-debate", "boato-desmentido", "fato", "especulacao"],
    origin:
      "Artigo científico de Batygin e Brown (Caltech, 2016) analisando órbitas além de Netuno.",
    evidence:
      "Há indícios estatísticos intrigantes, mas também debate sobre viés de observação; nenhum objeto foi confirmado visualmente ainda.",
    howToVerify:
      "Diferencie esta hipótese testável (sem previsão de fim do mundo) do boato Nibiru nos portais da NASA e Caltech.",
    sources: [
      S.nasa("NASA Science — Hypothetical Planet X", "solar-system/"),
      S.caltech("Caltech — Planet Nine Research"),
    ],
  },
  {
    id: "ac-10",
    code: "AC-10",
    title: "Fosfina nas nuvens de Vênus",
    claim:
      "Em 2020 foi anunciada possível detecção de fosfina (PH₃) na atmosfera de Vênus como potencial bioassinatura.",
    verdictClass: "hipotese-debate",
    choices: ["hipotese-debate", "fato", "boato-desmentido", "imagem-falsa"],
    origin:
      "Estudo liderado por Jane Greaves publicado em 2020 usando JCMT e ALMA.",
    evidence:
      "Reanálises posteriores questionaram a concentração e a origem do sinal; não há confirmação de vida em Vênus.",
    howToVerify:
      "Acompanhe as revisões independentes na Nature e as missões futuras DAVINCI/VERITAS/EnVision.",
    sources: [
      S.nasa("NASA Science — Venus Atmosphere", "venus/"),
      S.nature("Nature — Venus Phosphine Debate"),
    ],
  },
  {
    id: "ac-11",
    code: "AC-11",
    title: "Oceanos subterrâneos habitáveis em Europa e Encélado",
    claim:
      "As luas geladas Europa e Encélado têm oceanos líquidos salgados sob a crosta que podem reunir condições para vida microbiana.",
    verdictClass: "hipotese-debate",
    choices: [
      "hipotese-debate",
      "boato-desmentido",
      "especulacao",
      "mito-popular",
    ],
    origin: "Observações das missões Galileo, Cassini e Hubble.",
    evidence:
      "A existência dos oceanos líquidos é fortemente sustentada; já a presença de vida permanece em aberto até novas missões.",
    howToVerify:
      "Consulte a página oficial da missão NASA Europa Clipper e os arquivos da Cassini.",
    sources: [
      S.nasa("NASA — Europa Clipper", "mission/europa-clipper/"),
      S.esa("ESA — Juice Mission"),
    ],
  },
  {
    id: "ac-12",
    code: "AC-12",
    title: "Sinal 'Wow!' (1977)",
    claim:
      "Um pico de rádio estreito de 72 segundos registrado em 1977 pode ter origem extraterrestre — ou natural ainda debatida.",
    verdictClass: "hipotese-debate",
    choices: ["hipotese-debate", "fato", "boato-desmentido", "imagem-falsa"],
    origin: "Radiotelescópio Big Ear (Ohio State University) em 15/08/1977.",
    evidence:
      "O sinal nunca se repetiu em observações posteriores; hipóteses incluem emissão maser natural, interferência ou origem desconhecida.",
    howToVerify:
      "Leia os resumos históricos e técnicos publicados pelo SETI Institute e arquivos acadêmicos.",
    sources: [
      S.nasa("NASA Science — Astrobiology & SETI", "astrobiology/"),
      S.seti("SETI Institute — Wow! Signal"),
    ],
  },
  {
    id: "ac-13",
    code: "AC-13",
    title: "Panspermia",
    claim:
      "Ingredientes orgânicos ou microrganismos poderiam ter sido transportados entre mundos por meteoritos e cometas.",
    verdictClass: "especulacao",
    choices: ["especulacao", "fato", "boato-desmentido", "ilusao"],
    origin:
      "Conceito discutido desde o século XIX e retomado na astrobiologia moderna.",
    evidence:
      "Aminoácidos foram encontrados em meteoritos e amostras de Bennu/Ryugu, mas a transferência de vida viva entre planetas nunca foi demonstrada.",
    howToVerify:
      "Compare resultados das amostras de Bennu (OSIRIS-REx) com as hipóteses de abiogênese local.",
    sources: [
      S.nasa("NASA — Astrobiology & Bennu", "mission/osiris-rex/"),
      S.seti("SETI Institute — Panspermia"),
    ],
  },
  {
    id: "ac-14",
    code: "AC-14",
    title: "Esfera de Dyson e megaestruturas alienígenas",
    claim:
      "Civilizações avançadas poderiam envolver uma estrela para captar toda a sua energia luminosa.",
    verdictClass: "especulacao",
    choices: ["especulacao", "fato", "hipotese-debate", "boato-desmentido"],
    origin:
      "Proposta teórica de Freeman Dyson (1960), popularizada na ficção científica.",
    evidence:
      "Nenhuma evidência observacional confirmada; buscas em infravermelho não encontraram assinaturas inequívocas.",
    howToVerify:
      "Pesquise estudos de tecnoassinaturas do SETI e o monitoramento da estrela de Tabby (KIC 8462852).",
    sources: [
      S.seti("SETI Institute — Technosignatures"),
      S.nasa("NASA — Boyajian's Star", "exoplanets/"),
    ],
  },
  {
    id: "ac-15",
    code: "AC-15",
    title: "Multiverso",
    claim:
      "Nosso universo observável poderia ser apenas um entre muitos outros em modelos de inflação eterna ou física teórica.",
    verdictClass: "especulacao",
    choices: ["especulacao", "fato", "teoria-cientifica", "boato-desmentido"],
    origin:
      "Extensões matemáticas da inflação cósmica e interpretações da mecânica quântica.",
    evidence:
      "Até hoje não existe método experimental comprovado para detectar ou falsear outros universos diretamente.",
    howToVerify:
      "Diferencie teorias testáveis (como Big Bang) de extensões especulativas em divulgação da ESA/Nature.",
    sources: [
      S.esa("ESA — Cosmology Beyond CMB"),
      S.nature("Nature — Multiverse Debate"),
    ],
  },
  {
    id: "ac-16",
    code: "AC-16",
    title: "A Grande Muralha da China é a única obra visível do espaço",
    claim: "A muralha seria facilmente visível da órbita terrestre a olho nu.",
    verdictClass: "mito-popular",
    choices: ["mito-popular", "fato", "ilusao", "imagem-falsa"],
    origin:
      "Mito repetido em livros escolares e folclore desde o século XIX, antes mesmo do voo espacial.",
    evidence:
      "Astronautas da ISS e da missão Shenzhou relatam que a muralha é estreita demais e camuflada na cor do solo; estradas e cidades iluminadas são muito mais visíveis.",
    howToVerify:
      "Pesquise fotografias de astronautas no NASA Earth Observatory comparando cidades, represas e a região de Pequim.",
    sources: [
      S.nasaHome("NASA Earth Observatory — Great Wall"),
      S.esa("ESA — Earth from Space"),
    ],
  },
  {
    id: "ac-17",
    code: "AC-17",
    title: "Existe um 'lado escuro' eterno da Lua",
    claim: "Uma das metades da Lua nunca recebe luz solar.",
    verdictClass: "mito-popular",
    choices: ["mito-popular", "fato", "ilusao", "boato-desmentido"],
    origin:
      "Confusão entre 'face oculta' (voltada para longe da Terra) e 'escuridão permanente'.",
    evidence:
      "Durante a Lua Nova, a face oculta está completamente iluminada pelo Sol; cada lado tem ~14 dias de sol e ~14 de noite.",
    howToVerify:
      "Observe imagens da missão DSCOVR/EPIC da NASA mostrando a Lua iluminada passando na frente da Terra.",
    sources: [
      S.nasa("NASA Moon — Far Side", "moon/"),
      S.esa("ESA — Lunar Illumination"),
    ],
  },
  {
    id: "ac-18",
    code: "AC-18",
    title: "Não existe gravidade na Estação Espacial Internacional",
    claim:
      "Astronautas flutuam na ISS porque a gravidade da Terra zera fora da atmosfera.",
    verdictClass: "mito-popular",
    choices: ["mito-popular", "fato", "teoria-cientifica", "boato-desmentido"],
    origin:
      "Uso coloquial da expressão 'gravidade zero' em filmes e reportagens.",
    evidence:
      "A ~400 km de altitude a gravidade ainda é ~89% da superfície. A flutuação ocorre por queda livre contínua em órbita (27.600 km/h).",
    howToVerify:
      "Aplique a lei da gravitação universal para r = 6.371 + 400 km.",
    sources: [
      S.nasa("NASA — What Is Microgravity?", "international-space-station/"),
      S.esa("ESA — Microgravity Science"),
    ],
  },
  {
    id: "ac-19",
    code: "AC-19",
    title: "Som de explosões no vácuo espacial",
    claim:
      "É possível ouvir o estrondo de um asteroide ou nave explodindo no espaço aberto.",
    verdictClass: "mito-popular",
    choices: ["mito-popular", "fato", "ilusao", "boato-desmentido"],
    origin: "Trilhas sonoras dramáticas de ficção científica no cinema.",
    evidence:
      "Ondas sonoras mecânicas precisam de ar, líquido ou sólido para se propagar; no vácuo externo reinaria silêncio total.",
    howToVerify:
      "Compare com o fenômeno físico estudado no laboratório (campânula a vácuo) e nos materiais da NASA.",
    sources: [
      S.nasa("NASA Science — Space Acoustics", "universe/"),
      S.smithsonian("Smithsonian — Sound in Space"),
    ],
  },
  {
    id: "ac-20",
    code: "AC-20",
    title: "Estrelas em formato real de cinco pontas",
    claim: "As estrelas são pontiagudas no espaço como nos desenhos infantis.",
    verdictClass: "mito-popular",
    choices: ["mito-popular", "fato", "imagem-falsa", "hipotese-debate"],
    origin:
      "Símbolo artístico antigo e espículas de difração causadas por hastes de telescópios e pela própria pupila.",
    evidence:
      "Estrelas são esferas de plasma em equilíbrio hidrostático; as pontas em fotos do Hubble/Webb vêm da óptica dos espelhos.",
    howToVerify:
      "Compare os 6 picos de difração do Webb (espelho hexagonal) com os 4 do Hubble (suporte em cruz).",
    sources: [
      S.nasa("NASA — Webb Diffraction Spikes", "mission/webb/"),
      S.esa("ESA — Webb Optics"),
    ],
  },
  {
    id: "ac-21",
    code: "AC-21",
    title: "O pouso lunar da Apollo foi gravado em estúdio",
    claim:
      "A ausência de estrelas visíveis nas fotos prova que a NASA falsificou a ida à Lua.",
    verdictClass: "boato-desmentido",
    choices: ["boato-desmentido", "fato", "hipotese-debate", "ilusao"],
    origin: "Teoria da conspiração surgida em meados dos anos 1970.",
    evidence:
      "Fotos em dia lunar exigem exposição curta (sem estrelas); rochas lunares analisadas globalmente, imagens do LRO dos locais de pouso e retrorrefletores laser confirmam as missões.",
    howToVerify:
      "Use a câmera do celular à noite sob um poste forte: as estrelas também somem na foto.",
    sources: [
      S.nasa("NASA — Apollo Landing Sites (LRO)", "moon/"),
      S.smithsonian("Smithsonian — Apollo Evidence"),
    ],
  },
  {
    id: "ac-22",
    code: "AC-22",
    title: "Nibiru (Planeta X apocalíptico) vai atingir a Terra",
    claim:
      "Um planeta gigante oculto colidiria com a Terra em 2003, 2012 ou outra data iminente.",
    verdictClass: "boato-desmentido",
    choices: ["boato-desmentido", "hipotese-debate", "fato", "especulacao"],
    origin:
      "Boatos da internet dos anos 1990 sem qualquer base observacional ou orbital.",
    evidence:
      "Nenhum corpo planetário em rota de colisão foi detectado por levantamentos infravermelhos ou telescópios amadores e profissionais; não confundir com a hipótese científica do Planeta Nove.",
    howToVerify:
      "Consulte o catálogo oficial NEO / Sentry da NASA/JPL para asteroides reais.",
    sources: [
      S.jpl("NASA/JPL — CNEOS / Sentry"),
      S.iau("IAU — Minor Planet Info"),
    ],
  },
  {
    id: "ac-23",
    code: "AC-23",
    title: "A Terra é plana",
    claim:
      "A Terra seria um disco plano e as imagens espaciais seriam fabricadas.",
    verdictClass: "boato-desmentido",
    choices: ["boato-desmentido", "mito-popular", "ilusao", "hipotese-debate"],
    origin:
      "Desinformação moderna que ignora milênios de astronomia e geodesia.",
    evidence:
      "Sombra circular da Terra em todo eclipse lunar, diferentes constelações entre hemisférios (Cruzeiro do Sul vs. Polaris), satélites e fotos contínuas de dezenas de agências (NASA, ESA, JAXA, ISRO, INPE).",
    howToVerify:
      "Observe um eclipse lunar total ou compare a rotação aparente das estrelas no norte e no sul do Brasil.",
    sources: [
      S.nasaHome("NASA Earth Observatory — Blue Marble"),
      S.esa("ESA — Earth Observation"),
    ],
  },
  {
    id: "ac-24",
    code: "AC-24",
    title: "Marte vai aparecer do tamanho da Lua Cheia em agosto",
    claim:
      "Uma aproximação recorde faria Marte parecer tão grande quanto a Lua no céu noturno.",
    verdictClass: "boato-desmentido",
    choices: ["boato-desmentido", "mito-popular", "ilusao", "imagem-falsa"],
    origin:
      "E-mail viral distorcido de 2003 (dizia que Marte com telescópio de 75× teria o tamanho da Lua a olho nu).",
    evidence:
      "Mesmo no periélio opositivo mais próximo (~55 milhões km), Marte mede no máximo ~25 segundos de arco (~75× menor que a Lua Cheia).",
    howToVerify:
      "Calcule o diâmetro angular de Marte (6.779 km) a 55 milhões km.",
    sources: [
      S.jpl("NASA/JPL — Mars Hoax Fact Check"),
      S.iau("IAU — Planetary Apparent Size"),
    ],
  },
  {
    id: "ac-25",
    code: "AC-25",
    title: "O 'Rosto em Marte' (região de Cidônia)",
    claim:
      "Uma formação em Cidônia seria uma escultura monumental construída por alienígenas.",
    verdictClass: "ilusao",
    choices: ["ilusao", "fato", "imagem-falsa", "hipotese-debate"],
    origin:
      "Foto de baixa resolução da sonda Viking 1 em 1976 sob iluminação rasante.",
    evidence:
      "Imagens de alta resolução das sondas Mars Global Surveyor, Mars Express e MRO revelam uma colina natural erodida (pareidolia).",
    howToVerify:
      "Compare a foto de 1976 da Viking com o mosaico 3D de alta resolução da ESA Mars Express.",
    sources: [
      S.nasa("NASA — Cydonia Mars Face", "mars/"),
      S.esa("ESA — Mars Express Cydonia"),
    ],
  },
  {
    id: "ac-26",
    code: "AC-26",
    title: "A ilusão da Lua gigante no horizonte",
    claim: "A Lua fica fisicamente maior quando nasce perto do horizonte.",
    verdictClass: "ilusao",
    choices: ["ilusao", "fato", "mito-popular", "imagem-falsa"],
    origin:
      "Efeito perceptivo do cérebro humano conhecido desde a Antiguidade.",
    evidence:
      "O diâmetro angular da Lua é praticamente o mesmo (~0,5°) no horizonte e no zênite — o cérebro compara a Lua com prédios e árvores distantes.",
    howToVerify:
      "Estique o braço e cubra a Lua com a ponta do dedo mindinho tanto no horizonte quanto no alto do céu.",
    sources: [
      S.nasa("NASA — The Moon Illusion", "moon/"),
      S.nature("Nature — Visual Perception Archive"),
    ],
  },
  {
    id: "ac-27",
    code: "AC-27",
    title: "Os 'canais de Marte' de Percival Lowell",
    claim:
      "Astrônomos do século XIX teriam visto canais artificiais de irrigação cruzando Marte.",
    verdictClass: "ilusao",
    choices: ["ilusao", "fato", "boato-desmentido", "imagem-falsa"],
    origin:
      "Tradução equivocada de 'canali' (Schiaparelli, 1877) somada ao limite óptico dos telescópios da época.",
    evidence:
      "O cérebro tende a ligar manchas escuras isoladas em linhas retas. As sondas Mariner e Viking provaram que não existem canais artificiais.",
    howToVerify:
      "Compare os mapas desenhados à mão de Lowell com os mapas de elevação MOLA da NASA.",
    sources: [
      S.nasa("NASA — History of Mars Canals", "mars/"),
      S.esa("ESA — Mars Mapping"),
    ],
  },
  {
    id: "ac-28",
    code: "AC-28",
    title: "Foto viral de 'Lua gigante' sobre um eclipse polar",
    claim:
      "Uma imagem amplamente compartilhada mostraria a Lua imensa quase tocando a Terra no Polo Norte.",
    verdictClass: "imagem-falsa",
    choices: ["imagem-falsa", "fato", "ilusao", "mito-popular"],
    origin:
      "Arte digital / CGI criada por artistas gráficos e repostada nas redes sociais como fotografia real.",
    evidence:
      "O tamanho angular da Lua é ~0,5° — é fisicamente impossível uma foto real sem montagem mostrá-la ocupando metade do horizonte em perspectiva ampla.",
    howToVerify:
      "Faça busca reversa de imagem e procure a origem no portal APOD/NASA antes de compartilhar.",
    sources: [
      S.nasaImages("NASA Image Library (referência oficial)", "PIA00405"),
      S.eso("ESO — Real Sky Archive"),
    ],
  },
  {
    id: "ac-29",
    code: "AC-29",
    title: "Montagem viral de 'Sol roxo/negro' no espaço",
    claim:
      "Circula imagem colorida afirmando que o Sol muda repentinamente para cor roxa ou fica 'desligado'.",
    verdictClass: "imagem-falsa",
    choices: ["imagem-falsa", "fato", "mito-popular", "hipotese-debate"],
    origin:
      "Imagens em falsa cor do observatório solar SDO (ultravioleta extremo) republicadas fora de contexto.",
    evidence:
      "A luz ultravioleta é invisível ao olho humano; cientistas atribuem cores falsas (verde, azul, laranja) para distinguir temperaturas do plasma solar.",
    howToVerify:
      "Confira as paletas de comprimento de onda (AIA 171 Å, 304 Å) diretamente na página do SDO/NOAA.",
    sources: [
      S.nasa("NASA — Solar Dynamics Observatory", "sun/"),
      S.noaa("NOAA SWPC — Solar Imagery"),
    ],
  },
  {
    id: "ac-30",
    code: "AC-30",
    title:
      "Foto viral de 'nebulosa com caveira humana perfeita' em alta nitidez",
    claim:
      "Postagens atribuem ao telescópio James Webb ilustrações artísticas surreais como fotos reais.",
    verdictClass: "imagem-falsa",
    choices: ["imagem-falsa", "fato", "ilusao", "especulacao"],
    origin:
      "Mistura de renderizações artísticas/IA com o estilo cromático de nebulosas reais.",
    evidence:
      "Embora exista pareidolia natural (ex.: Nebulosa do Olho de Deus), imagens virais sem número de catálogo nem registro na NASA/ESA/JWST costumam ser arte digital.",
    howToVerify:
      "Pesquise o código oficial (NGC, IC, M) no repositório oficial NASA Images ou ESA Webb.",
    sources: [
      S.nasaImages(
        "NASA Official Image Archive",
        "GSFC_20171208_Archive_e001936"
      ),
      S.esa("ESA — Webb Image Releases"),
    ],
  },
];
