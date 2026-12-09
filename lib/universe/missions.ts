import { MEDIA_LICENSES, SOURCES } from "./sources.ts";
import type { UniverseObject } from "./schema.ts";

/**
 * Missões espaciais com modelos 3D oficiais (GLB) verificados no catálogo
 * NASA Science 3D Resources (https://science.nasa.gov/3d-resources/).
 *
 * Critérios de inclusão rigorosos:
 * - Página oficial verificada (HTTP 200) em science.nasa.gov/3d-resources/;
 * - Arquivo GLB direto com CORS liberado e tamanho <= 2,0 MB para carregamento leve sob demanda;
 * - Crédito do contribuidor copiado diretamente da ficha oficial da NASA;
 * - Sem uso de insígnias da NASA (meatball ou worm), seguindo as NASA Media Usage Guidelines.
 */
export const MISSIONS: readonly UniverseObject[] = [
  {
    id: "missao-parker-solar-probe",
    slug: "parker-solar-probe",
    type: "mission",
    namePt: "Parker Solar Probe",
    nameEn: "Parker Solar Probe",
    classificationLabel: "Sonda heliofísica · Sol",
    parentId: "sol",
    scaleOrder: 201,
    summary:
      "Sonda da NASA projetada para atravessar a coroa solar — a atmosfera externa do Sol — e medir de perto o vento solar, campos magnéticos e partículas energéticas.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA (operada pelo JHUAPL)",
        source: SOURCES.missionParker,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "12 ago 2018",
        source: SOURCES.missionParker,
      },
      {
        key: "status",
        label: "Status",
        value: "Ativa em órbita solar",
        source: SOURCES.missionParker,
      },
      {
        key: "target",
        label: "Alvo principal",
        value: "Coroa solar e vento solar",
        source: SOURCES.missionParker,
      },
    ],
    facts: [
      {
        id: "parker-f1",
        text: "Em 2021, a Parker Solar Probe tornou-se a primeira espaçonave da história a atravessar a coroa solar — a atmosfera superior do Sol.",
        source: SOURCES.missionParker,
        difficulty: 1,
        topic: "marco",
      },
      {
        id: "parker-f2",
        text: "Para sobreviver à radiação solar extrema, a sonda utiliza um escudo térmico composto de carbono que mantém seus instrumentos em temperaturas próximas às de uma sala.",
        source: SOURCES.missionParker,
        difficulty: 2,
        topic: "engenharia",
      },
      {
        id: "parker-f3",
        text: "A Parker Solar Probe usa sucessivos sobrevoos gravitacionais de Vênus para reduzir gradualmente o periélio de sua órbita em torno do Sol.",
        source: SOURCES.missionParker,
        difficulty: 2,
        topic: "trajetoria",
      },
      {
        id: "parker-f4",
        text: "Batizada em homenagem ao astrofísico Eugene Parker, foi a primeira missão da NASA a receber o nome de um pesquisador vivo no momento do lançamento.",
        source: SOURCES.missionParker,
        difficulty: 3,
        topic: "historia",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D da sonda Parker Solar Probe mostrando seu escudo térmico hexagonal",
        credit: "NASA/Matthew J. Garcia",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl: "https://science.nasa.gov/3d-resources/parker-solar-probe/",
      },
    ],
    missionMeta: {
      agency: "NASA",
      launchDate: "12 de agosto de 2018",
      status: "Ativa",
      objective:
        "Estudar a coroa solar, o aquecimento da atmosfera externa do Sol e a aceleração do vento solar.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.glb",
      modelCredit: "NASA/Matthew J. Garcia",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl: "https://science.nasa.gov/3d-resources/parker-solar-probe/",
      modelSizeKb: 433,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/parker-solar-probe/Parker%20Solar%20Probe.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["sol", "venus"],
  },
  {
    id: "missao-apollo-lunar-module",
    slug: "apollo-lunar-module",
    type: "mission",
    namePt: "Módulo Lunar Apollo",
    nameEn: "Apollo Lunar Module",
    classificationLabel: "Veículo de pouso tripulado · Lua",
    parentId: "lua",
    scaleOrder: 202,
    summary:
      "Módulo de pouso tripulado do programa Apollo, projetado exclusivamente para operar no vácuo espacial entre a órbita lunar e a superfície da Lua.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA",
        source: SOURCES.missionApollo11,
      },
      {
        key: "launchDate",
        label: "Primeiro pouso lunar",
        value: "20 jul 1969 (Apollo 11)",
        source: SOURCES.missionApollo11,
      },
      {
        key: "status",
        label: "Status",
        value: "Programa concluído (1969–1972)",
        source: SOURCES.missionApollo11,
      },
      {
        key: "target",
        label: "Alvo principal",
        value: "Superfície da Lua",
        source: SOURCES.missionApollo11,
      },
    ],
    facts: [
      {
        id: "apollo-lm-f1",
        text: "O módulo lunar Eagle, da missão Apollo 11, pousou no Mar da Tranquilidade em 20 de julho de 1969, levando Neil Armstrong e Buzz Aldrin à superfície da Lua.",
        source: SOURCES.missionApollo11,
        difficulty: 1,
        topic: "marco",
      },
      {
        id: "apollo-lm-f2",
        text: "O veículo era dividido em dois estágios independentes: o estágio de descida, que permanecia na Lua, e o estágio de subida, que retornava os astronautas à órbita lunar.",
        source: SOURCES.missionApollo11,
        difficulty: 2,
        topic: "engenharia",
      },
      {
        id: "apollo-lm-f3",
        text: "Por nunca voar na atmosfera da Terra, o Módulo Lunar Apollo não precisava de carenagem aerodinâmica, o que explica seu formato angular característico.",
        source: SOURCES.missionApollo11,
        difficulty: 3,
        topic: "design",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/apollo-lunar-module/Apollo%20Lunar%20Module.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D do Módulo Lunar Apollo",
        credit: "NASA/Michael D. Carbajal",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl: "https://science.nasa.gov/3d-resources/apollo-lunar-module/",
      },
    ],
    missionMeta: {
      agency: "NASA",
      launchDate: "16 de julho de 1969 (Apollo 11)",
      status: "Concluída",
      objective:
        "Transportar astronautas da órbita lunar até a superfície da Lua e retorná-los ao Módulo de Comando em órbita.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/apollo-lunar-module/Apollo%20Lunar%20Module.glb",
      modelCredit: "NASA/Michael D. Carbajal",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl:
        "https://science.nasa.gov/3d-resources/apollo-lunar-module/",
      modelSizeKb: 700,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/apollo-lunar-module/Apollo%20Lunar%20Module.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["lua", "terra"],
  },
  {
    id: "missao-ingenuity",
    slug: "ingenuity",
    type: "mission",
    namePt: "Helicóptero Marciano Ingenuity",
    nameEn: "Ingenuity Mars Helicopter",
    classificationLabel: "Demonstrador aéreo · Marte",
    parentId: "marte",
    scaleOrder: 203,
    summary:
      "Pequeno helicóptero autônomo levado a Marte junto ao rover Perseverance, responsável pelo primeiro voo motorizado e controlado em outro planeta.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA / JPL",
        source: SOURCES.missionPerseverance,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "30 jul 2020",
        source: SOURCES.missionPerseverance,
      },
      {
        key: "status",
        label: "Status",
        value: "Missão encerrada (jan 2024)",
        source: SOURCES.missionPerseverance,
      },
      {
        key: "target",
        label: "Local de operação",
        value: "Cratera Jezero, Marte",
        source: SOURCES.missionPerseverance,
      },
    ],
    facts: [
      {
        id: "ingenuity-f1",
        text: "Em 19 de abril de 2021, o Ingenuity realizou o primeiro voo motorizado e controlado de uma aeronave em outro planeta, na cratera Jezero em Marte.",
        source: SOURCES.missionPerseverance,
        difficulty: 1,
        topic: "marco",
      },
      {
        id: "ingenuity-f2",
        text: "Projetado inicialmente como demonstrador de tecnologia para até 5 voos experimentais, o Ingenuity superou as expectativas e completou 72 voos em Marte antes de encerrar operações em janeiro de 2024.",
        source: SOURCES.missionPerseverance,
        difficulty: 2,
        topic: "operacao",
      },
      {
        id: "ingenuity-f3",
        text: "Como a atmosfera marciana tem cerca de 1% da densidade da atmosfera terrestre ao nível do mar, o helicóptero utiliza rotores contrarrotativos leves girando a mais de 2 400 rotações por minuto.",
        source: SOURCES.missionPerseverance,
        difficulty: 3,
        topic: "aerodinamica",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/ingenuity-mars-helicopter/Ingenuity%20Mars%20Helicopter.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D do helicóptero marciano Ingenuity com painel solar superior e rotores duplos",
        credit: "NASA/Brian E. Kumanchik",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl:
          "https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/",
      },
    ],
    missionMeta: {
      agency: "NASA / JPL",
      launchDate: "30 de julho de 2020 (com Mars 2020 Perseverance)",
      status: "Encerrada (72 voos concluídos)",
      objective:
        "Demonstrar voo motorizado controlado na atmosfera rarefeita de Marte e realizar reconhecimento aéreo para o rover Perseverance.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/ingenuity-mars-helicopter/Ingenuity%20Mars%20Helicopter.glb",
      modelCredit: "NASA/Brian E. Kumanchik",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl:
        "https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/",
      modelSizeKb: 1972,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/ingenuity-mars-helicopter/Ingenuity%20Mars%20Helicopter.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["marte"],
  },
  {
    id: "missao-galileo",
    slug: "galileo",
    type: "mission",
    namePt: "Sonda Galileo",
    nameEn: "Galileo",
    classificationLabel: "Orbitador planetário · Júpiter",
    parentId: "jupiter",
    scaleOrder: 204,
    summary:
      "Primeira espaçonave a entrar em órbita de Júpiter, operando por quase oito anos no sistema joviano e fornecendo evidências de um oceano subsuperficial em Europa.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA / JPL",
        source: SOURCES.missionGalileo,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "18 out 1989",
        source: SOURCES.missionGalileo,
      },
      {
        key: "status",
        label: "Status",
        value: "Concluída (set 2003)",
        source: SOURCES.missionGalileo,
      },
      {
        key: "target",
        label: "Alvo principal",
        value: "Júpiter e luas galileanas",
        source: SOURCES.missionGalileo,
      },
    ],
    facts: [
      {
        id: "galileo-f1",
        text: "A Galileo chegou a Júpiter em dezembro de 1995 e tornou-se a primeira espaçonave a orbitar um planeta gigante gasoso, enviando também uma sonda atmosférica para dentro das nuvens jovianas.",
        source: SOURCES.missionGalileo,
        difficulty: 1,
        topic: "marco",
      },
      {
        id: "galileo-f2",
        text: "As medições magnéticas realizadas pela Galileo durante sobrevoos de Europa forneceram fortes evidências da existência de um oceano de água salgada sob sua crosta congelada.",
        source: SOURCES.missionGalileo,
        difficulty: 2,
        topic: "descoberta",
      },
      {
        id: "galileo-f3",
        text: "Ao final da missão, em setembro de 2003, a Galileo foi direcionada intencionalmente para a atmosfera de Júpiter para evitar qualquer risco de contaminação biológica da lua Europa.",
        source: SOURCES.missionGalileo,
        difficulty: 3,
        topic: "protecao-planetaria",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/galileo/Galileo.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D da sonda Galileo",
        credit: "NASA/JPL/Solar System Simulator",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl: "https://science.nasa.gov/3d-resources/galileo/",
      },
    ],
    missionMeta: {
      agency: "NASA / JPL",
      launchDate: "18 de outubro de 1989",
      status: "Concluída (21 de setembro de 2003)",
      objective:
        "Investigar a atmosfera de Júpiter, sua magnetosfera e a geologia das quatro maiores luas jovianas (Io, Europa, Ganimedes e Calisto).",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/galileo/Galileo.glb",
      modelCredit: "NASA/JPL/Solar System Simulator",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl: "https://science.nasa.gov/3d-resources/galileo/",
      modelSizeKb: 243,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/galileo/Galileo.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["jupiter", "europa", "io", "ganimedes"],
  },
  {
    id: "missao-pioneer-10",
    slug: "pioneer-10",
    type: "mission",
    namePt: "Sonda Pioneer 10",
    nameEn: "Pioneer 10",
    classificationLabel: "Sonda de espaço profundo · Sistema Solar externo",
    parentId: "sol",
    scaleOrder: 205,
    summary:
      "Pioneira da exploração do Sistema Solar externo, foi a primeira nave a atravessar o cinturão de asteroides e a realizar um sobrevoo direto de Júpiter.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA (Ames Research Center)",
        source: SOURCES.missionPioneer10,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "2 mar 1972",
        source: SOURCES.missionPioneer10,
      },
      {
        key: "status",
        label: "Status",
        value: "Sem contato desde jan 2003",
        source: SOURCES.missionPioneer10,
      },
      {
        key: "target",
        label: "Marco principal",
        value: "Sobrevoo de Júpiter (1973)",
        source: SOURCES.missionPioneer10,
      },
    ],
    facts: [
      {
        id: "pioneer10-f1",
        text: "A Pioneer 10 foi a primeira espaçonave a atravessar o cinturão principal de asteroides e a obter imagens aproximadas de Júpiter, em dezembro de 1973.",
        source: SOURCES.missionPioneer10,
        difficulty: 1,
        topic: "marco",
      },
      {
        id: "pioneer10-f2",
        text: "O último sinal muito fraco da Pioneer 10 foi captado na Terra em janeiro de 2003, quando a sonda já se encontrava a mais de 12 bilhões de quilômetros de distância.",
        source: SOURCES.missionPioneer10,
        difficulty: 2,
        topic: "comunicacao",
      },
      {
        id: "pioneer10-f3",
        text: "A sonda carrega uma placa de alumínio anodizado com ouro contendo um diagrama simbólico da origem da nave na Terra e a posição do Sol em relação a pulsares.",
        source: SOURCES.missionPioneer10,
        difficulty: 3,
        topic: "historia",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/pioneer-10/Pioneer%2010.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D da sonda Pioneer 10 com antena parabólica de alto ganho",
        credit: "NASA/JPL/Eyes on the Solar System",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl: "https://science.nasa.gov/3d-resources/pioneer/",
      },
    ],
    missionMeta: {
      agency: "NASA",
      launchDate: "2 de março de 1972",
      status: "Encerrada (em trajetória de escape solar)",
      objective:
        "Investigar o cinturão de asteroides, o ambiente de radiação de Júpiter e o meio interplanetário no Sistema Solar externo.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/pioneer-10/Pioneer%2010.glb",
      modelCredit: "NASA/JPL/Eyes on the Solar System",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl: "https://science.nasa.gov/3d-resources/pioneer/",
      modelSizeKb: 2002,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/pioneer-10/Pioneer%2010.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["jupiter", "cinturao-de-asteroides"],
  },
  {
    id: "missao-spitzer",
    slug: "spitzer",
    type: "mission",
    namePt: "Telescópio Espacial Spitzer",
    nameEn: "Spitzer Space Telescope",
    classificationLabel: "Observatório infravermelho · Espaço",
    parentId: "sol",
    scaleOrder: 206,
    summary:
      "Último dos quatro Grandes Observatórios da NASA, o Spitzer observou o universo no infravermelho por mais de 16 anos, revelando exoplanetas, poeira estelar e galáxias distantes.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA / JPL",
        source: SOURCES.missionSpitzer,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "25 ago 2003",
        source: SOURCES.missionSpitzer,
      },
      {
        key: "status",
        label: "Status",
        value: "Desativado (jan 2020)",
        source: SOURCES.missionSpitzer,
      },
      {
        key: "wavelength",
        label: "Faixa espectral",
        value: "Infravermelho",
        source: SOURCES.missionSpitzer,
      },
    ],
    facts: [
      {
        id: "spitzer-f1",
        text: "Operando no infravermelho por mais de 16 anos, o Spitzer teve papel central na descoberta e caracterização do sistema TRAPPIST-1, com sete exoplanetas do tamanho da Terra.",
        source: SOURCES.missionSpitzer,
        difficulty: 1,
        topic: "exoplanetas",
      },
      {
        id: "spitzer-f2",
        text: "Em 2009, observações do Spitzer revelaram um enorme e tênue anel de poeira em torno de Saturno, muito além dos anéis principais visíveis.",
        source: SOURCES.missionSpitzer,
        difficulty: 2,
        topic: "descoberta",
      },
      {
        id: "spitzer-f3",
        text: "Em vez de orbitar a Terra, o Spitzer foi colocado em uma órbita heliocêntrica atrás do planeta, afastando-se do calor infravermelho terrestre para melhorar a sensibilidade dos detectores.",
        source: SOURCES.missionSpitzer,
        difficulty: 3,
        topic: "orbita",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/spitzer-space-telescope/Spitzer%20Space%20Telescope.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D do Telescópio Espacial Spitzer",
        credit: "NASA/Janice C. Lee; NASA/Robert L. Hurt",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl:
          "https://science.nasa.gov/3d-resources/spitzer-space-telescope/",
      },
    ],
    missionMeta: {
      agency: "NASA / JPL",
      launchDate: "25 de agosto de 2003",
      status: "Encerrada (30 de janeiro de 2020)",
      objective:
        "Observar o cosmos no infravermelho para estudar formação estelar, exoplanetas, discos de poeira e galáxias primitivas.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/spitzer-space-telescope/Spitzer%20Space%20Telescope.glb",
      modelCredit: "NASA/Janice C. Lee; NASA/Robert L. Hurt",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl:
        "https://science.nasa.gov/3d-resources/spitzer-space-telescope/",
      modelSizeKb: 246,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/spitzer-space-telescope/Spitzer%20Space%20Telescope.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["saturno", "via-lactea"],
  },
  {
    id: "missao-chandra",
    slug: "chandra",
    type: "mission",
    namePt: "Observatório de Raios X Chandra",
    nameEn: "Chandra X-ray Observatory",
    classificationLabel: "Observatório de raios X · Órbita terrestre",
    parentId: "terra",
    scaleOrder: 207,
    summary:
      "Observatório espacial da NASA dedicado à detecção de raios X emitidos pelas regiões mais quentes e energéticas do universo, como remanescentes de supernovas e arredores de buracos negros.",
    keyData: [
      {
        key: "agency",
        label: "Agência",
        value: "NASA (operado pelo SAO)",
        source: SOURCES.missionChandra,
      },
      {
        key: "launchDate",
        label: "Lançamento",
        value: "23 jul 1999",
        source: SOURCES.missionChandra,
      },
      {
        key: "status",
        label: "Status",
        value: "Ativo",
        source: SOURCES.missionChandra,
      },
      {
        key: "wavelength",
        label: "Faixa espectral",
        value: "Raios X",
        source: SOURCES.missionChandra,
      },
    ],
    facts: [
      {
        id: "chandra-f1",
        text: "Lançado em 23 de julho de 1999, o Chandra detecta emissões em raios X que são bloqueadas pela atmosfera da Terra, permitindo estudar regiões extremamente quentes do cosmos.",
        source: SOURCES.missionChandra,
        difficulty: 1,
        topic: "observacao",
      },
      {
        id: "chandra-f2",
        text: "Em 2021, dados do Chandra indicaram o candidato M51-ULS-1b na galáxia M51, apontado como possível primeiro sinal de um planeta fora da Via Láctea.",
        source: SOURCES.chandraM51Planet,
        difficulty: 2,
        topic: "descoberta",
      },
      {
        id: "chandra-f3",
        text: "Como raios X atravessam espelhos convencionais, o Chandra emprega quatro pares de espelhos cilíndricos aninhados nos quais os fótons incidem em ângulos rasantes para serem focalizados.",
        source: SOURCES.missionChandra,
        difficulty: 3,
        topic: "optica",
      },
    ],
    media: [
      {
        type: "image",
        url: "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/chandra-x-ray-observatory/Chandra%20X-ray%20Observatory.png?w=1024&h=576&fit=clip",
        alt: "Renderização oficial do modelo 3D do Observatório de Raios X Chandra com painéis solares abertos",
        credit: "NASA/Brian E. Kumanchik",
        license: MEDIA_LICENSES.nasaPublicDomain,
        sourceUrl:
          "https://science.nasa.gov/3d-resources/chandra-x-ray-observatory/",
      },
    ],
    missionMeta: {
      agency: "NASA",
      launchDate: "23 de julho de 1999",
      status: "Ativa",
      objective:
        "Observar emissões de raios X provenientes de supernovas, aglomerados de galáxias e matéria aquecida ao redor de buracos negros.",
      modelUrl:
        "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/chandra-x-ray-observatory/Chandra%20X-ray%20Observatory.glb",
      modelCredit: "NASA/Brian E. Kumanchik",
      modelLicense: MEDIA_LICENSES.nasaPublicDomain,
      modelPageUrl:
        "https://science.nasa.gov/3d-resources/chandra-x-ray-observatory/",
      modelSizeKb: 975,
      previewImageUrl:
        "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/3d/resources/model/chandra-x-ray-observatory/Chandra%20X-ray%20Observatory.png?w=1024&h=576&fit=clip",
    },
    relatedIds: ["m51", "m87", "terra"],
  },
] as const;
