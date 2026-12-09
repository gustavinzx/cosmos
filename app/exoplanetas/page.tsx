import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ExoplanetsCatalog,
  type ExoplanetFilterState,
} from "@/components/exoplanets/ExoplanetsCatalog";
import { Container, Skeleton } from "@/components/ui";
import {
  filterAndPaginateExoplanets,
  getExoplanetsCatalog,
} from "@/lib/nasa/services";
import type {
  Exoplanet,
  ExoplanetSizeCategory,
  ExoplanetSortKey,
  ExoplanetTemperatureBand,
} from "@/types/nasa";

export const metadata: Metadata = {
  title: "Exoplanetas",
  description:
    "Catálogo pesquisável de exoplanetas confirmados da NASA com filtros por tamanho, temperatura, distância e visualizações procedurais em 3D.",
};

const VALID_SIZES = new Set<ExoplanetSizeCategory>([
  "terrestre",
  "super-terra",
  "netuniano",
  "gigante-gasoso",
]);
const VALID_TEMPS = new Set<ExoplanetTemperatureBand>([
  "frio",
  "temperado",
  "quente",
]);
const VALID_SORTS = new Set<ExoplanetSortKey>([
  "year",
  "name",
  "radius",
  "temp",
  "distance",
]);

interface PageSearchParams {
  q?: string | string[];
  size?: string | string[];
  temp?: string | string[];
  maxDist?: string | string[];
  year?: string | string[];
  sort?: string | string[];
  dir?: string | string[];
  page?: string | string[];
}

