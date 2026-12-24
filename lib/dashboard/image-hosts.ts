/**
 * Lista espelhada de `images.remotePatterns` em `next.config.ts`.
 * Usada para evitar que URLs de CDNs inesperadas (ex.: Launch Library 2 ou
 * espelhos do APOD) quebrem `next/image` ou baixem JPEGs gigantes sem otimização.
 */
const EXACT_OPTIMIZED_HOSTS = new Set([
  "images-assets.nasa.gov",
  "apod.nasa.gov",
  "assets.science.nasa.gov",
  "esahubble.org",
  "cdn.eso.org",
  "img.youtube.com",
]);

const SUFFIX_OPTIMIZED_HOSTS = [
  ".digitaloceanspaces.com",
  ".thespacedevs.com",
] as const;

export function isOptimizedImageUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (EXACT_OPTIMIZED_HOSTS.has(host)) return true;
    return SUFFIX_OPTIMIZED_HOSTS.some((suffix) => host.endsWith(suffix));
  } catch {
    return false;
  }
}
