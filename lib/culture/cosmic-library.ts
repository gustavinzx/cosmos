export interface CosmicBookItem {
  id: string;
  title: string;
  author: string;
  year: number;
  category: "Divulgação científica" | "Ficção científica hard";
  summary: string;
  scienceTopic: string;
  whyRead: string;
}

export interface CosmicFilmItem {
  id: string;
  title: string;
  director: string;
  year: number;
  scienceScore: string;
  realScience: string;
  poeticLicense: string;
  keyConcept: string;
}

export interface CosmicTheoryItem {
  id: string;
  title: string;
  category: "Astrobiologia & Aliens" | "Cosmologia" | "Física Extrema";
  statusLabel:
    | "Evidência observacional"
    | "Hipótese científica ativa"
    | "Conceito teórico especulativo";
  summary: string;
  keyInsight: string;
  sourceName: string;
  sourceUrl: string;
}

export interface SpaceMythItem {
  id: string;
  claim: string;
  verdict: "fake" | "fato";
  shortVerdict: string;
  explanation: string;
  sourceLabel: string;
}

export const SPACE_MYTHS_VS_FACTS: readonly SpaceMythItem[] = [
  {
    id: "myth-apollo-stars",
    claim:
      "O pouso na Lua foi forjado em estúdio porque não aparecem estrelas no céu das fotos da Apollo.",
    verdict: "fake",
    shortVerdict: "FAKE — Fotografia de dia lunar",
    explanation:
      "As missões Apollo pousaram durante o dia lunar, com o solo brilhando sob luz solar direta. Para não estourar o branco dos trajes, as câmeras usaram obturador rápido — exatamente como acontece à noite na Terra sob um poste forte. Além disso, espelhos deixados na Lua refletem lasers da Terra até hoje.",
    sourceLabel: "NASA Apollo Lunar Surface Journal",
  },
  {
    id: "myth-great-wall",
    claim:
      "A Grande Muralha da China é a única obra humana visível do espaço a olho nu.",
    verdict: "fake",
    shortVerdict: "FAKE — Estreita demais a olho nu",
    explanation:
      "Astronautas da ISS e da própria missão chinesa Shenzhou confirmaram que a muralha tem só poucos metros de largura e a mesma cor do terreno. Do espaço a olho nu enxerga-se facilmente cidades iluminadas à noite, aeroportos, barragens e estradas largas.",
    sourceLabel: "NASA Earth Observatory",
  },
  {
    id: "myth-dark-side-moon",
    claim: "Existe um 'lado escuro da Lua' que nunca recebe luz do Sol.",
    verdict: "fake",
    shortVerdict: "FAKE — Face oculta, não escura",
    explanation:
      "A Lua gira no mesmo tempo em que orbita a Terra, então vemos sempre a mesma face. Mas a face oculta recebe exatamente 14 dias de sol e 14 dias de noite como a face visível: na Lua Nova, o lado oculto está em pleno meio-dia solar.",
    sourceLabel: "NASA Moon Exploration",
  },
  {
    id: "myth-mars-moon-size",
    claim:
      "Em certos meses de agosto, Marte fica tão perto da Terra que aparece do tamanho da Lua Cheia no céu.",
    verdict: "fake",
    shortVerdict: "FAKE — Corrente viral desde 2003",
    explanation:
      "Mesmo na maior aproximação possível (~55 milhões de km), Marte aparece a olho nu como um ponto brilhante avermelhado — cerca de 75 vezes menor no céu do que a Lua Cheia. Se ficasse do tamanho da Lua, sua gravidade causaria marés catastróficas na Terra.",
    sourceLabel: "NASA JPL Mars Hoax Fact Check",
  },
  {
    id: "myth-zero-gravity-iss",
    claim:
      "Os astronautas flutuam na Estação Espacial porque não existe gravidade no espaço.",
    verdict: "fake",
    shortVerdict: "FAKE — É queda livre orbital",
    explanation:
      "A 400 km de altitude (órbita da ISS), a gravidade da Terra ainda vale quase 90% da superfície! Os astronautas flutuam porque viajam horizontalmente a 27.600 km/h e caem continuamente ao redor da curvatura do planeta.",
    sourceLabel: "NASA ISS Microgravity",
  },
  {
    id: "myth-venus-day-year",
    claim:
      "Em Vênus, um único dia (rotação completa em torno do eixo) dura mais tempo do que um ano inteiro do planeta.",
    verdict: "fato",
    shortVerdict: "FATO — 243 dias contra 224,7 dias",
    explanation:
      "Vênus gira tão devagar (e no sentido contrário!) que leva 243 dias terrestres para completar uma rotação sideral, enquanto sua volta completa ao redor do Sol dura 224,7 dias terrestres.",
    sourceLabel: "NASA Planetary Fact Sheet",
  },
  {
    id: "myth-saturn-floats",
    claim: "A densidade média de Saturno é menor que a da água líquida.",
    verdict: "fato",
    shortVerdict: "FATO — 0,687 g/cm³ contra 1,0 g/cm³",
    explanation:
      "Composto majoritariamente de hidrogênio e hélio, Saturno é o único planeta do Sistema Solar menos denso que a água. Em uma banheira imaginária gigante, ele flutuaria.",
    sourceLabel: "NASA Saturn Facts",
  },
  {
    id: "myth-space-sound",
    claim:
      "Explosões de asteroides ou naves no vácuo do espaço geram um estrondo audível fora da nave.",
    verdict: "fake",
    shortVerdict: "FAKE — Sem ar não há som",
    explanation:
      "Ondas sonoras exigem um meio material (gás, líquido ou sólido) para vibrar. No vácuo espacial, você veria a luz da explosão em silêncio absoluto — o som só existe dentro da cabine pressurizada ou via sonificação de dados.",
    sourceLabel: "NASA Space Place",
  },
];

