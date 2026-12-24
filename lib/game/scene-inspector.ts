/**
 * Metadados do Inspetor de Cena 3D (Estágio S0).
 * Regra do projeto: todo objeto animado precisa de função clara, arquivo de origem e rótulo.
 */

export const INSPECTOR_USER_DATA_KEY = "cosmosInspector" as const;

export interface SceneObjectMeta {
  id: string;
  name: string;
  sourceFile: string;
  purpose: string;
  animated: boolean;
  /** Nome opcional da estação ou experimento relacionado */
  linkedStationOrToy?: string;
}

export interface InspectorTargetObject {
  name?: string;
  userData?: Record<string, unknown>;
  parent?: InspectorTargetObject | null;
}

/**
 * Percorre a hierarquia (do mesh atingido pelo raycast até o topo da cena)
 * procurando metadados explícitos de `userData.cosmosInspector`.
 */
export function getSceneInspectorMeta(
  hit: InspectorTargetObject | null | undefined
): SceneObjectMeta | null {
  let cursor: InspectorTargetObject | null | undefined = hit;
  let depth = 0;

  while (cursor && depth < 16) {
    const raw = cursor.userData?.[INSPECTOR_USER_DATA_KEY];
    if (raw && typeof raw === "object") {
      const meta = raw as Partial<SceneObjectMeta>;
      if (
        typeof meta.id === "string" &&
        typeof meta.name === "string" &&
        typeof meta.sourceFile === "string" &&
        typeof meta.purpose === "string"
      ) {
        return {
          id: meta.id,
          name: meta.name,
          sourceFile: meta.sourceFile,
          purpose: meta.purpose,
          animated: Boolean(meta.animated),
          linkedStationOrToy:
            typeof meta.linkedStationOrToy === "string"
              ? meta.linkedStationOrToy
              : undefined,
        };
      }
    }
    cursor = cursor.parent;
    depth += 1;
  }

  if (hit && hit.name) {
    return {
      id: `unnamed:${hit.name}`,
      name: hit.name,
      sourceFile: "desconhecido",
      purpose: "Elemento 3D sem metadado de inspetor",
      animated: false,
    };
  }

  return null;
}
