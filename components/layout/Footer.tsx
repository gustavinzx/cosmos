import { Code2, Compass, Database, Globe } from "lucide-react";
import Link from "next/link";
import { CosmosLogo, CosmosMark } from "@/components/ui/CosmosLogo";
import { ENCYCLOPEDIA_ENTRIES } from "@/lib/encyclopedia";

const NAV_LINKS = [
  { name: "Nave 3D", href: "/" },
  { name: "Explorar 3D", href: "/explorar" },
  { name: "Hoje no espaço", href: "/hoje" },
  { name: "Universo", href: "/universo" },
  { name: "Exoplanetas", href: "/exoplanetas" },
  { name: "Quiz 3D", href: "/quiz" },
] as const;

const RESOURCE_LINKS = [
  { name: "Expedições Reais", href: "/expedicoes" },
  { name: "Construa seu Foguete", href: "/foguete" },
  { name: "Zoom Hubble & Webb", href: "/universo/zoom" },
  { name: "Calendário do Céu", href: "/universo/calendario" },
  { name: "Meu Céu Agora", href: "/meu-ceu" },
  { name: "Comparador de Tamanhos", href: "/universo/comparador" },
  { name: "Brasil no Espaço", href: "/brasil-no-espaco" },
  { name: "Fontes da NASA", href: "/sobre#fontes" },
  { name: "Sobre o Projeto", href: "/sobre" },
  { name: "Privacidade (rascunho)", href: "/privacidade" },
  { name: "Termos de Uso (rascunho)", href: "/termos" },
  { name: "Para Responsáveis", href: "/responsaveis" },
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
    <footer className="relative z-10 mt-auto border-t-[3px] border-cosmos-ink bg-cosmos-surface/95 shadow-[0_-4px_0_var(--cosmos-ink)]">
      <div className="mx-auto max-w-content px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center text-cosmos-text"
            >
              <CosmosLogo size={36} customSrc={customLogoSrc} showSubtitle />
            </Link>

            <p className="font-display text-base font-bold text-cosmos-gold">
              Computador de bordo Cosmos · Telemetria orbital e acervo público.
            </p>

            <p className="max-w-md text-sm leading-relaxed text-cosmos-text-muted">
              Observatório 3D com 17 modelos oficiais da NASA,{" "}
              {ENCYCLOPEDIA_ENTRIES.length} verbetes verificados e dados
              públicos ao vivo. Gravidade opcional.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://github.com/gustavinzx/cosmos"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Código-fonte do Cosmos no GitHub"
                className="cosmos-toon-btn inline-flex h-10 w-10 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/explorar"
                aria-label="Abrir Explorar 3D"
                className="cosmos-toon-btn inline-flex h-10 w-10 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-cold hover:text-cosmos-ink"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/universo"
                aria-label="Abrir Enciclopédia do Universo"
                className="cosmos-toon-btn inline-flex h-10 w-10 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-ignition hover:text-cosmos-ink"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-base font-bold text-cosmos-text">
              Navegação
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-semibold">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cosmos-text-muted transition-colors hover:text-cosmos-gold"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-base font-bold text-cosmos-text">
              Recursos
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-semibold">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.name}>
                  {"external" in link && link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-gold"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-cosmos-text-muted transition-colors hover:text-cosmos-gold"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t-2 border-cosmos-ink pt-6 text-xs text-cosmos-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Cosmos · Projeto educativo independente, sem afiliação
            institucional com a NASA. Texturas:{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cosmos-text underline decoration-cosmos-gold underline-offset-4 hover:text-cosmos-gold"
            >
              Solar System Scope (CC BY 4.0)
            </a>
            .
          </p>

          <div className="cosmos-toon-chip inline-flex items-center gap-2.5 self-start bg-cosmos-cream px-3.5 py-1.5 text-cosmos-ink sm:self-auto">
            <CosmosMark size={18} />
            <Database
              className="h-3.5 w-3.5 text-cosmos-ink"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-bold">
              Dados públicos: NASA · JPL · NOAA · Space Devs · ISS
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