export interface AlienEnigmaItem {
  id: string;
  code: string;
  title: string;
  signalPrompt: string;
  hint: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
  sourceLabel: string;
}

export const COSMIC_BOOKS: readonly CosmicBookItem[] = [
  {
    id: "cosmos-sagan",
    title: "Cosmos",
    author: "Carl Sagan",
    year: 1980,
    category: "Divulgação científica",
    summary:
      "Uma jornada épica por 13,8 bilhões de anos de evolução cósmica, conectando astronomia, história da ciência e o lugar da humanidade no universo.",
    scienceTopic:
      "Evolução estelar, história da astronomia e exploração planetária",
    whyRead:
      "A obra que inspirou gerações de cientistas e o próprio nome do nosso observatório — prova que rigor científico e encantamento andam juntos.",
  },
  {
    id: "breve-historia-tempo",
    title: "Uma Breve História do Tempo",
    author: "Stephen Hawking",
    year: 1988,
    category: "Divulgação científica",
    summary:
      "Explica o Big Bang, buracos negros, radiação Hawking e a seta do tempo em linguagem acessível, com apenas uma famosa equação: E = mc².",
    scienceTopic: "Relatividade geral, cosmologia e buracos negros",
    whyRead:
      "Desmistifica como espaço e tempo se curvam perto de objetos extremos e por que buracos negros não são completamente negros.",
  },
  {
    id: "palido-ponto-azul",
    title: "Pálido Ponto Azul",
    author: "Carl Sagan",
    year: 1994,
    category: "Divulgação científica",
    summary:
      "Inspirado na foto da Terra tirada pela Voyager 1 a 6 bilhões de km de distância, reflete sobre a fragilidade do nosso planeta e o futuro interplanetário.",
    scienceTopic: "Exploração do Sistema Solar e perspectiva planetária",
    whyRead:
      "Ensina por que cuidar da Terra é essencial enquanto ampliamos nossa presença científica pelo Sistema Solar.",
  },
  {
    id: "astrofisica-apressados",
    title: "Astrofísica para Apressados",
    author: "Neil deGrasse Tyson",
    year: 2017,
    category: "Divulgação científica",
    summary:
      "Capítulos curtos e bem-humorados sobre matéria escura, energia escura, exoplanetas e a origem química dos elementos no interior das estrelas.",
    scienceTopic: "Cosmologia moderna e nucleossíntese estelar",
    whyRead:
      "Perfeito para leituras rápidas que respondem grandes perguntas sobre do que o universo é feito.",
  },
  {
    id: "perdido-em-marte-livro",
    title: "Perdido em Marte (The Martian)",
    author: "Andy Weir",
    year: 2011,
    category: "Ficção científica hard",
    summary:
      "O astronauta Mark Watney precisa usar botânica, química e mecânica orbital reais para sobreviver após ficar preso sozinho em Marte.",
    scienceTopic:
      "Sobrevivência planetária, química do solo e órbitas de transferência",
    whyRead:
      "Um dos exemplos mais elogiados pela própria NASA pelo cuidado matemático com cálculos reais de missão.",
  },
  {
    id: "devoradores-de-estrelas",
    title: "Devoradores de Estrelas (Project Hail Mary)",
    author: "Andy Weir",
    year: 2021,
    category: "Ficção científica hard",
    summary:
      "Um professor de ciências acorda em uma nave interestelar e precisa usar física experimental e cooperação improvável para salvar o Sol.",
    scienceTopic: "Astrobiologia, física relativística e método científico",
    whyRead:
      "Mostra o método científico na prática — testar hipóteses, errar, medir e descobrir — em uma aventura inesquecível.",
  },
  {
    id: "problema-tres-corpos",
    title: "O Problema dos Três Corpos",
    author: "Cixin Liu",
    year: 2008,
    category: "Ficção científica hard",
    summary:
      "Parte do problema real da mecânica celeste envolvendo três estrelas em órbita caótica para imaginar o primeiro contato com outra civilização.",
    scienceTopic:
      "Dinâmica orbital caótica, radiotelescópios e Paradoxo de Fermi",
    whyRead:
      "Apresenta o famoso conceito da 'Floresta Sombria' como uma das hipóteses culturais para o silêncio cósmico.",
  },
  {
    id: "2001-odisseia-livro",
    title: "2001: Uma Odisseia no Espaço",
    author: "Arthur C. Clarke",
    year: 1968,
    category: "Ficção científica hard",
    summary:
      "Escrito em paralelo ao filme de Kubrick, explora evolução humana, inteligência artificial e viagens até Júpiter e Saturno.",
    scienceTopic:
      "Gravidade artificial por rotação, IA e voos interplanetários",
    whyRead:
      "Arthur C. Clarke também previu os satélites geoestacionários de comunicação décadas antes de existirem!",
  },
];

