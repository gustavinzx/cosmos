import { z } from "zod";

export const UniverseObjectTypeSchema = z.enum([
  "star",
  "planet",
  "dwarf-planet",
  "moon",
  "small-body-region",
  "galaxy",
  "exoplanet-system",
  "mission",
]);

export type UniverseObjectType = z.infer<typeof UniverseObjectTypeSchema>;

export const SourceRefSchema = z.object({
  name: z.string().trim().min(3, "Fonte precisa ter nome descritivo."),
  url: z
    .string()
    .trim()
    .url("URL da fonte deve ser válida.")
    .startsWith("https://", "URL da fonte deve usar HTTPS."),
});

export type SourceRef = z.infer<typeof SourceRefSchema>;

export const UniverseKeyDatumSchema = z.object({
  key: z.string().trim().min(1),
  label: z.string().trim().min(2),
  value: z.string().trim().min(1),
  unit: z.string().trim().optional(),
  source: SourceRefSchema,
});

export type UniverseKeyDatum = z.infer<typeof UniverseKeyDatumSchema>;

export const FactDifficultySchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);

export type FactDifficulty = z.infer<typeof FactDifficultySchema>;

export const UniverseFactSchema = z.object({
  id: z.string().trim().min(3),
  text: z.string().trim().min(20),
  source: SourceRefSchema,
  difficulty: FactDifficultySchema,
  topic: z.string().trim().min(2),
});

export type UniverseFact = z.infer<typeof UniverseFactSchema>;

export const UniverseMediaSchema = z.object({
  type: z.enum(["image", "texture", "illustration"]),
  url: z
    .string()
    .trim()
    .refine(
      (val) => val.startsWith("https://") || val.startsWith("/"),
      "URL de mídia deve ser HTTPS ou caminho local em /public."
    ),
  alt: z.string().trim().min(10, "Texto alternativo da mídia é obrigatório."),
  credit: z.string().trim().min(3, "Crédito da mídia é obrigatório."),
  license: z.string().trim().min(5, "Licença da mídia é obrigatória."),
  sourceUrl: z
    .string()
    .trim()
    .url("URL de origem da mídia deve ser válida.")
    .startsWith("https://"),
  caption: z.string().trim().optional(),
});

export type UniverseMedia = z.infer<typeof UniverseMediaSchema>;

export const GalaxyMetaSchema = z.object({
  /** Distância estimada à Via Láctea em milhões de anos-luz (0 para a própria Via Láctea). */
  distanceMly: z.number().min(0),
  morphologicalType: z.string().trim().min(2),
  diameterLy: z.string().trim().min(2),
  estimatedStars: z.string().trim().min(2),
  constellation: z.string().trim().min(2),
  isLocalGroup: z.boolean(),
  /** Explicação científica honesta sobre limites de detecção de planetas nesta galáxia. */
  exoplanetNote: z.string().trim().min(20),
});

export type GalaxyMeta = z.infer<typeof GalaxyMetaSchema>;

export const MissionMetaSchema = z.object({
  agency: z.string().trim().min(2),
  launchDate: z.string().trim().min(4),
  status: z.string().trim().min(2),
  objective: z.string().trim().min(15),
  /** URL oficial do modelo GLB em assets.science.nasa.gov. */
  modelUrl: z
    .string()
    .trim()
    .url("URL do modelo 3D deve ser válida.")
    .startsWith("https://"),
  modelCredit: z.string().trim().min(3),
  modelLicense: z.string().trim().min(5),
  modelPageUrl: z
    .string()
    .trim()
    .url("URL da página do modelo 3D deve ser válida.")
    .startsWith("https://"),
  modelSizeKb: z.number().int().positive(),
  previewImageUrl: z
    .string()
    .trim()
    .url("URL da prévia do modelo deve ser válida.")
    .startsWith("https://"),
});

export type MissionMeta = z.infer<typeof MissionMetaSchema>;

export const UniverseObjectSchema = z.object({
  id: z.string().trim().min(2),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug deve usar apenas minúsculas, dígitos e hifens."
    ),
  type: UniverseObjectTypeSchema,
  namePt: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  classificationLabel: z.string().trim().min(3),
  parentId: z.string().trim().min(2).nullable(),
  /** Ordem de escala / distância média no Sistema Solar para indexação editorial. */
  scaleOrder: z.number().int().positive(),
  summary: z.string().trim().min(20),
  keyData: z
    .array(UniverseKeyDatumSchema)
    .min(3, "Cada objeto precisa de ao menos 3 dados-chave verificados."),
  facts: z
    .array(UniverseFactSchema)
    .min(3, "Cada objeto precisa de pelo menos 3 fatos verificados.")
    .max(8, "Cada objeto deve ter no máximo 8 fatos curados."),
  media: z.array(UniverseMediaSchema),
  mediaOmissionNote: z.string().trim().optional(),
  galaxyMeta: GalaxyMetaSchema.optional(),
  missionMeta: MissionMetaSchema.optional(),
  relatedIds: z.array(z.string().trim().min(2)),
});

export type UniverseObject = z.infer<typeof UniverseObjectSchema>;

export interface CatalogValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Valida toda a base de conhecimento do universo:
 * - Schema Zod de cada objeto (fatos com fonte HTTPS, mídia com crédito e licença);
 * - Unicidade de `id`, `slug` e `fact.id`;
 * - Integridade referencial de `parentId` e `relatedIds`;
 * - Diversidade de dificuldade (níveis 1, 2 e 3 presentes por objeto).
 */
export function validateUniverseCatalog(
  objects: readonly UniverseObject[]
): CatalogValidationResult {
  const errors: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const factIds = new Set<string>();

  for (const obj of objects) {
    const parsed = UniverseObjectSchema.safeParse(obj);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(
          `[${obj.id ?? "desconhecido"}] ${issue.path.join(".")}: ${issue.message}`
        );
      }
      continue;
    }

    if (ids.has(obj.id)) {
      errors.push(`ID duplicado na base do universo: "${obj.id}".`);
    }
    ids.add(obj.id);

    if (slugs.has(obj.slug)) {
      errors.push(`Slug duplicado na base do universo: "${obj.slug}".`);
    }
    slugs.add(obj.slug);

    const difficulties = new Set<FactDifficulty>();
    const factTexts = new Set<string>();
    for (const fact of obj.facts) {
      if (factIds.has(fact.id)) {
        errors.push(`ID de fato duplicado: "${fact.id}".`);
      }
      factIds.add(fact.id);

      const normalizedText = fact.text.trim().toLowerCase();
      if (factTexts.has(normalizedText)) {
        errors.push(`[${obj.id}] fato duplicado: "${fact.id}".`);
      }
      factTexts.add(normalizedText);
      difficulties.add(fact.difficulty);
    }

    if (!difficulties.has(1) || !difficulties.has(2) || !difficulties.has(3)) {
      errors.push(
        `[${obj.id}] os fatos devem cobrir os três níveis de dificuldade (1, 2 e 3).`
      );
    }
  }

  for (const obj of objects) {
    if (obj.parentId !== null && !ids.has(obj.parentId)) {
      errors.push(`[${obj.id}] parentId "${obj.parentId}" não existe na base.`);
    }
    for (const relId of obj.relatedIds) {
      if (relId === obj.id) {
        errors.push(
          `[${obj.id}] relatedIds não pode referenciar o próprio ID.`
        );
      } else if (!ids.has(relId)) {
        errors.push(`[${obj.id}] relatedId "${relId}" não existe na base.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
