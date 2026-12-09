import Image from "next/image";
import type { ArtistConceptEntry } from "@/lib/exoplanets/artist-concepts";

export interface ExoplanetArtistConceptProps {
  concept: ArtistConceptEntry;
}

export function ExoplanetArtistConcept({
  concept,
}: ExoplanetArtistConceptProps) {
  return (
    <section
      aria-labelledby="artist-concept-heading"
      className="border-t border-cosmos-border pt-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            ILUSTRAÇÃO · CONCEITO ARTÍSTICO OFICIAL DA NASA
          </p>
          <h2
            id="artist-concept-heading"
            className="mt-1 text-lg font-semibold tracking-[-0.02em] text-cosmos-text sm:text-xl"
          >
            {concept.title}
          </h2>
        </div>
        <span className="font-mono text-[11px] text-cosmos-text-subtle">
          Ilustração · {concept.nasaId}
        </span>
      </div>

      <figure className="mt-4 flex flex-col gap-3">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-control border border-cosmos-border bg-cosmos-surface">
          <Image
            src={concept.imageUrl}
            alt={`Conceito artístico oficial da NASA para ${concept.planetName}: ${concept.title}`}
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
        </div>

        <figcaption className="flex flex-col gap-2 text-xs leading-relaxed text-cosmos-text-muted">
          <p>{concept.captionPtBr}</p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-cosmos-border pt-2 font-mono text-[11px] text-cosmos-text-subtle">
            <span>Crédito: {concept.credit}</span>
            <a
              href={concept.sourcePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cosmos-text-muted underline decoration-cosmos-border-strong underline-offset-2 transition-colors hover:text-cosmos-accent"
            >
              Fonte oficial (NASA Image Library)
            </a>
          </div>
          <p className="font-mono text-[10px] text-cosmos-text-subtle">
            Licença: {concept.license}. Nenhuma imagem real deste planeta
            existe.
          </p>
        </figcaption>
      </figure>
    </section>
  );
}
