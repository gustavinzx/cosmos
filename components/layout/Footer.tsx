import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CosmosLogo } from "@/components/ui/CosmosLogo";

const NAV_LINKS = [
  { name: "Início", href: "/" },
  { name: "Sistema Solar", href: "/explorar" },
  { name: "Hoje", href: "/hoje" },
  { name: "Universo", href: "/universo" },
  { name: "Quiz", href: "/quiz" },
  { name: "Sobre", href: "/sobre" },
] as const;

const UNIVERSE_LINKS = [
  { name: "Exoplanetas", href: "/exoplanetas" },
  { name: "Orrery em Data Real", href: "/universo/orrery" },
  { name: "Missões 3D NASA", href: "/universo/missoes" },
  { name: "Vizinhança Estelar", href: "/universo/vizinhanca" },
  { name: "Galáxias e Grupo Local", href: "/universo/galaxias" },
] as const;

const EXTERNAL_SOURCES = [
  { name: "NASA Open APIs", href: "https://api.nasa.gov/" },
  {
    name: "NASA Exoplanet Archive",
    href: "https://exoplanetarchive.ipac.caltech.edu/",
  },
  { name: "NASA/JPL SSD", href: "https://ssd.jpl.nasa.gov/" },
  { name: "NOAA Space Weather", href: "https://www.swpc.noaa.gov/" },
] as const;

export interface FooterProps {
  customLogoSrc?: string | null;
}

export function Footer({ customLogoSrc }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-cosmos-border bg-cosmos-surface">
      <div className="mx-auto max-w-content px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Coluna da marca */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center text-cosmos-text"
            >
              <CosmosLogo size={24} customSrc={customLogoSrc} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-cosmos-text-muted">
              Plataforma educativa em português para explorar o Sistema Solar,
              exoplanetas confirmados, galáxias e missões espaciais com dados
              abertos e verificáveis.
            </p>
            <p className="font-mono text-xs text-cosmos-text-muted">
              Projeto independente · Sem afiliação com a NASA
            </p>
          </div>

          {/* Navegação principal */}
          <div className="md:col-span-2">
            <h2 className="font-sans text-xs font-semibold text-cosmos-text">
              Navegação
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Seções de Universo */}
          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-semibold text-cosmos-text">
              Universo
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {UNIVERSE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Fontes científicas */}
          <div className="md:col-span-2">
            <h2 className="font-sans text-xs font-semibold text-cosmos-text">
              Fontes abertas
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {EXTERNAL_SOURCES.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
                  >
                    <span>{source.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cosmos-border pt-6 text-xs leading-relaxed text-cosmos-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Cosmos. Dados e modelos 3D: NASA Open APIs, NASA 3D
            Resources, NASA/JPL SSD, Caltech/IPAC, ESA/Hubble e NOAA SWPC.
            Texturas:{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-cosmos-border-strong underline-offset-4 transition-colors hover:text-cosmos-accent"
            >
              Solar System Scope (CC BY 4.0)
            </a>
            .
          </p>
          <Link
            href="/sobre"
            className="shrink-0 font-mono text-xs text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-4 transition-colors hover:text-cosmos-accent"
          >
            Licenças e metodologia
          </Link>
        </div>
      </div>
    </footer>
  );
}
