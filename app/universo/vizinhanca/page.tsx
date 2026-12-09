import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { StarNeighborhoodExplorer } from "@/components/star-map/StarNeighborhoodExplorer";
import { Container, SectionTitle, Skeleton } from "@/components/ui";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { getStarNeighborhoodDataset } from "@/lib/star-map/stars";

export const metadata: Metadata = {
  title: "Vizinhança estelar — Mapa 3D de estrelas com exoplanetas",
  description:
    "Explore em 3D as posições reais das estrelas hospedeiras de exoplanetas ao redor do Sol, calculadas a partir de coordenadas ICRS e distância do NASA Exoplanet Archive.",
};

async function StarNeighborhoodContent() {
  await connection();

  let dataset = null;
  let errorMessage: string | null = null;
  try {
    dataset = await getStarNeighborhoodDataset();
  } catch {
    errorMessage =
      "Não foi possível consultar o NASA Exoplanet Archive para montar o mapa estelar agora.";
  }

  if (errorMessage || !dataset) {
    return (
      <div
        role="alert"
        className="border-l-2 border-cosmos-danger py-2 pl-4 text-sm text-cosmos-text-muted"
      >
        <p className="font-mono text-xs text-cosmos-danger">
          FALHA AO CARREGAR DADOS ESTELARES
        </p>
        <p className="mt-2">{errorMessage}</p>
      </div>
    );
  }

  return <StarNeighborhoodExplorer dataset={dataset} />;
}

export default function StarNeighborhoodPage() {
  return (
    <Container as="section" className="py-10 sm:py-14">
      <ScaleNavigation current="vizinhanca" />

      <div className="mt-6">
        <Link
          href="/universo"
          className="inline-flex items-center font-mono text-xs text-cosmos-text-subtle transition-colors hover:text-cosmos-text"
        >
          ← Voltar ao universo
        </Link>
      </div>

      <div className="mt-6">
        <SectionTitle
          as="h1"
          layout="split"
          meta="Escala · 10 a 2 000 anos-luz"
          title="Vizinhança estelar"
          description="Mapa tridimensional das estrelas com planetas conhecidos ao redor do Sol, construído a partir de ascensão reta, declinação e distância medidas pelo NASA Exoplanet Archive."
        />
      </div>

      <div className="mt-10">
        <Suspense
          fallback={
            <Skeleton
              variant="block"
              className="h-[540px] w-full"
              label="Carregando catálogo de estrelas..."
            />
          }
        >
          <StarNeighborhoodContent />
        </Suspense>
      </div>
    </Container>
  );
}
