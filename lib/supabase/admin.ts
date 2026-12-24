import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase privilegiado (service_role / secret key) — ESTRITAMENTE SERVER-ONLY.
 * Jamais importe este módulo em componentes `"use client"`.
 * Usado apenas para operações administrativas do servidor:
 *   - gravar `public.apod_cache` via RPC `upsert_apod_cache`
 *   - ler `public.get_quiz_leaderboard` (somente perfis `ranking_opt_in = true`)
 *   - apagar conta de autenticação em `DELETE /api/account/data`
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== "undefined") {
    throw new Error(
      "createSupabaseAdminClient não pode ser executado no navegador."
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();

  if (!url || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
