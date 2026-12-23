import { createClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import type { ApodData } from "@/types/nasa";

let lastGoodApodMemory: ApodData | null = null;

function createServerlessSupabaseClient() {
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;
  return createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Persiste o último APOD bem-sucedido em memória (instância quente) e na tabela
 * `public.apod_cache` do Supabase (compatível com ambientes serverless sem disco gravável).
 */
export async function saveLastGoodApod(apod: ApodData): Promise<void> {
  const clean: ApodData = { ...apod, staleNotice: null };
  lastGoodApodMemory = clean;

  const adminSupabase = createSupabaseAdminClient();
  if (!adminSupabase) return;

  try {
    await adminSupabase.rpc("upsert_apod_cache", {
      p_apod_date: clean.date,
      p_title: clean.title,
      p_explanation: clean.explanation,
      p_media_type: clean.mediaType,
      p_url: clean.url,
      p_hd_url: clean.hdUrl ?? null,
      p_thumbnail_url: clean.thumbnailUrl ?? null,
      p_copyright: clean.copyright ?? null,
    });
  } catch {
    // Falha silenciosa: a memória da instância continua servindo o cache quente
  }
}

/**
 * Recupera o último APOD bem-sucedido (stale-if-error), consultando primeiro a
 * memória quente da instância e depois a tabela `public.apod_cache` no Supabase.
 */
export async function loadLastGoodApod(): Promise<ApodData | null> {
  if (lastGoodApodMemory) {
    return lastGoodApodMemory;
  }

  const supabase = createServerlessSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("apod_cache")
      .select(
        "apod_date, title, explanation, media_type, url, hd_url, thumbnail_url, copyright"
      )
      .eq("id", "latest")
      .maybeSingle();

    if (error || !data) return null;

    const restored: ApodData = {
      date: data.apod_date,
      title: data.title,
      explanation: data.explanation,
      mediaType: data.media_type === "video" ? "video" : "image",
      url: data.url,
      hdUrl: data.hd_url,
      thumbnailUrl: data.thumbnail_url,
      embedUrl: null,
      copyright: data.copyright,
      serviceVersion: "v1",
      sourceKind: "apod-stale",
      staleNotice: null,
    };

    lastGoodApodMemory = restored;
    return restored;
  } catch {
    return null;
  }
}
