import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Ruler,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { GlossaryText } from "@/components/universe/GlossaryText";
import {
  CONTENT_CLASS_LABELS,
  ENCYCLOPEDIA_CATEGORY_LABELS,
  ENCYCLOPEDIA_ENTRIES,
  getEncyclopediaEntryBySlug,
  getRelatedEncyclopediaEntries,
} from "@/lib/encyclopedia";
import { findGlossaryTermsForEntry } from "@/lib/encyclopedia/glossary";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://cosmos-observatory.vercel.app";

export function generateStaticParams() {
  return ENCYCLOPEDIA_ENTRIES.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEncyclopediaEntryBySlug(slug);

  if (!entry) {
    return {
      title: "Verbete não encontrado",
    };
  }

  const canonical = `${SITE_URL}/universo/enciclopedia/${entry.slug}`;
  const ogImage = `${SITE_URL}/api/og/verbete/${entry.slug}`;

  return {
    title: `${entry.titlePt} — Enciclopédia Espacial`,
    description: entry.summaryPt,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title: entry.titlePt,
      description: entry.summaryPt,
      url: canonical,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${entry.titlePt} — Cosmos`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.titlePt,
      description: entry.summaryPt,
      images: [ogImage],
    },
  };
}

export default async function EncyclopediaEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEncyclopediaEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  const related = getRelatedEncyclopediaEntries(entry, 6);
  const glossaryTerms = findGlossaryTermsForEntry(entry.summaryPt, 3);
  const categoryLabel = ENCYCLOPEDIA_CATEGORY_LABELS[entry.category];
  const contentClassLabel = CONTENT_CLASS_LABELS[entry.contentClass];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${SITE_URL}/universo/enciclopedia/${entry.slug}#term`,
        name: entry.titlePt,
        description: entry.summaryPt,
        termCode: entry.id,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          name: "Enciclopédia Espacial Cosmos",
          url: `${SITE_URL}/universo`,
        },
        sameAs: entry.source.url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Universo",
            item: `${SITE_URL}/universo`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel,
            item:
              entry.category === "brasil-no-espaco"
                ? `${SITE_URL}/brasil-no-espaco`
                : `${SITE_URL}/universo`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: entry.titlePt,
            item: `${SITE_URL}/universo/enciclopedia/${entry.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="flex flex-1 flex-col pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Container as="article" className="space-y-8 py-8 sm:py-12">
        {/* Navegação de retorno / breadcrumb */}
        <nav
          aria-label="Caminho do verbete"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-cosmos-text-muted"
        >
          <Link
            href="/universo"
            className="inline-flex items-center gap-1 transition-colors hover:text-cosmos-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Universo</span>
          </Link>
          <span aria-hidden="true">/</span>
          {entry.category === "brasil-no-espaco" ? (
            <Link
              href="/brasil-no-espaco"
              className="transition-colors hover:text-cosmos-gold"
            >
              {categoryLabel}
            </Link>
          ) : (
            <span>{categoryLabel}</span>
          )}
          <span aria-hidden="true">/</span>
          <span className="truncate text-cosmos-text">{entry.titlePt}</span>
        </nav>

        {/* Cartão principal do verbete */}
        <section className="cosmos-toon-panel space-y-6 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="cosmos-chip-info">{categoryLabel}</span>
            <span className="cosmos-chip-reward">{contentClassLabel}</span>
            <span className="font-mono text-[11px] text-cosmos-text-muted">
              ID · {entry.id}
            </span>
          </div>

          <header className="space-y-2 border-b-2 border-cosmos-ink pb-5">
            <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-[-0.025em] text-cosmos-text sm:text-5xl">
              {entry.titlePt}
            </h1>
            <p className="font-mono text-sm font-bold text-cosmos-gold sm:text-base">
              {entry.subtitle}
            </p>
          </header>

          {/* Resumo com glossário contextual interativo */}
          <div className="max-w-reading space-y-2">
            <GlossaryText
              text={entry.summaryPt}
              className="text-base text-cosmos-text sm:text-lg"
            />
            <p className="font-mono text-[11px] text-cosmos-text-muted">
              Termos sublinhados em dourado abrem definição rápida por clique ou
              teclado.
            </p>
          </div>

          {/* Telemetria e verificação da fonte */}
          <dl className="grid gap-4 border-t-2 border-cosmos-ink pt-5 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
              <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
                Métrica-chave
              </dt>
              <dd className="mt-1 font-display text-lg font-bold text-cosmos-cold">
                {entry.keyMetric}
              </dd>
            </div>
            <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
              <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
                Fonte primária
              </dt>
              <dd className="mt-1">
                <a
                  href={entry.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-cosmos-text underline decoration-cosmos-gold underline-offset-4 hover:text-cosmos-gold"
                >
                  <span>{entry.source.name}</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </dd>
            </div>
            <div className="rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4">
              <dt className="font-mono text-[11px] font-bold uppercase text-cosmos-text-muted">
                Última conferência
              </dt>
              <dd className="mt-1 font-mono text-base font-bold text-cosmos-text">
                {entry.accessedAt}
              </dd>
            </div>
          </dl>

          {/* Ações contextuais */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {entry.href && (
              <Link
                href={entry.href}
                className="cosmos-btn-primary inline-flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <span>Abrir ficha 3D completa</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/universo/comparador"
              className="cosmos-btn-secondary inline-flex items-center gap-1.5 text-xs sm:text-sm"
            >
              <Ruler className="h-4 w-4" aria-hidden="true" />
              <span>Comparador de Tamanhos</span>
            </Link>
            {entry.category === "brasil-no-espaco" && (
              <Link
                href="/brasil-no-espaco"
                className="cosmos-btn-secondary inline-flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <span>Ver Hub Brasil no Espaço</span>
              </Link>
            )}
          </div>
        </section>

        {/* Glossário técnico deste verbete */}
        <section
          aria-labelledby="glossario-verbete-titulo"
          className="cosmos-toon-panel space-y-4 p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 border-b-2 border-cosmos-ink pb-3">
            <BookOpen className="h-5 w-5 text-cosmos-gold" aria-hidden="true" />
            <h2
              id="glossario-verbete-titulo"
              className="font-display text-xl font-bold text-cosmos-text"
            >
              Glossário técnico relacionado
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {glossaryTerms.map((term) => (
              <div
                key={term.id}
                className="flex flex-col justify-between rounded-xl border-2 border-cosmos-ink bg-cosmos-bg/85 p-4"
              >
                <div>
                  <h3 className="font-display text-base font-bold text-cosmos-gold">
                    {term.termPt}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                    {term.shortDefinitionPt}
                  </p>
                  {term.unitOrNote && (
                    <p className="mt-2 font-mono text-[11px] text-cosmos-cold">
                      {term.unitOrNote}
                    </p>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cosmos-line pt-2">
                  {term.relatedSlug ? (
                    <Link
                      href={`/universo/enciclopedia/${term.relatedSlug}`}
                      className="font-mono text-[11px] font-bold text-cosmos-gold hover:underline"
                    >
                      Ver verbete →
                    </Link>
                  ) : (
                    <span className="font-mono text-[10px] text-cosmos-text-muted">
                      Definição base
                    </span>
                  )}
                  <a
                    href={term.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-cosmos-cold hover:underline"
                  >
                    <span>Fonte</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Verbetes relacionados */}
        {related.length > 0 && (
          <section
            aria-labelledby="verbetes-relacionados-titulo"
            className="space-y-4"
          >
            <h2
              id="verbetes-relacionados-titulo"
              className="font-display text-2xl font-bold text-cosmos-text"
            >
              Mais em {categoryLabel}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/universo/enciclopedia/${item.slug}`}
                  className="cosmos-toon-panel flex flex-col justify-between p-4 transition-transform hover:-translate-y-0.5"
                >
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                      {CONTENT_CLASS_LABELS[item.contentClass]}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-cosmos-text">
                      {item.titlePt}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-cosmos-text-muted">
                      {item.summaryPt}
                    </p>
                  </div>
                  <span className="mt-3 font-mono text-[11px] font-bold text-cosmos-gold">
                    Ler verbete →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
