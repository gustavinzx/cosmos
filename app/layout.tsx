import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Starfield } from "@/components/layout/Starfield";
import { ObservationReticle } from "@/components/signature/ObservationReticle";
import { ObservatoryProvider } from "@/components/signature/ObservatoryProvider";
import { TravelProvider } from "@/components/travel/TravelProvider";
import { resolveCustomLogoSrc } from "@/lib/brand";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Cosmos — Observatório Espacial Interativo em 3D",
    template: "%s | Cosmos",
  },
  description:
    "Explore a atmosfera da Terra, o Sistema Solar em 3D com camadas planetárias, constelações, clima espacial, exoplanetas e quizzes interativos com dados abertos da NASA.",
  applicationName: "Cosmos",
  keywords: [
    "astronomia",
    "NASA",
    "exoplanetas",
    "sistema solar 3D",
    "constelações",
    "atmosfera da Terra",
    "espaço",
    "educação",
  ],
  openGraph: {
    title: "Cosmos — Observatório Espacial Interativo em 3D",
    description:
      "Da atmosfera da Terra ao espaço profundo: explorador 3D, camadas planetárias, constelações, clima espacial e quizzes com dados reais da NASA.",
    locale: "pt_BR",
    type: "website",
    siteName: "Cosmos",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#060A14",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const customLogoSrc = resolveCustomLogoSrc();

  return (
    <html
      lang="pt-BR"
      className={`dark ${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cosmos-bg font-sans text-cosmos-text">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-control focus:bg-cosmos-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#060A14]"
        >
          Pular para o conteúdo principal
        </a>

        <Starfield />

        <MotionProvider>
          <ObservatoryProvider>
            <TravelProvider>
              <Navbar customLogoSrc={customLogoSrc} />
              <main
                id="conteudo-principal"
                className="relative z-10 flex flex-1 flex-col pt-20 sm:pt-24"
              >
                {children}
              </main>
              <Footer customLogoSrc={customLogoSrc} />
              <ObservationReticle />
            </TravelProvider>
          </ObservatoryProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