export const COSMIC_FILMS: readonly CosmicFilmItem[] = [
  {
    id: "interestelar",
    title: "Interestelar",
    director: "Christopher Nolan",
    year: 2014,
    scienceScore: "Consultoria do Nobel Kip Thorne",
    keyConcept:
      "Dilatação temporal gravitacional & Lenteamento de buraco negro",
    realScience:
      "A aparência visual do buraco negro Gargantua foi calculada por equações reais da Relatividade Geral, gerando inclusive artigos científicos sobre o disco de acreção.",
    poeticLicense:
      "O planeta de Miller precisaria orbitar um buraco negro girando quase no limite físico para ter 1 hora = 7 anos sem ser despedaçado; o tesserato dentro do horizonte é especulação artística.",
  },
  {
    id: "perdido-em-marte-filme",
    title: "Perdido em Marte",
    director: "Ridley Scott",
    year: 2015,
    scienceScore: "Altíssimo rigor orbital e químico",
    keyConcept:
      "Assistência gravitacional, geração de água e radiação marciana",
    realScience:
      "O atraso na comunicação Terra-Marte, o cultivo em solo fertilizado e a manobra de estilingue gravitacional refletem física astronáutica autêntica.",
    poeticLicense:
      "A tempestade de areia inicial que derruba a nave não aconteceria com aquela força real: a atmosfera de Marte tem menos de 1% da pressão terrestre.",
  },
  {
    id: "contato",
    title: "Contato",
    director: "Robert Zemeckis (obra de Carl Sagan)",
    year: 1997,
    scienceScore: "Retrato fiel do programa SETI",
    keyConcept: "Radioastronomia, números primos e escuta do espaço profundo",
    realScience:
      "Mostra com realismo como radiotelescópios (VLA e Arecibo) buscam sinais estreitos de rádio e como cientistas checariam interferências antes de anunciar um contato.",
    poeticLicense:
      "Construir uma máquina de buraco de minhoca estável usando projetos recebidos por rádio permanece puramente na ficção científica.",
  },
  {
    id: "gravidade",
    title: "Gravidade",
    director: "Alfonso Cuarón",
    year: 2013,
    scienceScore: "Síndrome de Kessler & silêncio no vácuo",
    keyConcept: "Lixo espacial em órbita baixa e conservação de momento",
    realScience:
      "O perigo real de detritos orbitais a 28.000 km/h (Síndrome de Kessler) e a ausência de som no vácuo são retratados de forma impactante.",
    poeticLicense:
      "Na vida real, o Hubble, a ISS e a estação chinesa ficam em altitudes e inclinações orbitais completamente diferentes — não seria possível 'saltar' entre elas com um propulsor pessoal.",
  },
  {
    id: "a-chegada",
    title: "A Chegada (Arrival)",
    director: "Denis Villeneuve",
    year: 2016,
    scienceScore: "Astrobiologia & comunicação não-humana",
    keyConcept: "Linguística de primeiro contato e percepção de tempo",
    realScience:
      "Reflete discussões reais da astrobiologia sobre como decifrar uma linguagem alienígena sem vocabulário compartilhado, partindo de matemática e gestos básicos.",
    poeticLicense:
      "A hipótese de que aprender uma nova língua permite enxergar literalmente o futuro é uma licença filosófica brilhante do roteiro.",
  },
  {
    id: "apollo-13",
    title: "Apollo 13",
    director: "Ron Howard",
    year: 1995,
    scienceScore: "História real da NASA (1970)",
    keyConcept:
      "Engenharia sob pressão, filtros de CO₂ e trajetória de retorno livre",
    realScience:
      "Quase cada diálogo técnico, o uso do Módulo Lunar como bote salva-vidas e o adaptador improvisado de filtros quadrados em entradas redondas aconteceram de verdade.",
    poeticLicense:
      "Apenas pequenas dramatizações de ritmo e a famosa frase 'Houston, we have a problem' (o áudio real foi 'Houston, we've had a problem').",
  },
  {
    id: "2001-filme",
    title: "2001: Uma Odisseia no Espaço",
    director: "Stanley Kubrick",
    year: 1968,
    scienceScore: "Clássico da física espacial no cinema",
    keyConcept: "Gravidade artificial centrífuga e ausência de som no espaço",
    realScience:
      "Respeitou o silêncio absoluto do vácuo espacial e mostrou corretamente naves rotativas gerando gravidade artificial em 1968 — antes mesmo do pouso da Apollo 11.",
    poeticLicense:
      "O monólito alienígena e a viagem psicodélica pelo portal estelar são pura poesia cinematográfica.",
  },
];

