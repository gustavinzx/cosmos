import fs from "node:fs";
import path from "node:path";

const CUSTOM_LOGO_CANDIDATES = [
  "logo-custom.svg",
  "logo-custom.webp",
  "logo-custom.png",
  "logo-custom.jpg",
] as const;

/**
 * Verifica no servidor se existe uma logo personalizada em `/public/brand/logo-custom.*`.
 * Caso exista, retorna o caminho público correspondente para substituir o símbolo padrão.
 */
export function resolveCustomLogoSrc(): string | null {
  const brandDir = path.join(process.cwd(), "public", "brand");

  for (const filename of CUSTOM_LOGO_CANDIDATES) {
    if (fs.existsSync(path.join(brandDir, filename))) {
      return `/brand/${filename}`;
    }
  }

  return null;
}
