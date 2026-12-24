import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { AccessibilityProvider } from "@/components/accessibility/AccessibilityProvider";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { NaveAwareChrome } from "@/components/layout/NaveAwareChrome";
import { Starfield } from "@/components/layout/Starfield";
import { ObservatoryProvider } from "@/components/signature/ObservatoryProvider";
import { TravelProvider } from "@/components/travel/TravelProvider";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import "./globals.css";

const plusJakartaDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const interSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Cosmos · Observatório Orbital 3D",
    template: "%s | Cosmos",
  },
  description:
    "Explore o Sistema Solar em 3D, camadas da Terra, constelações, o espaço hoje, exoplanetas confirmados e o Quiz Espacial 3D com dados abertos da NASA.",
  applicationName: "Cosmos",
  keywords: [
    "astronomia",
    "NASA",
    "exoplanetas",
    "sistema solar 3D",
    "camadas da Terra",
    "constelações",
    "espaço",
    "educação",
  ],
  openGraph: {
    title: "Cosmos · Observatório Orbital 3D",
    description:
      "Sistema Solar em 3D, camadas da Terra, constelações, exoplanetas e Quiz Espacial 3D com dados da NASA.",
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
  return (
    <html
      lang="pt-BR"
      className={`dark ${plusJakartaDisplay.variable} ${interSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cosmos-bg font-sans text-cosmos-text">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-cosmos-cta focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-semibold focus:text-cosmos-text"
        >
          Pular para o conteúdo principal
        </a>

        <Suspense fallback={null}>
          <Starfield />
        </Suspense>

        <AccessibilityProvider>
          <MotionProvider>
            <ObservatoryProvider>
              <TravelProvider>
                <NaveAwareChrome>{children}</NaveAwareChrome>
              </TravelProvider>
            </ObservatoryProvider>
          </MotionProvider>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
