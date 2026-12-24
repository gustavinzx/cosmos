import type { MetadataRoute } from "next";
import { ENCYCLOPEDIA_ENTRIES } from "@/lib/encyclopedia";
import { getAllUniverseObjects } from "@/lib/universe";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://cosmos-observatory.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/explorar`, changeFrequency: "weekly", priority: 0.95 },
    {
      url: `${SITE_URL}/sistema-solar`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    { url: `${SITE_URL}/hoje`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/universo`, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${SITE_URL}/mapa-universo`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/universo/comparador`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/expedicoes`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/foguete`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/universo/zoom`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/universo/calendario`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/meu-ceu`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/brasil-no-espaco`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    { url: `${SITE_URL}/cultura`, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${SITE_URL}/universo/vizinhanca`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/universo/galaxias`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/universo/orrery`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/universo/missoes`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/exoplanetas`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    { url: `${SITE_URL}/quiz`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/sobre`, changeFrequency: "monthly", priority: 0.6 },
    {
      url: `${SITE_URL}/privacidade`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    { url: `${SITE_URL}/termos`, changeFrequency: "monthly", priority: 0.4 },
    {
      url: `${SITE_URL}/responsaveis`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const universeRoutes: MetadataRoute.Sitemap = [];
  for (const obj of getAllUniverseObjects()) {
    if (obj.type === "galaxy") {
      universeRoutes.push({
        url: `${SITE_URL}/universo/galaxias/${obj.slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    } else if (obj.type !== "exoplanet-system" && obj.type !== "mission") {
      universeRoutes.push({
        url: `${SITE_URL}/universo/${obj.slug}`,
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  }

  const encyclopediaRoutes: MetadataRoute.Sitemap = ENCYCLOPEDIA_ENTRIES.map(
    (entry) => ({
      url: `${SITE_URL}/universo/enciclopedia/${entry.slug}`,
      changeFrequency: "monthly",
      priority: entry.category === "brasil-no-espaco" ? 0.8 : 0.65,
    })
  );

  return [...staticRoutes, ...universeRoutes, ...encyclopediaRoutes];
}
