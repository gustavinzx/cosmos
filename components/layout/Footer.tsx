import { Code2, Compass, Database, Globe } from "lucide-react";
import Link from "next/link";
import { CosmosLogo, CosmosMark } from "@/components/ui/CosmosLogo";

const NAV_LINKS = [
  { name: "Início", href: "/" },
  { name: "Explorar 3D", href: "/explorar" },
  { name: "Hoje no espaço", href: "/hoje" },
  { name: "Universo", href: "/universo" },
  { name: "Exoplanetas", href: "/exoplanetas" },
  { name: "Quiz 3D", href: "/quiz" },
] as const;

const RESOURCE_LINKS = [
  { name: "Fontes da NASA", href: "/sobre#fontes" },
  { name: "APIs Públicas", href: "https://api.nasa.gov/", external: true },
  { name: "Sobre o Projeto", href: "/sobre" },
  { name: "Orrery em Data Real", href: "/universo/orrery" },
  { name: "Missões 3D", href: "/universo/missoes" },
  {
    name: "Repositório GitHub",
    href: "https://github.com/gustavinzx/cosmos",
    external: true,
  },
] as const;

export interface FooterProps {
  customLogoSrc?: string | null;
}

export function Footer({ customLogoSrc }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-cosmos-border/75 bg-cosmos-bg/95 backdrop-blur-md">
      <div className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Coluna 1: Marca e propósito (igual à Tela 11 da referência) */}
          <div className="space-y-4 md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center text-cosmos-text"
            >
              <CosmosLogo size={32} customSrc={customLogoSrc} />
            </Link>

            <p className="font-display text-sm font-medium text-cosmos-text">
              Explore. Aprenda. Descubra.
            </p>

            <p className="max-w-md text-sm leading-relaxed text-cosmos-text-muted">
              Uma plataforma interativa para explorar o universo e aprender
              sobre o espaço com visualizações 3D em tempo real e dados abertos.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://github.com/gustavinzx/cosmos"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Código-fonte do Cosmos no GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/explorar"
                aria-label="Abrir Explorar 3D"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/universo"
                aria-label="Abrir Enciclopédia do Universo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Coluna 2: Navegação */}
          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-semibold text-cosmos-text">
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

          {/* Coluna 3: Recursos */}
          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-semibold text-cosmos-text">
              Recursos
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.name}>
                  {"external" in link && link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Barra inferior idêntica à Tela 11 da referência */}
        <div className="mt-12 flex flex-col gap-4 border-t border-cosmos-border/70 pt-6 text-xs text-cosmos-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Cosmos. Todos os direitos reservados · Projeto educativo
            independente, sem afiliação institucional com a NASA. Texturas:{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-cosmos-border-strong underline-offset-4 hover:text-cosmos-accent"
            >
              Solar System Scope (CC BY 4.0)
            </a>
            .
          </p>

          <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-cosmos-border bg-cosmos-surface/80 px-3.5 py-1.5 sm:self-auto">
            <CosmosMark size={18} />
            <Database
              className="h-3.5 w-3.5 text-cosmos-accent"
              aria-hidden="true"
            />
            <span className="font-medium text-cosmos-text">
              Dados públicos: NASA · JPL · NOAA · Space Devs · ISS Live
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
