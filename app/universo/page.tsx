import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { ScaleNavigation } from "@/components/universe/ScaleNavigation";
import { UniverseIndex } from "@/components/universe/UniverseIndex";
import { getAllUniverseObjects, getUniverseStats } from "@/lib/universe";

export const metadata: Metadata = {
  title: "Universo — Base de conhecimento, escalas e exploração",
  description:
    "Índice editorial do Sistema Solar, mapa estelar 3D, galáxias, Orrery com data real e missões espaciais com fontes verificadas da NASA e JPL.",
};

export default function UniversePage() {
  const allObjects = getAllUniverseObjects();
  const solarObjects = allObjects.filter(
    (o) =>
      o.type !== "galaxy" &&
      o.type !== "exoplanet-system" &&
      o.type !== "mission"
  );
  const stats = getUniverseStats();

  const parentNames: Record<string, string> = {};
  for (const obj of allObjects) {
    parentNames[obj.id] = obj.namePt;
  }

  return (
    <div className="flex flex-1 flex-col pb-20">
      <Container as="section" className="py-10 sm:py-14">
        <ScaleNavigation current="sistema-solar" />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-cosmos-text-subtle">
              Sistema Solar · Base verificada
            </p>
            <p className="mt-2 font-mono text-xs text-cosmos-text-muted">
              {stats.totalObjects} objetos · {stats.totalFacts} fatos com fonte
            </p>
            <div className="mt-5 flex flex-col gap-2 border-t border-cosmos-border pt-4 font-mono text-xs">
              <Link
                href="/universo/vizinhanca"
                className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
              >
                → Vizinhança estelar (Mapa 3D)
              </Link>
              <Link
                href="/universo/galaxias"
                className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
              >
                → Galáxias (Grupo Local e além)
              </Link>
              <Link
                href="/universo/orrery"
                className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
              >
                → Orrery (posições reais e escala real)
              </Link>
              <Link
                href="/universo/missoes"
                className="text-cosmos-text-muted transition-colors hover:text-cosmos-accent"
              >
                → Missões espaciais (modelos 3D NASA)
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <h1 className="text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-cosmos-text sm:text-5xl">
              Enciclopédia do Sistema Solar
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-cosmos-text-muted">
              Fonte única de conteúdo científico do Cosmos. Cada dado numérico e
              cada fato educativo está vinculado a referências públicas da NASA,
              ESA e JPL — a mesma base usada no Sistema Solar 3D, nos mapas de
              escalas e nos quizzes.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <UniverseIndex objects={solarObjects} parentNames={parentNames} />
        </div>
      </Container>
    </div>
  );
}