export const COSMIC_THEORIES: readonly CosmicTheoryItem[] = [
  {
    id: "paradoxo-fermi",
    title: "Paradoxo de Fermi",
    category: "Astrobiologia & Aliens",
    statusLabel: "Hipótese científica ativa",
    summary:
      "Existem centenas de bilhões de estrelas só na Via Láctea e bilhões de planetas em zonas temperadas. Então, como perguntou Enrico Fermi em 1950: 'Onde está todo mundo?'",
    keyInsight:
      "As explicações incluem distâncias cósmicas imensas, janelas curtas de civilizações tecnológicas, comunicação por métodos que ainda não detectamos ou raridade da vida complexa.",
    sourceName: "NASA Astrobiology",
    sourceUrl: "https://astrobiology.nasa.gov/",
  },
  {
    id: "equacao-drake",
    title: "Equação de Drake",
    category: "Astrobiologia & Aliens",
    statusLabel: "Hipótese científica ativa",
    summary:
      "Fórmula proposta por Frank Drake em 1961 para organizar os fatores que influenciam quantas civilizações comunicantes poderiam existir na Via Láctea.",
    keyInsight:
      "Hoje já medimos os primeiros termos graças ao Kepler e ao TESS (quase toda estrela tem planetas!), mas os termos ligados à origem da vida e longevidade tecnológica ainda são abertos.",
    sourceName: "SETI Institute — Drake Equation",
    sourceUrl: "https://www.seti.org/drake-equation-index",
  },
  {
    id: "sinal-wow",
    title: "O Misterioso Sinal 'Wow!' (1977)",
    category: "Astrobiologia & Aliens",
    statusLabel: "Hipótese científica ativa",
    summary:
      "Em 15 de agosto de 1977, o radiotelescópio Big Ear (Ohio) captou um pulso intenso de 72 segundos na frequência de 1420 MHz — a linha natural do hidrogênio neutro.",
    keyInsight:
      "O astrônomo Jerry Ehman circulou o código '6EQUJ5' e escreveu 'Wow!' na margem. Jamais se repetiu; estudos recentes de 2024 sugerem até um raro maser natural em nuvem de hidrogênio.",
    sourceName: "NASA / SETI Research",
    sourceUrl: "https://www.seti.org/",
  },
  {
    id: "escala-kardashev",
    title: "Escala de Kardashev",
    category: "Astrobiologia & Aliens",
    statusLabel: "Conceito teórico especulativo",
    summary:
      "Classificação proposta pelo astrofísico Nikolai Kardashev (1964) que mede o avanço energético de uma civilização: Tipo I (planeta), Tipo II (estrela inteira) e Tipo III (galáxia).",
    keyInsight:
      "A humanidade atual está por volta de Tipo 0,73 — ainda aprendendo a aproveitar com sustentabilidade a energia do próprio planeta e da luz solar que chega à Terra.",
    sourceName: "NASA Science — Astrobiology",
    sourceUrl: "https://science.nasa.gov/universe/",
  },
  {
    id: "materia-energia-escura",
    title: "Matéria Escura e Energia Escura",
    category: "Cosmologia",
    statusLabel: "Evidência observacional",
    summary:
      "Tudo o que conhecemos — estrelas, planetas, gás e nós mesmos — representa apenas ~5% do conteúdo do universo. O restante é ~27% matéria escura e ~68% energia escura.",
    keyInsight:
      "A matéria escura mantém as galáxias coesas gravitacionalmente, enquanto a energia escura acelera a expansão cósmica. Telescópios como Euclid e Nancy Grace Roman investigam esse mistério.",
    sourceName: "NASA Science — Dark Energy & Dark Matter",
    sourceUrl: "https://science.nasa.gov/dark-energy/",
  },
  {
    id: "grande-filtro",
    title: "A Hipótese do Grande Filtro",
    category: "Astrobiologia & Aliens",
    statusLabel: "Conceito teórico especulativo",
    summary:
      "Sugere que, entre matéria inanimada e uma civilização interestelar duradoura, existe ao menos uma barreira evolutiva ou tecnológica extremamente difícil de superar.",
    keyInsight:
      "Encontrar até mesmo micróbios fósseis independentes em Marte ou Europa mudaria nossa visão sobre se o filtro está atrás de nós (origem da vida) ou à frente.",
    sourceName: "NASA Astrobiology",
    sourceUrl: "https://astrobiology.nasa.gov/",
  },
  {
    id: "panspermia",
    title: "Hipótese da Panspermia",
    category: "Astrobiologia & Aliens",
    statusLabel: "Hipótese científica ativa",
    summary:
      "Investiga se blocos químicos essenciais da vida (aminoácidos, compostos orgânicos) ou até microrganismos resistentes podem viajar entre mundos dentro de meteoritos e cometas.",
    keyInsight:
      "A missão OSIRIS-REx da NASA encontrou água e moléculas ricas em carbono nas amostras reais trazidas do asteroide Bennu em 2023!",
    sourceName: "NASA OSIRIS-REx Bennu Samples",
    sourceUrl: "https://science.nasa.gov/mission/osiris-rex/",
  },
  {
    id: "buracos-minhoca",
    title: "Buracos de Minhoca (Pontes de Einstein-Rosen)",
    category: "Física Extrema",
    statusLabel: "Conceito teórico especulativo",
    summary:
      "Soluções matemáticas das equações da Relatividade Geral que conectariam duas regiões distantes do espaço-tempo como um atalho cósmico.",
    keyInsight:
      "Apesar de matematicamente permitidos, não há nenhuma evidência observacional de sua existência, e mantê-los abertos exigiria uma forma hipotética de 'matéria exótica' com energia negativa.",
    sourceName: "NASA Science — Black Holes & Relativity",
    sourceUrl: "https://science.nasa.gov/universe/black-holes/",
  },
];

