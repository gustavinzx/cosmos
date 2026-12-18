import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Sora } from "next/font/google";
import { notFound } from "next/navigation";
import { DesignShowcase } from "@/components/ui/DesignShowcase";
import { resolveCustomLogoSrc } from "@/lib/brand";

// Carregadas apenas em /design (retorna 404 em produção) para o specimen comparativo PT-BR do Estágio H1.
const soraAlt = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-specimen-sora",
  display: "swap",
});

const interAlt = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-specimen-inter",
  display: "swap",
});

const ibmPlexMonoAlt = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-specimen-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Design System v4 — Nave (Dev)",
  description:
    "Vitrine de tokens, specimen tipográfico PT-BR (Unbounded, DM Sans, JetBrains Mono) e componentes do Design System v4 'Nave' do Cosmos (disponível apenas em desenvolvimento).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const customLogoSrc = resolveCustomLogoSrc();
  return (
    <div
      className={`${soraAlt.variable} ${interAlt.variable} ${ibmPlexMonoAlt.variable}`}
    >
      <DesignShowcase customLogoSrc={customLogoSrc} />
    </div>
  );
}