function readSingle(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

function CatalogSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton
        variant="block"
        className="h-28 w-full"
        label="Carregando catálogo de exoplanetas..."
      />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

async function ExoplanetsCatalogServer({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<PageSearchParams>;
}) {
  const sp = await searchParamsPromise;

  const q = readSingle(sp.q);
  const rawSize = readSingle(sp.size);
  const size = VALID_SIZES.has(rawSize as ExoplanetSizeCategory)
    ? (rawSize as ExoplanetSizeCategory)
    : "";

  const rawTemp = readSingle(sp.temp);
  const temp = VALID_TEMPS.has(rawTemp as ExoplanetTemperatureBand)
    ? (rawTemp as ExoplanetTemperatureBand)
    : "";

  const maxDist = readSingle(sp.maxDist);
  const year = readSingle(sp.year);

  const rawSort = readSingle(sp.sort);
  const sort: ExoplanetSortKey = VALID_SORTS.has(rawSort as ExoplanetSortKey)
    ? (rawSort as ExoplanetSortKey)
    : "year";

  const rawDir = readSingle(sp.dir);
  const dir: "asc" | "desc" =
    rawDir === "asc" || rawDir === "desc" ? rawDir : "desc";

  const parsedPage = Number.parseInt(readSingle(sp.page), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let catalog: Exoplanet[] | null = null;
  let errorMessage: string | null = null;

  try {
    catalog = await getExoplanetsCatalog();
  } catch {
    errorMessage =
      "Não foi possível consultar o NASA Exoplanet Archive no momento. Tente recarregar a página em alguns instantes.";
  }

  if (errorMessage || !catalog) {
    return (
      <div role="alert" className="border-l-2 border-cosmos-danger py-2 pl-4">
        <p className="font-mono text-xs text-cosmos-danger">
          CATÁLOGO INDISPONÍVEL
        </p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-cosmos-text-muted">
          {errorMessage}
        </p>
      </div>
    );
  }

  const yearsSet = new Set<number>();
  for (const planet of catalog) {
    if (planet.discoveryYear !== null) {
      yearsSet.add(planet.discoveryYear);
    }
  }
  const availableYears = Array.from(yearsSet).sort((a, b) => b - a);

  const parsedMaxDist = maxDist ? Number(maxDist) : undefined;
  const parsedYear = year ? Number(year) : undefined;

  const data = filterAndPaginateExoplanets(catalog, {
    search: q || undefined,
    size: size || undefined,
    temperature: temp || undefined,
    maxDistanceLy:
      parsedMaxDist && Number.isFinite(parsedMaxDist)
        ? parsedMaxDist
        : undefined,
    year: parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
    sort,
    dir,
    page,
    limit: 25,
  });

  const filters: ExoplanetFilterState = {
    q,
    size,
    temp,
    maxDist,
    year,
    sort,
    dir,
    page: data.page,
  };

  return (
    <ExoplanetsCatalog
      data={data}
      filters={filters}
      availableYears={availableYears}
    />
  );
}

const FEATURED_WORLDS = [
  {
    slug: "trappist-1-e",
    name: "TRAPPIST-1 e",
    metric: "0,92 × Terra · 251 K",
    subtitle: "Planeta rochoso temperado na zona habitável a 40 anos-luz",
    image: "https://images-assets.nasa.gov/image/PIA21422/PIA21422~medium.jpg",
    alt: "Conceito artístico oficial do sistema TRAPPIST-1 (NASA/JPL-Caltech)",
  },
  {
    slug: "kepler-452-b",
    name: "Kepler-452 b",
    metric: "1,63 × Terra · 265 K",
    subtitle: "Super-Terra em órbita de uma estrela semelhante ao Sol",
    image: "https://images-assets.nasa.gov/image/PIA19824/PIA19824~medium.jpg",
    alt: "Conceito artístico oficial de Kepler-452 b (NASA Ames/JPL-Caltech)",
  },
  {
    slug: "hd-189733-b",
    name: "HD 189733 b",
    metric: "12,6 × Terra · 1 191 K",
    subtitle: "Júpiter quente azul-cobalto com ventos supersônicos",
    image: "https://images-assets.nasa.gov/image/PIA17999/PIA17999~medium.jpg",
    alt: "Conceito artístico oficial de Júpiter quente (NASA/ESA)",
  },
] as const;

export default function ExoplanetasPage({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="space-y-8 py-10 sm:py-14">
        <header className="max-w-3xl space-y-3">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-cosmos-cyan">
            NASA Exoplanet Archive · pscomppars
          </p>
          <h1 className="font-display text-4xl font-normal tracking-[0.02em] text-white sm:text-5xl">
            Exoplanetas
          </h1>
          <div aria-hidden="true" className="h-[2px] w-11 bg-cosmos-cyan" />
          <p className="pt-1 text-base leading-relaxed text-cosmos-text-muted">
            Descubra mundos além do nosso Sistema Solar. Explore os destaques
            científicos abaixo ou filtre todo o catálogo confirmado da NASA com
            visualização 3D procedural.
          </p>
        </header>

        {/* Destaques visuais (como painel 8 da referência) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURED_WORLDS.map((world) => (
            <Link
              key={world.slug}
              href={`/exoplanetas/${world.slug}`}
              className="cosmos-glass group flex flex-col overflow-hidden rounded-card transition-all duration-300 hover:-translate-y-1 hover:border-cosmos-sky/50"
            >
              <div className="relative h-40 w-full overflow-hidden bg-cosmos-bg-alt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={world.image}
                  alt={world.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-cosmos-surface via-cosmos-surface/20 to-transparent"
                />
                <span className="absolute top-3 right-3 rounded-full border border-cosmos-border bg-cosmos-bg/80 px-2.5 py-0.5 font-mono text-[10px] text-cosmos-cyan backdrop-blur-md">
                  Conceito NASA
                </span>
              </div>
              <div className="flex flex-1 items-end justify-between gap-3 p-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-cosmos-text transition-colors group-hover:text-cosmos-sky">
                    {world.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-[11px] text-cosmos-cyan">
                    {world.metric}
                  </p>
                  <p className="mt-1 text-xs text-cosmos-text-muted">
                    {world.subtitle}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-sm text-cosmos-sky transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>

      <Container as="section">
        <Suspense fallback={<CatalogSkeleton />}>
          <ExoplanetsCatalogServer searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
