import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CosmosLogo } from "@/components/ui/CosmosLogo";

const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Explorar 3D", href: "/explorar" },
  { label: "Hoje no Espaço", href: "/hoje" },
  { label: "Universo", href: "/universo" },
  { label: "Exoplanetas", href: "/exoplanetas" },
  { label: "Quiz 3D", href: "/quiz" },
] as const;

const RESOURCE_LINKS = [
  { label: "Orrery em Data Real", href: "/universo/orrery", external: false },
  { label: "Missões 3D NASA", href: "/universo/missoes", external: false },
  {
    label: "Vizinhança Estelar",
    href: "/universo/vizinhanca",
    external: false,
  },
  {
    label: "Galáxias & Grupo Local",
    href: "/universo/galaxias",
    external: false,
  },
  { label: "Sobre o Projeto & APIs", href: "/sobre", external: false },
  {
    label: "Portal NASA Open APIs",
    href: "https://api.nasa.gov/",
    external: true,
  },
  {
    label: "NASA Exoplanet Archive",
    href: "https://exoplanetarchive.ipac.caltech.edu/",
    external: true,
  },
  {
    label: "NOAA Space Weather",
    href: "https://www.swpc.noaa.gov/",
    external: true,
  },
] as const;

export interface FooterProps {
  customLogoSrc?: string | null;
}

export function Footer({ customLogoSrc }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-cosmos-border bg-cosmos-bg-alt/95 backdrop-blur-md">
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Coluna 1: Identidade Cosmos (fiel à referência) */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center text-cosmos-text"
              aria-label="Cosmos — Ir para o início"
            >
              <CosmosLogo size={26} customSrc={customLogoSrc} />
            </Link>
            <p className="font-display text-sm font-medium text-cosmos-sky">
              Explore. Aprenda. Descubra.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-cosmos-text-muted">
              Uma plataforma interativa em português para explorar o Sistema
              Solar, exoplanetas, constelações e missões espaciais com dados
              abertos da NASA, JPL e NOAA.
            </p>
            <p className="font-mono text-[11px] text-cosmos-text-subtle">
              Código aberto · Dados públicos científicos verificados
            </p>
          </div>

          {/* Coluna 2: Navegação */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-cosmos-text">
              Navegação
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cosmos-text-muted transition-colors hover:text-cosmos-sky"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 3: Recursos e Fontes */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-cosmos-text">
              Recursos &amp; Fontes
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 md:grid-cols-1">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.href}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-cyan"
                    >
                      {item.label} ↗
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-sky"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Barra inferior de créditos e independência */}
        <div className="mt-12 flex flex-col gap-3 border-t border-cosmos-border pt-6 text-xs leading-relaxed text-cosmos-text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Cosmos. Dados e modelos 3D: NASA Open APIs, NASA 3D
            Resources, NASA/JPL SSD, Caltech/IPAC, ESA/Hubble e NOAA SWPC.
            Texturas:{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cosmos-text-muted underline decoration-cosmos-border underline-offset-4 hover:text-cosmos-sky"
            >
              Solar System Scope (CC BY 4.0)
            </a>
            .
          </p>
          <p className="shrink-0 font-mono text-[11px] text-cosmos-text-subtle sm:text-right">
            Projeto independente · Sem afiliação com a NASA
          </p>
        </div>
      </Container>
    </footer>
  );
}
