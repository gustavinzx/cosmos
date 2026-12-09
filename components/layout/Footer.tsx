import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CosmosLogo } from "@/components/ui/CosmosLogo";

const DATA_SOURCES = [
  {
    code: "APOD",
    name: "Astronomy Picture of the Day",
    href: "https://apod.nasa.gov/",
  },
  {
    code: "NeoWs",
    name: "Near Earth Object Web Service",
    href: "https://cneos.jpl.nasa.gov/",
  },
  {
    code: "DONKI",
    name: "Space Weather Database",
    href: "https://kauai.ccmc.gsfc.nasa.gov/DONKI/",
  },
  {
    code: "NOAA",
    name: "NOAA Space Weather Prediction Center (GOES)",
    href: "https://www.swpc.noaa.gov/",
  },
  {
    code: "TAP",
    name: "NASA Exoplanet Archive (Caltech/IPAC)",
    href: "https://exoplanetarchive.ipac.caltech.edu/",
  },
  {
    code: "IMG",
    name: "NASA Image and Video Library",
    href: "https://images.nasa.gov/",
  },
  {
    code: "API",
    name: "NASA Open APIs Portal",
    href: "https://api.nasa.gov/",
  },
] as const;

const INTERNAL_LINKS = [
  { label: "Início (Camadas da Terra)", href: "/" },
  { label: "Explorar 3D", href: "/explorar" },
  { label: "Hoje no espaço", href: "/hoje" },
  { label: "Universo", href: "/universo" },
  { label: "Orrery em data real", href: "/universo/orrery" },
  { label: "Missões em 3D", href: "/universo/missoes" },
  { label: "Exoplanetas", href: "/exoplanetas" },
  { label: "Quiz 3D", href: "/quiz" },
  { label: "Sobre e fontes", href: "/sobre" },
] as const;

export interface FooterProps {
  customLogoSrc?: string | null;
}

export function Footer({ customLogoSrc }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-cosmos-border bg-cosmos-bg">
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Coluna 1: Identidade */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center text-cosmos-text"
              aria-label="Cosmos — Ir para o início"
            >
              <CosmosLogo size={22} customSrc={customLogoSrc} />
            </Link>
            <p className="mt-4 max-w-sm font-serif text-base leading-relaxed italic text-cosmos-text-muted">
              Plataforma educativa em português do Brasil para explorar o
              universo com dados públicos da NASA e explicações acessíveis sobre
              cada medição científica.
            </p>
          </div>

          {/* Coluna 2: Seções */}
          <div className="md:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-cosmos-text-subtle">
              Navegação
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 font-mono text-xs">
              {INTERNAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cosmos-text-muted transition-colors hover:text-cosmos-text"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 3: Fontes de dados */}
          <div className="md:col-span-4">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-cosmos-text-subtle">
              Fontes de dados
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {DATA_SOURCES.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-baseline gap-2.5 text-cosmos-text-muted transition-colors hover:text-cosmos-text"
                  >
                    <span className="w-11 shrink-0 font-mono text-[11px] text-cosmos-text-subtle group-hover:text-cosmos-accent">
                      {source.code}
                    </span>
                    <span>{source.name}</span>
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Créditos e isenção */}
        <div className="mt-12 flex flex-col gap-2 border-t border-cosmos-border pt-6 text-xs leading-relaxed text-cosmos-text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            Dados, imagens e modelos 3D: APIs públicas da NASA, NASA Image and
            Video Library, NASA 3D Resources, NASA/JPL SSD, NASA Exoplanet
            Archive (Caltech/IPAC), ESA/Hubble e{" "}
            <a
              href="https://www.swpc.noaa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-text"
            >
              NOAA SWPC
            </a>{" "}
            (domínio público, Governo dos EUA). Texturas planetárias:{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-text"
            >
              Solar System Scope
            </a>{" "}
            (CC BY 4.0).{" "}
            <Link
              href="/sobre"
              className="underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-text"
            >
              Ver todas as fontes e licenças
            </Link>
            .
          </p>
          <p className="sm:text-right">
            Projeto educativo independente — não afiliado, patrocinado ou
            endossado pela NASA.
          </p>
        </div>
      </Container>
    </footer>
  );
}
