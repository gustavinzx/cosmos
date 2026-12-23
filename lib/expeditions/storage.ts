import { getExpeditionById } from "./engine.ts";

export const EXPEDITION_STORAGE_KEY = "cosmos-expeditions-progress";

export interface ExpeditionLogEntry {
  id: string;
  atIso: string;
  textPt: string;
}

export interface SavedExpeditionProgress {
  version: 2;
  expeditionId: string;
  legIdx: number;
  legProgress: number;
  completedIds: string[];
  decisions: Record<string, string>;
  logbook: ExpeditionLogEntry[];
  updatedAt: string;
}

const MAX_LOGBOOK_ENTRIES = 20;

export function parseExpeditionProgress(
  raw: string | null
): SavedExpeditionProgress | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedExpeditionProgress>;
    if (
      !parsed ||
      parsed.version !== 2 ||
      typeof parsed.expeditionId !== "string"
    ) {
      return null;
    }
    const exp = getExpeditionById(parsed.expeditionId);
    if (!exp) return null;

    const legIdx =
      typeof parsed.legIdx === "number" && Number.isFinite(parsed.legIdx)
        ? Math.max(0, Math.min(exp.legs.length - 1, Math.floor(parsed.legIdx)))
        : 0;
    const legProgress =
      typeof parsed.legProgress === "number" &&
      Number.isFinite(parsed.legProgress)
        ? Math.max(0, Math.min(1, parsed.legProgress))
        : 0;

    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter(
          (id): id is string =>
            typeof id === "string" && getExpeditionById(id) !== null
        )
      : [];

    const decisions: Record<string, string> = {};
    if (parsed.decisions && typeof parsed.decisions === "object") {
      for (const [key, val] of Object.entries(parsed.decisions)) {
        if (typeof key === "string" && typeof val === "string") {
          decisions[key.slice(0, 64)] = val.slice(0, 64);
        }
      }
    }

    const logbook: ExpeditionLogEntry[] = Array.isArray(parsed.logbook)
      ? parsed.logbook
          .filter(
            (item): item is ExpeditionLogEntry =>
              Boolean(item) &&
              typeof item.id === "string" &&
              typeof item.atIso === "string" &&
              typeof item.textPt === "string"
          )
          .slice(0, MAX_LOGBOOK_ENTRIES)
      : [];

    return {
      version: 2,
      expeditionId: exp.id,
      legIdx,
      legProgress,
      completedIds: Array.from(new Set(completedIds)),
      decisions,
      logbook,
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function loadExpeditionProgress(): SavedExpeditionProgress | null {
  if (typeof window === "undefined") return null;
  try {
    return parseExpeditionProgress(
      window.localStorage.getItem(EXPEDITION_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function saveExpeditionProgress(state: SavedExpeditionProgress): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed: SavedExpeditionProgress = {
      ...state,
      version: 2,
      logbook: state.logbook.slice(0, MAX_LOGBOOK_ENTRIES),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      EXPEDITION_STORAGE_KEY,
      JSON.stringify(trimmed)
    );
  } catch {
    // localStorage indisponível ou cheio
  }
}

export function clearExpeditionProgress(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(EXPEDITION_STORAGE_KEY);
  } catch {
    // localStorage indisponível
  }
}
