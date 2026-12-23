import { connection, NextResponse } from "next/server";
import { verifyCronBearerToken } from "@/lib/cron/auth";
import { addUtcDays, formatUtcDate } from "@/lib/nasa/client";
import { getApod, getAsteroids, getSpaceWeather } from "@/lib/nasa/services";
import { getUpcomingLaunches } from "@/lib/space/live-apis";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Tarefa agendada diária (Vercel Cron ou GitHub Actions schedule):
 *   1. Executa consulta mínima ao Supabase para manter o projeto ativo (free tier);
 *   2. Pré-aquece o cache das APIs públicas da NASA e da Launch Library 2.
 *
 * Protegida por `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request: Request) {
  await connection();

  const auth = verifyCronBearerToken(
    request.headers.get("authorization"),
    process.env.CRON_SECRET
  );
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let supabaseAlive = false;
  try {
    const client =
      createSupabaseAdminClient() ?? (await createSupabaseServerClient());
    if (client) {
      const { error } = await client.from("apod_cache").select("date").limit(1);
      supabaseAlive = !error;
    }
  } catch {
    supabaseAlive = false;
  }

  const now = new Date();
  const todayIso = formatUtcDate(now);
  const endIso = addUtcDays(todayIso, 6);
  const start30Iso = addUtcDays(todayIso, -30);

  const [apodRes, asteroidsRes, weatherRes, launchesRes] =
    await Promise.allSettled([
      getApod(todayIso),
      getAsteroids(todayIso, endIso),
      getSpaceWeather(start30Iso, todayIso),
      getUpcomingLaunches(),
    ]);

  return NextResponse.json(
    {
      ok: true,
      ranAt: now.toISOString(),
      supabaseAlive,
      warmed: {
        apod: apodRes.status === "fulfilled",
        asteroids: asteroidsRes.status === "fulfilled",
        spaceWeather: weatherRes.status === "fulfilled",
        launches: launchesRes.status === "fulfilled",
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
