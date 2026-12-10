import type { Metadata, Viewport } from "next";
import { DM_Sans, JetBrains_Mono, Unbounded } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Starfield } from "@/components/layout/Starfield";
import { ObservationReticle } from "@/components/signature/ObservationReticle";
import { ObservatoryProvider } from "@/components/signature/ObservatoryProvider";
import { TravelProvider } from "@/components/travel/TravelProvider";
import { resolveCustomLogoSrc } from "@/lib/brand";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import "./globals.css";

const unboundedDisplay = Unbounded({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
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
    "Explore o Sistema Solar em 3D, o clima espacial do dia, exoplanetas confirmados, galáxias, missões da NASA e quizzes científicos com dados abertos.",
  applicationName: "Cosmos",
  keywords: [
    "astronomia",
    "NASA",
    "exoplanetas",
    "sistema solar 3D",
    "constelações",
    "espaço",
    "educação",
  ],
  openGraph: {
    title: "Cosmos — Observatório Espacial Interativo em 3D",
    description:
      "Sistema Solar em 3D, clima espacial, exoplanetas, galáxias e quizzes científicos com dados abertos da NASA.",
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
  themeColor: COSMOS_COLORS.night,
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
      className={`dark ${unboundedDisplay.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cosmos-bg font-sans text-cosmos-text">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-control focus:bg-cosmos-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-cosmos-ink"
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
                className="relative z-10 flex flex-1 flex-col pt-16"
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