export const ALIEN_ENIGMAS: readonly AlienEnigmaItem[] = [
  {
    id: "enigma-wow-1420",
    code: "SINAL-01 · 6EQUJ5 · 1420 MHz",
    title: "Decodifique a Frequência do Sinal 'Wow!'",
    signalPrompt:
      "Nosso radiotelescópio captou um sinal estreito exatamente em 1420,405 MHz — a mesma faixa usada no histórico Sinal 'Wow!' de 1977. Por que astrônomos do SETI escutam prioritariamente essa frequência?",
    hint: "Pense no elemento químico mais abundante de todo o universo!",
    options: [
      "É a frequência de emissão natural do átomo de Hidrogênio neutro, um 'canal universal' conhecido por qualquer físico na galáxia.",
      "É a mesma frequência exata do Wi-Fi doméstico terrestre.",
      "É a única frequência que atravessa o núcleo sólido do Sol.",
    ],
    correctIndex: 0,
    explanation:
      "Exato! A linha de 21 cm (1420 MHz) do hidrogênio neutro foi proposta em 1959 por Cocconi e Morrison como o ponto de encontro mais lógico para busca de sinais interestelares.",
    sourceLabel: "SETI / Radioastronomia",
  },
  {
    id: "enigma-arecibo",
    code: "SINAL-02 · 1679 BITS BINÁRIOS",
    title: "O Segredo Matemático da Mensagem de Arecibo",
    signalPrompt:
      "Em 1974, humanos enviaram uma mensagem de rádio de exatos 1.679 bits em direção ao aglomerado M13. Por que os cientistas escolheram justamente 1.679 bits e não 1.680?",
    hint: "Multiplique dois números primos (23 × 73) para formar uma grade de imagem!",
    options: [
      "Porque 1.679 era o ano de fundação do observatório.",
      "Porque 1.679 é produto de apenas dois números primos (23 × 73), forçando o destinatário a montar a imagem na grade certa.",
      "Porque era o limite máximo de memória dos computadores de 1974.",
    ],
    correctIndex: 1,
    explanation:
      "Perfeito! Um número semiprimo (23 × 73) só pode ser organizado em um único retângulo sem sobras, revelando o desenho do DNA, de um humano, do Sistema Solar e do telescópio!",
    sourceLabel: "Cornell / Arecibo Message (1974)",
  },
  {
    id: "enigma-dilatacao",
    code: "SINAL-03 · RELATIVIDADE · GARGANTUA",
    title: "O Enigma do Relógio perto do Buraco Negro",
    signalPrompt:
      "Você pousa por 2 horas em um planeta fictício bem próximo de um buraco negro supermassivo, onde cada 1 hora equivale a 7 anos na nave em órbita distante. Quanto tempo passou para seu colega na nave?",
    hint: "A gravidade extrema desacelera a passagem do tempo — multiplique 2 horas pela taxa!",
    options: [
      "2 horas exatas — o tempo corre igual em todo o universo.",
      "14 anos terrestres na nave em órbita distante.",
      "7 dias terrestres.",
    ],
    correctIndex: 1,
    explanation:
      "Na mosca! A dilatação temporal gravitacional é 100% real (até os satélites de GPS da Terra precisam corrigir microssegundos todos os dias pela Relatividade de Einstein!).",
    sourceLabel: "NASA / Relatividade Geral",
  },
  {
    id: "enigma-marte-filme",
    code: "SINAL-04 · CIÊNCIA VS CINEMA · MARTE",
    title: "Detetive Científico em Marte",
    signalPrompt:
      "Em filmes como 'Perdido em Marte', uma tempestade de vento marciana derruba um foguete inteiro. O que aconteceria de verdade se você enfrentasse ventos de 100 km/h em Marte?",
    hint: "A pressão atmosférica de Marte é menos de 1% da pressão da Terra!",
    options: [
      "Você sentiria apenas uma brisa suave, porque o ar marciano é extremamente rarefeito.",
      "Você seria lançado direto para a órbita de Fobos.",
      "A chuva ácida derreteria o traje instantaneamente.",
    ],
    correctIndex: 0,
    explanation:
      "Acertou! Apesar de as tempestades de poeira cobrirem Marte inteiro, o ar tem menos de 1% da densidade terrestre — a força do vento mal conseguiria derrubar uma folha de papelão!",
    sourceLabel: "NASA Mars Exploration",
  },
  {
    id: "enigma-zona-habitavel",
    code: "SINAL-05 · ASTROBIOLOGIA · EXOPLANETAS",
    title: "Onde Procurar Vida Fora da Terra?",
    signalPrompt:
      "Quando a NASA classifica um exoplaneta como estando na 'Zona Habitável' de sua estrela (como TRAPPIST-1 e), o que isso significa cientificamente?",
    hint: "Tem a ver com a temperatura ideal para um líquido fundamental à vida conhecida.",
    options: [
      "Que já existem cidades alienígenas confirmadas no planeta.",
      "Que a distância da estrela permite temperaturas compatíveis com água líquida na superfície, caso exista atmosfera adequada.",
      "Que o planeta tem exatamente o mesmo oxigênio e gravidade da Terra.",
    ],
    correctIndex: 1,
    explanation:
      "Brilhante! Estar na zona habitável não garante vida nem ar respirável — é o primeiro filtro científico para apontar telescópios como o James Webb em busca de atmosferas.",
    sourceLabel: "NASA Exoplanet Exploration",
  },
];
