import type { Metadata, Viewport } from "next";
import { Martian_Mono, Newsreader, Unbounded } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Starfield } from "@/components/layout/Starfield";
import { ObservationReticle } from "@/components/signature/ObservationReticle";
import { ObservatoryProvider } from "@/components/signature/ObservatoryProvider";
import { TravelProvider } from "@/components/travel/TravelProvider";
import { resolveCustomLogoSrc } from "@/lib/brand";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});

const martianMono = Martian_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Cosmos — Observatório Interativo com Dados da NASA",
    template: "%s | Cosmos",
  },
  description:
    "Plataforma educativa em português do Brasil para explorar astronomia com dados abertos da NASA.",
  applicationName: "Cosmos",
  keywords: [
    "astronomia",
    "NASA",
    "exoplanetas",
    "sistema solar",
    "espaço",
    "educação",
    "ciência",
  ],
  openGraph: {
    title: "Cosmos — Observatório Interativo com Dados da NASA",
    description:
      "Imagem astronômica do dia, asteroides próximos, clima espacial, exoplanetas em 3D e quiz de habitabilidade com dados da NASA.",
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
  themeColor: "#05070A",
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
      className={`dark ${unbounded.variable} ${newsreader.variable} ${martianMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cosmos-bg font-sans text-cosmos-text">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-control focus:bg-cosmos-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:text-[#14110D]"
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
