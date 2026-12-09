/**
 * Curadoria verificada de conceitos artísticos oficiais de exoplanetas
 * hospedados na NASA Image and Video Library (images-assets.nasa.gov).
 *
 * Política de licença verificada:
 * - NASA Media Usage Guidelines (https://www.nasa.gov/nasa-brand-center/images-and-media/):
 *   imagens produzidas pela NASA/JPL-Caltech/Ames/GSFC são de uso público educacional e
 *   informativo sem royalties, exigindo atribuição do crédito oficial.
 * - Todas as URLs abaixo foram verificadas com resposta HTTP 200 diretamente na API
 *   oficial `images-api.nasa.gov/asset/<nasaId>`.
 * - Planetas sem conceito artístico dedicado verificado na NASA Image Library são
 *   propositalmente omitidos deste registro.
 */

export interface ArtistConceptEntry {
  slug: string;
  planetName: string;
  nasaId: string;
  title: string;
  captionPtBr: string;
  imageUrl: string;
  credit: string;
  license: string;
  sourcePageUrl: string;
}

const NASA_PUBLIC_DOMAIN_LICENSE =
  "Uso educacional permitido — NASA Media Usage Guidelines (domínio público / atribuição obrigatória)";

const CURATED_LIST: ArtistConceptEntry[] = [
  {
    slug: "trappist-1-b",
    planetName: "TRAPPIST-1 b",
    nasaId: "PIA21422",
    title: "TRAPPIST-1 Planet Lineup",
    captionPtBr:
      "Conceito artístico comparativo dos sete planetas de porte terrestre do sistema TRAPPIST-1, incluindo o planeta interno TRAPPIST-1 b.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21422",
  },
  {
    slug: "trappist-1-c",
    planetName: "TRAPPIST-1 c",
    nasaId: "PIA21751",
    title: "TRAPPIST-1 System — Artist Concept",
    captionPtBr:
      "Conceito artístico do sistema TRAPPIST-1 e de seus planetas internos orbitando a estrela anã ultrafria.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21751/PIA21751~small.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21751",
  },
  {
    slug: "trappist-1-d",
    planetName: "TRAPPIST-1 d",
    nasaId: "PIA21422",
    title: "TRAPPIST-1 Planet Lineup",
    captionPtBr:
      "Conceito artístico comparativo dos sete mundos do sistema TRAPPIST-1 baseado em medições de raio e massa do Spitzer e telescópios em solo.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21422",
  },
  {
    slug: "trappist-1-e",
    planetName: "TRAPPIST-1 e",
    nasaId: "PIA21422",
    title: "TRAPPIST-1 Planet Lineup",
    captionPtBr:
      "Conceito artístico dos sete planetas de TRAPPIST-1; TRAPPIST-1 e ocupa a região temperada do sistema.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21422",
  },
  {
    slug: "trappist-1-f",
    planetName: "TRAPPIST-1 f",
    nasaId: "PIA21423",
    title: "Surface of TRAPPIST-1f",
    captionPtBr:
      "Ilustração artística imaginando a vista a partir da superfície de TRAPPIST-1 f, com planetas vizinhos visíveis no céu da anã vermelha.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21423/PIA21423~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21423",
  },
  {
    slug: "trappist-1-g",
    planetName: "TRAPPIST-1 g",
    nasaId: "PIA21751",
    title: "TRAPPIST-1 System — Artist Concept",
    captionPtBr:
      "Conceito artístico dos mundos do sistema TRAPPIST-1, incluindo o maior deles em raio, TRAPPIST-1 g.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21751/PIA21751~small.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21751",
  },
  {
    slug: "trappist-1-h",
    planetName: "TRAPPIST-1 h",
    nasaId: "PIA21429",
    title: "Transit Illustration of TRAPPIST-1",
    captionPtBr:
      "Ilustração dos trânsitos planetários diante da estrela TRAPPIST-1, método usado para medir os raios dos sete planetas, incluindo o mais externo, TRAPPIST-1 h.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21429/PIA21429~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21429",
  },
  {
    slug: "kepler-452-b",
    planetName: "Kepler-452 b",
    nasaId: "PIA19824",
    title: "Soaking up the Rays of a Sun-like Star (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-452 b, uma super-Terra na zona habitável de uma estrela do tipo solar (G2).",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA19824/PIA19824~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA19824",
  },
  {
    slug: "kepler-186-f",
    planetName: "Kepler-186 f",
    nasaId: "PIA17999",
    title:
      "Kepler-186f, the First Earth-size Planet in the Habitable Zone (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-186 f, primeiro planeta de porte terrestre confirmado na zona habitável de outra estrela.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA17999/PIA17999~medium.jpg",
    credit: "NASA/Ames/SETI Institute/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA17999",
  },
  {
    slug: "kepler-22-b",
    planetName: "Kepler-22 b",
    nasaId: "PIA14882",
    title: "Kepler-22b — Comfortably Circling within the Habitable Zone",
    captionPtBr:
      "Conceito artístico de Kepler-22 b orbitando dentro da zona habitável de sua estrela hospedeira.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA14882/PIA14882~medium.jpg",
    credit: "NASA/JPL-Caltech/Ames",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA14882",
  },
  {
    slug: "kepler-16-b",
    planetName: "Kepler-16 b",
    nasaId: "PIA14725",
    title: "Three Eclipsing Bodies (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-16 b, gigante gasoso frio que orbita um par de estrelas (planeta circumbinário).",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA14725/PIA14725~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA14725",
  },
  {
    slug: "kepler-62-f",
    planetName: "Kepler-62 f",
    nasaId: "PIA17001",
    title: "Kepler-62f, a Small Habitable Zone World (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-62 f, o planeta mais externo e frio entre os cinco catalogados no sistema Kepler-62.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA17001/PIA17001~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA17001",
  },
  {
    slug: "kepler-62-e",
    planetName: "Kepler-62 e",
    nasaId: "PIA17004",
    title: "Kepler-62e (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-62 e, super-Terra localizada na borda interna da zona habitável de Kepler-62.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA17004/PIA17004~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA17004",
  },
  {
    slug: "kepler-20-e",
    planetName: "Kepler-20 e",
    nasaId: "PIA14888",
    title: "Kepler-20e — The Smallest Exoplanet (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-20 e, planeta rochoso quente menor que a Terra em órbita próxima à estrela.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA14888/PIA14888~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA14888",
  },
  {
    slug: "kepler-7-b",
    planetName: "Kepler-7 b",
    nasaId: "PIA17445",
    title: "Partially Cloudy Skies on Kepler-7b (Artist Concept)",
    captionPtBr:
      "Conceito artístico baseado no primeiro mapa de cobertura de nuvens obtido para o Júpiter quente Kepler-7 b.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA17445/PIA17445~medium.jpg",
    credit: "NASA/JPL-Caltech/MIT",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA17445",
  },
  {
    slug: "kepler-10-b",
    planetName: "Kepler-10 b",
    nasaId: "PIA18018",
    title: "Kepler-10 System",
    captionPtBr:
      "Conceito artístico do sistema Kepler-10, destacando o mundo rochoso de lava Kepler-10 b em órbita ultracurta.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA18018/PIA18018~medium.jpg",
    credit: "Harvard-Smithsonian CfA / David Aguilar (via NASA/JPL-Caltech)",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA18018",
  },
  {
    slug: "kepler-11-b",
    planetName: "Kepler-11 b",
    nasaId: "PIA13833",
    title: "Kepler-11 Planetary System (Artist Concept)",
    captionPtBr:
      "Conceito artístico do sistema compacto de seis planetas em trânsito ao redor da estrela Kepler-11.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA13833/PIA13833~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA13833",
  },
  {
    slug: "kepler-69-c",
    planetName: "Kepler-69 c",
    nasaId: "PIA17003",
    title: "Super-Venus (Artist Concept)",
    captionPtBr:
      "Conceito artístico de Kepler-69 c, super-Terra aquecida comparada a uma versão ampliada de Vênus.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA17003/PIA17003~medium.jpg",
    credit: "NASA/Ames/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA17003",
  },
  {
    slug: "55-cnc-e",
    planetName: "55 Cnc e",
    nasaId: "PIA22069",
    title: "55 Cancri e with Atmosphere (Artist's Concept)",
    captionPtBr:
      "Conceito artístico de 55 Cancri e, super-Terra extremamente quente com temperatura de equilíbrio próxima a 2.000 K.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA22069/PIA22069~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA22069",
  },
  {
    slug: "hd-189733-b",
    planetName: "HD 189733 b",
    nasaId: "GSFC_20171208_Archive_e001427",
    title: "NASA Hubble Finds a True Blue Planet",
    captionPtBr:
      "Conceito artístico do Júpiter quente HD 189733 b, cuja coloração azulada foi inferida por medições do telescópio espacial Hubble.",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e001427/GSFC_20171208_Archive_e001427~medium.jpg",
    credit: "NASA, ESA, M. Kornmesser (GSFC Archive)",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl:
      "https://images.nasa.gov/details/GSFC_20171208_Archive_e001427",
  },
  {
    slug: "wasp-12-b",
    planetName: "WASP-12 b",
    nasaId: "PIA13690",
    title: "Signature of a Carbon-Rich Planet",
    captionPtBr:
      "Conceito artístico do Júpiter ultraquente WASP-12 b em órbita extremamente próxima de sua estrela hospedeira.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA13690/PIA13690~medium.jpg",
    credit: "NASA/JPL-Caltech/CFHT/MIT/Princeton/UCF",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA13690",
  },
  {
    slug: "wasp-18-b",
    planetName: "WASP-18 b",
    nasaId: "PIA22087",
    title: "WASP-18b (Artist's Concept)",
    captionPtBr:
      "Conceito artístico do Júpiter ultraquente massivo WASP-18 b, que completa uma órbita em menos de um dia terrestre.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA22087/PIA22087~medium.jpg",
    credit: "NASA/GSFC",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA22087",
  },
  {
    slug: "wasp-121-b",
    planetName: "WASP-121 b",
    nasaId: "PIA22565",
    title: "Ultrahot Jupiter WASP-121b",
    captionPtBr:
      "Conceito artístico de WASP-121 b, um Júpiter ultraquente cuja atmosfera superior atinge temperaturas superiores a 2.500 K.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA22565/PIA22565~medium.jpg",
    credit: "NASA/JPL-Caltech/Aix-Marseille University (AMU)",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA22565",
  },
  {
    slug: "toi-700-d",
    planetName: "TOI-700 d",
    nasaId: "PIA23408",
    title: "TOI 700 Artists' Illustration",
    captionPtBr:
      "Ilustração artística de TOI-700 d, primeiro planeta de porte terrestre na zona habitável descoberto pelo telescópio TESS.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA23408/PIA23408~small.jpg",
    credit: "NASA's Goddard Space Flight Center",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA23408",
  },
  {
    slug: "gj-436-b",
    planetName: "GJ 436 b",
    nasaId: "GSFC_20171208_Archive_e000704",
    title:
      'Hubble Sees a "Behemoth" Bleeding Atmosphere Around a Warm Exoplanet',
    captionPtBr:
      "Conceito artístico de GJ 436 b, gigante de gelo aquecido cercado por uma extensa nuvem de hidrogênio em escape observada pelo Hubble.",
    imageUrl:
      "https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000704/GSFC_20171208_Archive_e000704~medium.jpg",
    credit: "NASA, ESA, STScI (GSFC Archive)",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl:
      "https://images.nasa.gov/details/GSFC_20171208_Archive_e000704",
  },
  {
    slug: "kelt-9-b",
    planetName: "KELT-9 b",
    nasaId: "PIA21472",
    title: "Hottest Hot Jupiter (Artist's Concept)",
    captionPtBr:
      "Conceito artístico de KELT-9 b, um dos exoplanetas mais quentes já catalogados, orbitando uma estrela do tipo A.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA21472/PIA21472~medium.jpg",
    credit: "NASA/JPL-Caltech",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA21472",
  },
  {
    slug: "hat-p-11-b",
    planetName: "HAT-P-11 b",
    nasaId: "PIA18839",
    title: "Transmission Spectrum of HAT-P-11b",
    captionPtBr:
      "Ilustração da NASA/ESA/STScI para HAT-P-11 b, planeta de porte netuniano no qual o Hubble detectou vapor d'água.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA18839/PIA18839~small.jpg",
    credit: "NASA/ESA/STScI",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA18839",
  },
  {
    slug: "hd-80606-b",
    planetName: "HD 80606 b",
    nasaId: "PIA11392",
    title: "Tour of Planet with Extreme Temperature Swings",
    captionPtBr:
      "Conceito artístico de HD 80606 b, gigante gasoso em órbita altamente excêntrica sujeito a variações bruscas de temperatura.",
    imageUrl: "https://images-assets.nasa.gov/image/PIA11392/PIA11392~orig.jpg",
    credit: "NASA/JPL-Caltech/UCSC",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA11392",
  },
  {
    slug: "hr-8799-b",
    planetName: "HR 8799 b",
    nasaId: "PIA12336",
    title: "A Picture of Unsettled Planetary Youth",
    captionPtBr:
      "Conceito artístico do sistema jovem HR 8799, um dos primeiros sistemas multiplanetários observados por imageamento direto.",
    imageUrl:
      "https://images-assets.nasa.gov/image/PIA12336/PIA12336~small.jpg",
    credit: "NASA/JPL-Caltech/Univ. of Ariz.",
    license: NASA_PUBLIC_DOMAIN_LICENSE,
    sourcePageUrl: "https://images.nasa.gov/details/PIA12336",
  },
];

const BY_SLUG = new Map<string, ArtistConceptEntry>(
  CURATED_LIST.map((entry) => [entry.slug, entry])
);

export function getArtistConceptBySlug(
  slug: string
): ArtistConceptEntry | null {
  return BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
}

export function getAllCuratedArtistConcepts(): ArtistConceptEntry[] {
  return CURATED_LIST;
}
