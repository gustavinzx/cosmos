import { z } from "zod";

export const EncyclopediaCategorySchema = z.enum([
  "sistema-solar",
  "luas",
  "pequenos-corpos",
  "constelacoes",
  "messier",
  "estrelas",
  "galaxias",
  "missoes",
  "astrofisica",
  "brasil-no-espaco",
]);

export type EncyclopediaCategory = z.infer<typeof EncyclopediaCategorySchema>;

export const ContentClassSchema = z.enum([
  "fato-observado",
  "catalogo-oficial",
  "teoria-cientifica",
  "historia-espacial",
]);

export type ContentClass = z.infer<typeof ContentClassSchema>;

export const EncyclopediaEntrySchema = z.object({
  id: z.string().trim().min(2),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug deve usar apenas minúsculas, dígitos e hifens."
    ),
  titlePt: z.string().trim().min(2),
  subtitle: z.string().trim().min(2),
  category: EncyclopediaCategorySchema,
  contentClass: ContentClassSchema,
  summaryPt: z.string().trim().min(12),
  keyMetric: z.string().trim().min(2),
  source: z.object({
    name: z.string().trim().min(3),
    url: z.string().trim().url().startsWith("https://"),
  }),
  accessedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  href: z.string().startsWith("/").optional(),
});

export type EncyclopediaEntry = z.infer<typeof EncyclopediaEntrySchema>;

export const ENCYCLOPEDIA_CATEGORY_LABELS: Record<
  EncyclopediaCategory,
  string
> = {
  "sistema-solar": "Sistema Solar",
  luas: "Luas",
  "pequenos-corpos": "Asteroides & Cometas",
  constelacoes: "Constelações (IAU)",
  messier: "Catálogo Messier",
  estrelas: "Estrelas & Espectros",
  galaxias: "Galáxias",
  missoes: "Missões & Sondas",
  astrofisica: "Astrofísica & Clima",
  "brasil-no-espaco": "Brasil no Espaço",
};

export const CONTENT_CLASS_LABELS: Record<ContentClass, string> = {
  "fato-observado": "Fato observado",
  "catalogo-oficial": "Catálogo oficial",
  "teoria-cientifica": "Teoria científica",
  "historia-espacial": "História espacial",
};

export const M4_ACCESS_DATE = "2026-12-19";

export function slugifyTerm(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
