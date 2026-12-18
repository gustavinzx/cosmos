import type { Metadata } from "next";
import { CosmicCultureHub } from "@/components/culture/CosmicCultureHub";

export const metadata: Metadata = {
  title: "Cultura Cósmica, Teorias & Enigmas — Cosmos",
  description:
    "Livros de astronomia, filmes espaciais comparados à ciência real, teorias do universo, astrobiologia, notícias ao vivo e enigmas educativos.",
};

export default function CulturaPage() {
  return <CosmicCultureHub />;
}
